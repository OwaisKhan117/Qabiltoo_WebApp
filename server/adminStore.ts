import crypto from "node:crypto";
import { GoogleGenAI } from "@google/genai";
import {
  calculateProfileCompletionPercent,
  db,
  type DbAiScreening,
  type DbDuplicateDecision,
  type DbProfile,
  type StoreSnapshot,
} from "./db.ts";

export interface TableQuery {
  page: number;
  limit: number;
  search: string;
  sortBy: string;
  sortDir: "asc" | "desc";
}

export function parseTableQuery(query: Record<string, unknown>, defaultSort = "createdAt"): TableQuery {
  const rawLimit = Number(query.limit);
  const limit = [10, 25, 50, 100].includes(rawLimit) ? rawLimit : 10;
  const page = Math.max(1, Number(query.page) || 1);
  const search = String(query.search || "").trim().toLowerCase();
  const sortBy = String(query.sortBy || defaultSort).trim();
  const sortDir = String(query.sortDir || "desc").toLowerCase() === "asc" ? "asc" : "desc";
  return { page, limit, search, sortBy, sortDir };
}

export function paginateAndSort<T>(
  rows: T[],
  tq: TableQuery,
  getSearchText: (row: T) => string,
  getSortValue: (row: T, key: string) => string | number | boolean,
): { items: T[]; total: number; page: number; limit: number; totalPages: number } {
  const filtered = tq.search
    ? rows.filter((r) => getSearchText(r).toLowerCase().includes(tq.search))
    : rows;

  const sorted = [...filtered].sort((a, b) => {
    const va = getSortValue(a, tq.sortBy);
    const vb = getSortValue(b, tq.sortBy);
    let cmp = 0;
    if (typeof va === "number" && typeof vb === "number") {
      cmp = va - vb;
    } else if (typeof va === "boolean" && typeof vb === "boolean") {
      cmp = Number(va) - Number(vb);
    } else {
      cmp = String(va).localeCompare(String(vb), undefined, { numeric: true, sensitivity: "base" });
    }
    return tq.sortDir === "asc" ? cmp : -cmp;
  });

  const total = sorted.length;
  const totalPages = Math.max(1, Math.ceil(total / tq.limit));
  const safePage = Math.min(tq.page, totalPages);
  const start = (safePage - 1) * tq.limit;
  return {
    items: sorted.slice(start, start + tq.limit),
    total,
    page: safePage,
    limit: tq.limit,
    totalPages,
  };
}

export function csvEscape(value: unknown): string {
  const s = String(value ?? "");
  if (s.includes(",") || s.includes('"') || s.includes("\n")) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function toCsv(headers: string[], rows: Array<Array<unknown>>): string {
  const lines = [headers.map(csvEscape).join(",")];
  for (const r of rows) {
    lines.push(r.map(csvEscape).join(","));
  }
  return lines.join("\n");
}

// --- Deterministic AI Approval Fallback + Free-Tier Gemini Screening ---
export function evaluateProfileDeterministic(
  profile: DbProfile,
  allProfiles: DbProfile[],
  autoApproveThreshold = 80,
): { result: "ACCEPTED" | "PENDING"; score: number; reason: string; modelUsed: string } {
  const completion = calculateProfileCompletionPercent(profile);
  const bioLower = `${profile.bio} ${profile.partnerPreference}`.toLowerCase();

  // Check spam / policy violations (phone numbers, URLs, explicit keywords)
  const hasContactLeak = /\b\d{8,}\b|https?:\/\/|wa\.me|whatsapp|telegram|instagram/i.test(bioLower);
  if (hasContactLeak) {
    return {
      result: "PENDING",
      score: 35,
      reason: "Bio contains potential external contact info or URL — flagged for human review.",
      modelUsed: "rules-fallback",
    };
  }

  // Check duplicates
  const dup = allProfiles.find(
    (other) =>
      other.id !== profile.id &&
      !other.deletedAt &&
      ((profile.contactPhone && other.contactPhone === profile.contactPhone) ||
        (profile.idNumberHash && other.idNumberHash === profile.idNumberHash) ||
        (profile.photoHash && other.photoHash === profile.photoHash)),
  );
  if (dup) {
    return {
      result: "PENDING",
      score: 48,
      reason: `Potential duplicate signals detected with ${dup.memberCode} (${dup.displayName}).`,
      modelUsed: "rules-fallback",
    };
  }

  let score = Math.round(completion * 0.75);
  if (profile.idStatus === "APPROVED") score += 18;
  else if (profile.idStatus === "PENDING") score += 8;
  if (profile.otpVerified) score += 7;
  score = Math.min(99, Math.max(20, score));

  if (score >= autoApproveThreshold && completion >= 60) {
    return {
      result: "ACCEPTED",
      score,
      reason: `Profile ${completion}% complete, clean halal bio, and verified signals.`,
      modelUsed: "rules-fallback",
    };
  }
  return {
    result: "PENDING",
    score,
    reason:
      completion < 60
        ? `Incomplete profile (${completion}%) — requires manual moderator verification.`
        : "Borderline ID / completeness score — queued for human approval.",
    modelUsed: "rules-fallback",
  };
}

export async function runAiScreeningForMember(memberId: string): Promise<DbAiScreening | null> {
  const store = await db.readStore();
  const profile = store.profiles.find((p) => p.id === memberId);
  if (!profile) return null;

  const threshold = store.adminSettings.aiModel.autoApproveThreshold || 80;
  let outcome = evaluateProfileDeterministic(profile, store.profiles, threshold);

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const aiEnabled = store.adminSettings.aiModel.aiApprovalEnabled;
  const preferredModel = store.adminSettings.aiModel.modelName || "gemini-4-hydrogen";

  if (aiEnabled && apiKey && apiKey !== "MY_GEMINI_API_KEY") {
    try {
      const ai = new GoogleGenAI({ apiKey });
      const prompt = `Screen this Muslim matrimony profile for completeness, fake/spam indicators, modesty, and contact leaks.
Return ONLY valid JSON: {"result":"ACCEPTED"|"PENDING","score":0-100,"reason":"max 160 chars"}.
Profile: age=${profile.age}, gender=${profile.gender}, city=${profile.city}, completion=${profile.completionPercent}%, idStatus=${profile.idStatus}, otpVerified=${profile.otpVerified}, bio="${profile.bio.slice(0, 300)}", preference="${profile.partnerPreference.slice(0, 200)}".`;

      const res = await ai.models.generateContent({
        model: preferredModel,
        contents: prompt,
      });
      const text = (res.text || "").trim();
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        const score = Math.min(100, Math.max(0, Number(parsed.score) || outcome.score));
        const resVal = parsed.result === "ACCEPTED" && score >= threshold ? "ACCEPTED" : "PENDING";
        outcome = {
          result: resVal,
          score,
          reason: String(parsed.reason || outcome.reason).slice(0, 220),
          modelUsed: preferredModel,
        };
      }
    } catch {
      // Cleanly fall back to deterministic rules if Gemini call fails or quota exceeded
    }
  }

  return db.mutate((s) => {
    const now = Date.now();
    const rec: DbAiScreening = {
      id: `ais_${crypto.randomUUID().replace(/-/g, "").slice(0, 12)}`,
      memberId: profile.id,
      result: outcome.result,
      score: outcome.score,
      reason: outcome.reason,
      overriddenBy: null,
      modelUsed: outcome.modelUsed,
      createdAt: now,
      updatedAt: now,
    };
    s.aiScreenings = s.aiScreenings.filter((a) => a.memberId !== profile.id);
    s.aiScreenings.unshift(rec);
    return rec;
  });
}

// --- Duplicate Detection Scan ---
export function detectDuplicatePairs(store: StoreSnapshot): DbDuplicateDecision[] {
  const activeProfiles = store.profiles.filter((p) => !p.deletedAt);
  const existingKeys = new Set(
    store.duplicateDecisions.map((d) => [d.memberAId, d.memberBId].sort().join("__")),
  );
  const added: DbDuplicateDecision[] = [];
  const now = Date.now();

  for (let i = 0; i < activeProfiles.length; i++) {
    for (let j = i + 1; j < activeProfiles.length; j++) {
      const a = activeProfiles[i];
      const b = activeProfiles[j];
      const pairKey = [a.id, b.id].sort().join("__");
      if (existingKeys.has(pairKey)) continue;

      const reasons: string[] = [];
      let confidence = 0;
      if (a.contactPhone && a.contactPhone === b.contactPhone) {
        reasons.push("Same phone");
        confidence += 45;
      }
      if (a.contactEmail && a.contactEmail === b.contactEmail) {
        reasons.push("Same email");
        confidence += 45;
      }
      if (a.photoHash && a.photoHash === b.photoHash) {
        reasons.push("Matching photo hash");
        confidence += 35;
      }
      if (a.idNumberHash && a.idNumberHash === b.idNumberHash) {
        reasons.push("Matching ID hash");
        confidence += 50;
      }
      if (
        a.fullName.toLowerCase() === b.fullName.toLowerCase() &&
        Math.abs(a.age - b.age) <= 1 &&
        a.city.toLowerCase() === b.city.toLowerCase()
      ) {
        reasons.push("Same name, age & city");
        confidence += 40;
      }

      if (confidence >= 40) {
        const decision: DbDuplicateDecision = {
          id: `dup_${crypto.randomUUID().replace(/-/g, "").slice(0, 10)}`,
          memberAId: a.id,
          memberBId: b.id,
          reason: reasons.join(" · "),
          confidence: Math.min(99, confidence),
          status: "OPEN",
          resolvedByStaffId: null,
          createdAt: now,
          updatedAt: now,
        };
        store.duplicateDecisions.unshift(decision);
        added.push(decision);
        existingKeys.add(pairKey);
      }
    }
  }
  return added;
}

// --- Top Bar Red Pill Live Counters ---
export function getTopBarBadgeCounts(store: StoreSnapshot) {
  const openReportMemberIds = new Set(store.reports.filter((r) => r.status === "OPEN").map((r) => r.reportedProfileId));
  void openReportMemberIds;
  return {
    starMessage: store.supportMessages.filter((m) => m.starred).length,
    unreadMessage: store.supportMessages.filter((m) => m.direction === "INBOUND" && !m.readAt).length,
    payment: store.paymentOrders.filter((p) => !p.seen).length,
    visitedPlan: store.planVisits.filter((v) => !v.seen).length,
    pendingAi: store.aiScreenings.filter((a) => a.result === "PENDING").length,
    duplicateProfiles: store.duplicateDecisions.filter((d) => d.status === "OPEN").length,
    requestCallBack: store.callBackRequests.filter((c) => !c.seen || c.status === "OPEN").length,
    inboundCalls: store.callLogs.filter((c) => c.direction === "INBOUND").length,
    report: store.reports.filter((r) => r.status === "OPEN").length,
    helpMsg: store.supportMessages.filter((m) => m.isHelpMsg && !m.readAt).length,
    approved: store.profiles.filter((p) => p.approvalStatus === "APPROVED" && !p.deletedAt).length,
  };
}

export function getDashboardSummary(store: StoreSnapshot) {
  const profiles = store.profiles;
  const membersInfo = {
    totalMembers: profiles.filter((p) => !p.deletedAt).length,
    unlimitedMembers: profiles.filter((p) => p.membershipTier.toLowerCase().includes("unlimited") && !p.deletedAt).length,
    freeMembers: profiles.filter((p) => p.membershipTier.toLowerCase() === "free" && !p.deletedAt).length,
    pendingMembers: profiles.filter((p) => p.approvalStatus === "PENDING" && !p.deletedAt).length,
    blockedMembers: profiles.filter((p) => p.blockedContact && !p.deletedAt).length,
  };
  const storiesInfo = {
    totalStories: store.stories.length,
    approvedStories: store.stories.filter((s) => s.status === "APPROVED" || s.approved).length,
    pendingStories: store.stories.filter((s) => s.status === "PENDING").length,
  };

  // Daily stats across the last 7 days
  const dailyStats: Array<{
    date: string;
    signups: number;
    approvals: number;
    payments: number;
    messages: number;
    callbacks: number;
  }> = [];
  const now = new Date();
  for (let i = 6; i >= 0; i--) {
    const dayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i).getTime();
    const dayEnd = dayStart + 86400_000;
    const label = new Date(dayStart).toISOString().slice(0, 10);
    dailyStats.push({
      date: label,
      signups: profiles.filter((p) => p.createdAt >= dayStart && p.createdAt < dayEnd).length,
      approvals: profiles.filter((p) => p.approvedAt && p.approvedAt >= dayStart && p.approvedAt < dayEnd).length,
      payments: store.paymentOrders.filter((p) => p.createdAt >= dayStart && p.createdAt < dayEnd).length,
      messages: store.supportMessages.filter((m) => m.createdAt >= dayStart && m.createdAt < dayEnd).length,
      callbacks: store.callBackRequests.filter((c) => c.createdAt >= dayStart && c.createdAt < dayEnd).length,
    });
  }

  return {
    membersInfo,
    storiesInfo,
    dailyStats,
    counts: getTopBarBadgeCounts(store),
  };
}
