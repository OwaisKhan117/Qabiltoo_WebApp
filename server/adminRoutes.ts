import crypto from "node:crypto";
import express, { type Request, type Response } from "express";
import { z } from "zod";
import {
  appendAccessLog,
  clearStaffCookie,
  generateTotpSecret,
  getAdminPath,
  getRequestStaff,
  hasNonDemoSuperAdmin,
  hashPassword,
  isDemoModeEnabled,
  maskEmail,
  maskPhone,
  maskProfilePiiForStaff,
  recordAccessLogDirect,
  requireStaff,
  serializeStaffSafe,
  signIdDocUrlToken,
  signStaffSession,
  touchStaffCookie,
  verifyIdDocUrlToken,
  verifyTotpCode,
  type AuthenticatedStaffRequest,
} from "./adminAuth.ts";
import {
  detectDuplicatePairs,
  getDashboardSummary,
  getTopBarBadgeCounts,
  paginateAndSort,
  parseTableQuery,
  runAiScreeningForMember,
  toCsv,
} from "./adminStore.ts";
import {
  calculateProfileCompletionPercent,
  checkLockout,
  db,
  recordFailedAuth,
  resetAuthLockout,
  verifyPasswordHash,
  type DbStaffUser,
  type StaffRole,
} from "./db.ts";
import { buildHalalProfileShareText, dispatchWhatsAppProfileShare } from "./razorpayAndWati.ts";

export const adminRouter = express.Router();

const roleEnum = z.enum(["SUPER_ADMIN", "ADMIN", "SUPPORT", "SALES", "VIEWER"]);

// --- Public Auth Meta & One-Time First-Run Bootstrap ---
adminRouter.get("/auth/meta", async (_req, res) => {
  const store = await db.readStore();
  res.json({
    adminPath: getAdminPath(),
    demoMode: isDemoModeEnabled(),
    needsBootstrap: !hasNonDemoSuperAdmin(store),
  });
});

adminRouter.post("/auth/bootstrap", async (req, res) => {
  const schema = z.object({
    staffId: z.string().trim().min(3).max(40),
    email: z.string().trim().email().max(160),
    employeeName: z.string().trim().min(2).max(80),
    password: z.string().min(10).max(128),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || "Invalid bootstrap payload." });
    return;
  }

  const outcome = await db.mutate((store) => {
    if (hasNonDemoSuperAdmin(store)) {
      return { error: "Super Admin already initialized." };
    }
    const now = Date.now();
    const staff: DbStaffUser = {
      id: `staff_${crypto.randomUUID().replace(/-/g, "").slice(0, 12)}`,
      staffId: parsed.data.staffId.toLowerCase(),
      email: parsed.data.email.toLowerCase(),
      employeeName: parsed.data.employeeName,
      role: "SUPER_ADMIN",
      passwordHash: hashPassword(parsed.data.password),
      active: true,
      isDemo: false,
      twoFactorSecret: null,
      twoFactorEnabled: false,
      lastLoginAt: now,
      createdAt: now,
      updatedAt: now,
    };
    store.staffUsers.unshift(staff);
    appendAccessLog(store, {
      staff,
      action: "BOOTSTRAP_SUPER_ADMIN",
      resource: "staff_users",
      targetId: staff.id,
      req,
      details: "Initialized first Super Admin account.",
    });
    return { staff };
  });

  if ("error" in outcome || !outcome.staff) {
    res.status(409).json({ error: outcome.error });
    return;
  }
  touchStaffCookie(req, res, outcome.staff);
  res.json({ staff: serializeStaffSafe(outcome.staff), token: signStaffSession(outcome.staff) });
});

adminRouter.post("/auth/login", async (req, res) => {
  const schema = z.object({
    identifier: z.string().trim().min(2).max(160),
    password: z.string().min(1).max(128),
    totpCode: z.string().trim().optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Enter valid staff ID or email and password." });
    return;
  }

  const idNorm = parsed.data.identifier.toLowerCase();
  const outcome = await db.mutate((store) => {
    const lock = checkLockout(store, `staff:${idNorm}`);
    if (!lock.allowed) return { status: 429, error: lock.error };

    const staff = store.staffUsers.find(
      (s) =>
        (s.staffId.toLowerCase() === idNorm || s.email.toLowerCase() === idNorm) &&
        (!s.isDemo || isDemoModeEnabled()),
    );
    if (!staff || !staff.active || !verifyPasswordHash(parsed.data.password, staff.passwordHash)) {
      const msg = recordFailedAuth(store, `staff:${idNorm}`);
      appendAccessLog(store, {
        staff: staff || null,
        action: "STAFF_LOGIN_FAILED",
        resource: "admin_auth",
        targetId: idNorm,
        req,
        details: "Invalid credentials or inactive staff.",
      });
      return { status: 401, error: msg };
    }

    if (staff.twoFactorEnabled && staff.twoFactorSecret) {
      if (!parsed.data.totpCode) {
        return { status: 206, requiresTotp: true, error: "Enter 6-digit TOTP authenticator code." };
      }
      if (!verifyTotpCode(staff.twoFactorSecret, parsed.data.totpCode)) {
        const msg = recordFailedAuth(store, `staff:${idNorm}`);
        return { status: 401, error: `Invalid 2FA code. ${msg}` };
      }
    }

    resetAuthLockout(store, `staff:${idNorm}`);
    staff.lastLoginAt = Date.now();
    appendAccessLog(store, {
      staff,
      action: "STAFF_LOGIN",
      resource: "admin_auth",
      targetId: staff.id,
      req,
      details: staff.isDemo ? "Demo read-only login" : `Signed in as ${staff.role}`,
    });
    return { status: 200, staff };
  });

  if ("requiresTotp" in outcome && outcome.requiresTotp) {
    res.status(200).json({ requiresTotp: true });
    return;
  }
  if (!("staff" in outcome) || !outcome.staff) {
    res.status(outcome.status).json({ error: outcome.error });
    return;
  }

  touchStaffCookie(req, res, outcome.staff);
  res.json({ staff: serializeStaffSafe(outcome.staff), token: signStaffSession(outcome.staff) });
});

adminRouter.get("/auth/me", async (req, res) => {
  const staff = await getRequestStaff(req);
  if (!staff) {
    res.status(401).json({ error: "Not authenticated." });
    return;
  }
  touchStaffCookie(req, res, staff);
  const store = await db.readStore();
  res.json({
    staff: serializeStaffSafe(staff),
    demoMode: isDemoModeEnabled(),
    counts: getTopBarBadgeCounts(store),
  });
});

adminRouter.post("/auth/logout", async (req, res) => {
  const staff = await getRequestStaff(req);
  if (staff) {
    await recordAccessLogDirect({
      staff,
      action: "STAFF_LOGOUT",
      resource: "admin_auth",
      targetId: staff.id,
      req,
    });
  }
  clearStaffCookie(req, res);
  res.json({ ok: true });
});

adminRouter.post("/auth/change-password", requireStaff("DASHBOARD"), async (req: AuthenticatedStaffRequest, res) => {
  const schema = z.object({
    currentPassword: z.string().min(1),
    newPassword: z.string().min(10).max(128),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "New password must be at least 10 characters." });
    return;
  }
  const staff = req.staff!;
  const outcome = await db.mutate((store) => {
    const target = store.staffUsers.find((s) => s.id === staff.id);
    if (!target || !verifyPasswordHash(parsed.data.currentPassword, target.passwordHash)) {
      return { error: "Current password is incorrect." };
    }
    target.passwordHash = hashPassword(parsed.data.newPassword);
    target.updatedAt = Date.now();
    appendAccessLog(store, {
      staff: target,
      action: "STAFF_PASSWORD_CHANGED",
      resource: "admin_auth",
      targetId: target.id,
      req,
    });
    return { ok: true };
  });
  if ("error" in outcome) {
    res.status(400).json({ error: outcome.error });
    return;
  }
  res.json({ ok: true });
});

adminRouter.post("/auth/totp/setup", requireStaff("DASHBOARD"), async (req: AuthenticatedStaffRequest, res) => {
  const staff = req.staff!;
  const secret = generateTotpSecret();
  await db.mutate((store) => {
    const target = store.staffUsers.find((s) => s.id === staff.id);
    if (target) {
      target.twoFactorSecret = secret;
      target.twoFactorEnabled = false;
    }
  });
  const uri = `otpauth://totp/Qabiltoo:${encodeURIComponent(staff.staffId)}?secret=${secret}&issuer=QabiltooAdmin`;
  res.json({ secret, otpauthUri: uri });
});

adminRouter.post("/auth/totp/verify", requireStaff("DASHBOARD"), async (req: AuthenticatedStaffRequest, res) => {
  const code = String(req.body?.code || "");
  const staff = req.staff!;
  const ok = await db.mutate((store) => {
    const target = store.staffUsers.find((s) => s.id === staff.id);
    if (!target || !target.twoFactorSecret) return false;
    if (!verifyTotpCode(target.twoFactorSecret, code)) return false;
    target.twoFactorEnabled = true;
    appendAccessLog(store, {
      staff: target,
      action: "STAFF_2FA_ENABLED",
      resource: "admin_auth",
      targetId: target.id,
      req,
    });
    return true;
  });
  if (!ok) {
    res.status(400).json({ error: "Invalid 6-digit TOTP verification code." });
    return;
  }
  res.json({ ok: true });
});

// --- Staff Management (SUPER_ADMIN Only) ---
adminRouter.get("/staff", requireStaff("STAFF_MANAGE", { allowDemoRead: false }), async (_req, res) => {
  const store = await db.readStore();
  res.json({
    items: store.staffUsers.filter((s) => !s.isDemo).map(serializeStaffSafe),
  });
});

adminRouter.post("/staff", requireStaff("STAFF_MANAGE", { allowDemoRead: false }), async (req: AuthenticatedStaffRequest, res) => {
  const schema = z.object({
    staffId: z.string().trim().min(3).max(40),
    email: z.string().trim().email().max(160),
    employeeName: z.string().trim().min(2).max(80),
    role: roleEnum,
    password: z.string().min(10).max(128),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || "Invalid staff payload." });
    return;
  }
  const outcome = await db.mutate((store) => {
    const sid = parsed.data.staffId.toLowerCase();
    const email = parsed.data.email.toLowerCase();
    if (store.staffUsers.some((s) => s.staffId.toLowerCase() === sid || s.email.toLowerCase() === email)) {
      return { error: "Staff ID or email already exists." };
    }
    const now = Date.now();
    const created: DbStaffUser = {
      id: `staff_${crypto.randomUUID().replace(/-/g, "").slice(0, 12)}`,
      staffId: sid,
      email,
      employeeName: parsed.data.employeeName,
      role: parsed.data.role as StaffRole,
      passwordHash: hashPassword(parsed.data.password),
      active: true,
      isDemo: false,
      twoFactorSecret: null,
      twoFactorEnabled: false,
      lastLoginAt: null,
      createdAt: now,
      updatedAt: now,
    };
    store.staffUsers.push(created);
    appendAccessLog(store, {
      staff: req.staff!,
      action: "STAFF_CREATED",
      resource: "staff_users",
      targetId: created.id,
      req,
      details: `${created.staffId} (${created.role})`,
    });
    return { item: serializeStaffSafe(created) };
  });
  if ("error" in outcome) {
    res.status(409).json({ error: outcome.error });
    return;
  }
  res.json(outcome);
});

adminRouter.patch("/staff/:id", requireStaff("STAFF_MANAGE", { allowDemoRead: false }), async (req: AuthenticatedStaffRequest, res) => {
  const schema = z.object({
    role: roleEnum.optional(),
    active: z.boolean().optional(),
    resetPassword: z.string().min(10).max(128).optional(),
    employeeName: z.string().trim().min(2).max(80).optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid update payload." });
    return;
  }
  const ok = await db.mutate((store) => {
    const target = store.staffUsers.find((s) => s.id === req.params.id && !s.isDemo);
    if (!target) return false;
    if (parsed.data.role) target.role = parsed.data.role;
    if (typeof parsed.data.active === "boolean") target.active = parsed.data.active;
    if (parsed.data.employeeName) target.employeeName = parsed.data.employeeName;
    if (parsed.data.resetPassword) target.passwordHash = hashPassword(parsed.data.resetPassword);
    target.updatedAt = Date.now();
    appendAccessLog(store, {
      staff: req.staff!,
      action: "STAFF_UPDATED",
      resource: "staff_users",
      targetId: target.id,
      req,
      details: `role=${target.role}, active=${target.active}`,
    });
    return true;
  });
  if (!ok) {
    res.status(404).json({ error: "Staff account not found." });
    return;
  }
  res.json({ ok: true });
});

// --- Dashboard ---
adminRouter.get("/dashboard", requireStaff("DASHBOARD"), async (_req, res) => {
  const store = await db.readStore();
  res.json(getDashboardSummary(store));
});

// --- Settings, Coupons, Stories, Social Comments ---
adminRouter.get("/settings", requireStaff("SETTINGS"), async (_req, res) => {
  const store = await db.readStore();
  res.json({
    settings: store.adminSettings,
    coupons: store.couponCodes,
    gatewayStatus: {
      razorpayConfigured: Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET),
      razorpayWebhookConfigured: Boolean(process.env.RAZORPAY_WEBHOOK_SECRET),
      watiConfigured: Boolean(process.env.WATI_API_URL && process.env.WATI_API_TOKEN),
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "MY_GEMINI_API_KEY"),
    },
  });
});

adminRouter.patch("/settings", requireStaff("SETTINGS"), async (req: AuthenticatedStaffRequest, res) => {
  const section = String(req.body?.section || "");
  const payload = req.body?.payload || {};
  await db.mutate((store) => {
    if (section === "frontendPages") {
      store.adminSettings.frontendPages = { ...store.adminSettings.frontendPages, ...payload };
    } else if (section === "payments") {
      store.adminSettings.payments = { ...store.adminSettings.payments, ...payload };
    } else if (section === "aiModel") {
      store.adminSettings.aiModel = { ...store.adminSettings.aiModel, ...payload };
    } else if (section === "autoCloseRules") {
      store.adminSettings.autoCloseRules = { ...store.adminSettings.autoCloseRules, ...payload };
    }
    appendAccessLog(store, {
      staff: req.staff!,
      action: "SETTINGS_UPDATED",
      resource: "site_settings",
      targetId: section,
      req,
    });
  });
  res.json({ ok: true });
});

adminRouter.post("/coupons", requireStaff("SETTINGS"), async (req: AuthenticatedStaffRequest, res) => {
  const schema = z.object({
    code: z.string().trim().min(3).max(24),
    discountPercent: z.number().min(1).max(90),
    currency: z.enum(["ALL", "INR", "SAR"]),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid coupon details." });
    return;
  }
  await db.mutate((store) => {
    store.couponCodes.unshift({
      id: `cpn_${crypto.randomUUID().replace(/-/g, "").slice(0, 8)}`,
      code: parsed.data.code.toUpperCase(),
      discountPercent: parsed.data.discountPercent,
      currency: parsed.data.currency,
      active: true,
      createdAt: Date.now(),
    });
  });
  res.json({ ok: true });
});

adminRouter.patch("/coupons/:id", requireStaff("SETTINGS"), async (req, res) => {
  await db.mutate((store) => {
    const c = store.couponCodes.find((x) => x.id === req.params.id);
    if (c && typeof req.body?.active === "boolean") c.active = req.body.active;
  });
  res.json({ ok: true });
});

adminRouter.get("/stories", requireStaff("STORIES"), async (req, res) => {
  const store = await db.readStore();
  const tq = parseTableQuery(req.query as Record<string, unknown>, "createdAt");
  const statusFilter = String(req.query.status || "ALL").toUpperCase();
  const rows =
    statusFilter === "ALL" ? store.stories : store.stories.filter((s) => s.status === statusFilter);
  res.json(
    paginateAndSort(
      rows,
      tq,
      (s) => `${s.coupleNames} ${s.title} ${s.city} ${s.status}`,
      (s, k) => (k === "title" ? s.title : k === "status" ? s.status : s.createdAt),
    ),
  );
});

adminRouter.post("/stories", requireStaff("STORIES"), async (req: AuthenticatedStaffRequest, res) => {
  const b = req.body || {};
  const coupleNames = String(b.coupleNames || "").trim();
  const title = String(b.title || "").trim();
  const quote = String(b.quote || "").trim();
  const story = String(b.story || "").trim();
  if (!coupleNames || !title || !quote || !story) {
    res.status(400).json({ error: "Complete all story fields." });
    return;
  }
  await db.mutate((store) => {
    store.stories.unshift({
      id: `story_${crypto.randomUUID().replace(/-/g, "").slice(0, 10)}`,
      coupleNames,
      title,
      quote,
      story,
      city: String(b.city || "Mumbai"),
      country: String(b.country || "India"),
      marriedAt: String(b.marriedAt || "June 2026"),
      featured: Boolean(b.featured ?? true),
      approved: true,
      status: "APPROVED",
      imageKey: "success_couple_1",
      createdAt: Date.now(),
    });
    appendAccessLog(store, { staff: req.staff!, action: "STORY_CREATED", resource: "stories", targetId: title, req });
  });
  res.json({ ok: true });
});

adminRouter.patch("/stories/:id", requireStaff("STORIES"), async (req: AuthenticatedStaffRequest, res) => {
  await db.mutate((store) => {
    const s = store.stories.find((x) => x.id === req.params.id);
    if (!s) return;
    if (req.body?.status) {
      const st = String(req.body.status).toUpperCase() as "PENDING" | "APPROVED" | "REJECTED";
      s.status = st;
      s.approved = st === "APPROVED";
    }
    if (typeof req.body?.title === "string") s.title = req.body.title;
    if (typeof req.body?.quote === "string") s.quote = req.body.quote;
    if (typeof req.body?.story === "string") s.story = req.body.story;
    appendAccessLog(store, { staff: req.staff!, action: "STORY_UPDATED", resource: "stories", targetId: s.id, req });
  });
  res.json({ ok: true });
});

adminRouter.delete("/stories/:id", requireStaff("STORIES"), async (req: AuthenticatedStaffRequest, res) => {
  await db.mutate((store) => {
    store.stories = store.stories.filter((x) => x.id !== req.params.id);
    appendAccessLog(store, { staff: req.staff!, action: "STORY_DELETED", resource: "stories", targetId: req.params.id, req });
  });
  res.json({ ok: true });
});

adminRouter.get("/social-comments", requireStaff("SETTINGS"), async (req, res) => {
  const store = await db.readStore();
  const tq = parseTableQuery(req.query as Record<string, unknown>, "createdAt");
  res.json(
    paginateAndSort(
      store.socialComments,
      tq,
      (c) => `${c.author} ${c.city} ${c.body} ${c.status}`,
      (c, k) => (k === "status" ? c.status : c.createdAt),
    ),
  );
});

adminRouter.patch("/social-comments/:id", requireStaff("SETTINGS"), async (req, res) => {
  await db.mutate((store) => {
    const c = store.socialComments.find((x) => x.id === req.params.id);
    if (!c) return;
    if (req.body?.status) c.status = req.body.status;
    if (typeof req.body?.body === "string") c.body = req.body.body;
  });
  res.json({ ok: true });
});

// --- Member Lookup Jump ("Enter Member Id") ---
adminRouter.get("/members/jump", requireStaff("MEMBERS_READ"), async (req: AuthenticatedStaffRequest, res) => {
  const q = String(req.query.q || "").trim().toLowerCase();
  if (!q) {
    res.status(400).json({ error: "Enter a member ID, name, phone, or email." });
    return;
  }
  const store = await db.readStore();
  const found = store.profiles.find(
    (p) =>
      p.memberCode.toLowerCase() === q ||
      p.id.toLowerCase() === q ||
      p.fullName.toLowerCase().includes(q) ||
      p.contactEmail.toLowerCase() === q ||
      p.contactPhone.replace(/\s+/g, "").includes(q.replace(/\s+/g, "")),
  );
  if (!found) {
    res.status(404).json({ error: "No matching member found." });
    return;
  }
  res.json({ memberId: found.id, memberCode: found.memberCode });
});

// --- Members Paginated Lists (All 8 Member views + Pending 4 + Approved + Auto Closed) ---
adminRouter.get("/members", requireStaff("MEMBERS_READ"), async (req: AuthenticatedStaffRequest, res) => {
  const store = await db.readStore();
  const staff = req.staff!;
  const list = String(req.query.list || "all");
  const gender = String(req.query.gender || "ALL");
  const region = String(req.query.region || "").trim().toLowerCase();
  const language = String(req.query.language || "ALL");
  const plan = String(req.query.plan || "ALL");
  const statusFilter = String(req.query.status || "ALL");

  const tq = parseTableQuery(req.query as Record<string, unknown>, "createdAt");

  const rows = store.profiles.filter((p) => {
    if (list === "all" && p.deletedAt) return false;
    if (list === "free" && (p.membershipTier.toLowerCase() !== "free" || p.deletedAt)) return false;
    if (list === "unlimited" && (!p.membershipTier.toLowerCase().includes("unlimited") || p.deletedAt)) return false;
    if (list === "pending_otp" && (p.otpVerified || p.deletedAt)) return false;
    if (list === "blocked" && (!p.blockedContact || p.deletedAt)) return false;
    if (list === "deleted" && !p.deletedAt) return false;
    if (list === "rejected" && p.approvalStatus !== "REJECTED") return false;
    if (list === "assisted_prediction" && (!p.assistedOptIn && p.assistedPredictionScore < 75)) return false;
    if (list === "pending_all" && (p.approvalStatus !== "PENDING" || p.deletedAt)) return false;
    if (list === "pending_otp_yes" && (p.approvalStatus !== "PENDING" || !p.otpVerified || p.deletedAt)) return false;
    if (list === "pending_otp_no" && (p.approvalStatus !== "PENDING" || p.otpVerified || p.deletedAt)) return false;
    if (list === "pending_discard" && p.approvalStatus !== "DISCARDED") return false;
    if (list === "approved" && (p.approvalStatus !== "APPROVED" || p.deletedAt)) return false;
    if (list === "auto_closed" && p.approvalStatus !== "AUTO_CLOSED" && !p.deletedAt) return false;

    if (gender !== "ALL" && p.gender !== gender) return false;
    if (region && !`${p.city} ${p.state} ${p.country}`.toLowerCase().includes(region)) return false;
    if (language !== "ALL" && p.motherTongue.toLowerCase() !== language.toLowerCase()) return false;
    if (plan !== "ALL" && p.membershipTier.toLowerCase() !== plan.toLowerCase()) return false;
    if (statusFilter !== "ALL" && p.approvalStatus !== statusFilter) return false;
    return true;
  });

  const paged = paginateAndSort(
    rows.map((p) => maskProfilePiiForStaff(p, staff)),
    tq,
    (p) => `${p.memberCode} ${p.fullName} ${p.city} ${p.motherTongue} ${p.membershipTier} ${p.approvalStatus}`,
    (p, key) => {
      switch (key) {
        case "fullName":
          return p.fullName;
        case "memberCode":
          return p.memberCode;
        case "age":
          return p.age;
        case "completionPercent":
          return p.completionPercent;
        case "membershipTier":
          return p.membershipTier;
        case "approvalStatus":
          return p.approvalStatus;
        default:
          return p.createdAt;
      }
    },
  );
  res.json(paged);
});

adminRouter.get("/members/:id", requireStaff("MEMBERS_READ"), async (req: AuthenticatedStaffRequest, res) => {
  const store = await db.readStore();
  const staff = req.staff!;
  const p = store.profiles.find((x) => x.id === req.params.id || x.memberCode === req.params.id);
  if (!p) {
    res.status(404).json({ error: "Member profile not found." });
    return;
  }
  const canSeeIdMeta = staff.role === "ADMIN" || staff.role === "SUPER_ADMIN";
  const verifications = canSeeIdMeta ? store.verifications.filter((v) => v.profileId === p.id) : [];
  const notes = store.memberNotes.filter((n) => n.memberId === p.id);
  const ai = store.aiScreenings.find((a) => a.memberId === p.id) || null;
  res.json({
    member: maskProfilePiiForStaff(p, staff),
    verifications,
    notes,
    ai,
  });
});

adminRouter.post("/members/:id/reveal-pii", requireStaff("MEMBERS_READ"), async (req: AuthenticatedStaffRequest, res) => {
  const staff = req.staff!;
  if (staff.role === "VIEWER" || staff.isDemo) {
    res.status(403).json({ error: "Masked PII cannot be revealed to Demo/Viewer accounts." });
    return;
  }
  const store = await db.readStore();
  const p = store.profiles.find((x) => x.id === req.params.id);
  if (!p) {
    res.status(404).json({ error: "Member not found." });
    return;
  }
  await recordAccessLogDirect({
    staff,
    action: "PII_REVEAL",
    resource: "member_contact",
    targetId: p.id,
    req,
    details: `Revealed email & phone for ${p.memberCode}`,
  });
  res.json({ email: p.contactEmail, phone: p.contactPhone });
});

adminRouter.get("/members/:id/id-doc-url/:docId", requireStaff("ID_DOCS", { allowDemoRead: false }), async (req: AuthenticatedStaffRequest, res) => {
  const staff = req.staff!;
  const store = await db.readStore();
  const doc = store.privateIdDocs.find((d) => d.id === req.params.docId && d.ownerUid === req.params.id);
  if (!doc) {
    res.status(404).json({ error: "ID document not found." });
    return;
  }
  const token = signIdDocUrlToken(doc.id, staff.id);
  await recordAccessLogDirect({
    staff,
    action: "ID_DOC_URL_SIGNED",
    resource: "private_id_doc",
    targetId: doc.id,
    req,
    details: `Signed 120s URL for member ${req.params.id}`,
  });
  res.json({ signedUrl: `/api/admin/id-doc-view?token=${encodeURIComponent(token)}`, expiresInSec: 120 });
});

adminRouter.get("/id-doc-view", requireStaff("ID_DOCS", { allowDemoRead: false }), async (req: AuthenticatedStaffRequest, res) => {
  const token = String(req.query.token || "");
  const verified = verifyIdDocUrlToken(token);
  if (!verified || verified.staffId !== req.staff!.id) {
    res.status(403).json({ error: "Signed ID document link is invalid or expired." });
    return;
  }
  const store = await db.readStore();
  const doc = store.privateIdDocs.find((d) => d.id === verified.docId);
  if (!doc) {
    res.status(404).json({ error: "ID document missing." });
    return;
  }
  await recordAccessLogDirect({
    staff: req.staff!,
    action: "ID_DOC_VIEWED",
    resource: "private_id_doc",
    targetId: doc.id,
    req,
  });
  res.json({ doc });
});

adminRouter.post("/members/:id/action", requireStaff("MEMBERS_WRITE"), async (req: AuthenticatedStaffRequest, res) => {
  const action = String(req.body?.action || "");
  const staff = req.staff!;
  if (action === "hard_delete" && staff.role !== "SUPER_ADMIN") {
    res.status(403).json({ error: "Only Super Admin may permanently delete members." });
    return;
  }

  const ok = await db.mutate((store) => {
    const idx = store.profiles.findIndex((p) => p.id === req.params.id);
    if (idx === -1) return false;
    const p = store.profiles[idx];
    const now = Date.now();

    if (action === "approve") {
      p.approvalStatus = "APPROVED";
      p.active = true;
      p.deletedAt = null;
      p.approvedByStaffId = staff.id;
      p.approvedByName = staff.employeeName;
      p.approvedAt = now;
      store.supportMessages.unshift({
        id: `smsg_${crypto.randomUUID().replace(/-/g, "").slice(0, 10)}`,
        memberId: p.id,
        staffId: staff.id,
        eName: staff.employeeName,
        body: "Mubarak! Your Qabiltoo profile has been approved and is now live for verified matches.",
        direction: "OUTBOUND",
        starred: false,
        isHelpMsg: false,
        readAt: now,
        createdAt: now,
      });
    } else if (action === "reject") {
      p.approvalStatus = "REJECTED";
      p.rejectedReason = String(req.body?.reason || "Profile rejected by review team.");
      p.active = false;
    } else if (action === "block") {
      p.blockedContact = true;
    } else if (action === "unblock") {
      p.blockedContact = false;
    } else if (action === "delete") {
      p.deletedAt = now;
      p.active = false;
    } else if (action === "restore") {
      p.deletedAt = null;
      p.autoClosedAt = null;
      p.approvalStatus = "APPROVED";
      p.active = true;
    } else if (action === "hard_delete" || action === "dpdp_erase") {
      store.profiles.splice(idx, 1);
      store.users = store.users.filter((u) => u.id !== p.ownerId);
      store.privateContacts = store.privateContacts.filter((c) => c.userId !== p.ownerId);
      store.privateIdDocs = store.privateIdDocs.filter((d) => d.ownerUid !== p.ownerId);
    } else if (action === "change_plan") {
      p.membershipTier = String(req.body?.membershipTier || p.membershipTier);
    } else if (action === "edit") {
      if (typeof req.body?.city === "string") p.city = req.body.city;
      if (typeof req.body?.profession === "string") p.profession = req.body.profession;
      if (typeof req.body?.bio === "string") p.bio = req.body.bio;
      p.completionPercent = calculateProfileCompletionPercent(p);
    } else if (action === "add_note") {
      const note = String(req.body?.note || "").trim();
      if (note) {
        store.memberNotes.unshift({
          id: `mn_${crypto.randomUUID().replace(/-/g, "").slice(0, 10)}`,
          memberId: p.id,
          staffId: staff.id,
          eName: staff.employeeName,
          note,
          createdAt: now,
        });
      }
    }
    p.updatedAt = now;
    appendAccessLog(store, {
      staff,
      action: `MEMBER_${action.toUpperCase()}`,
      resource: "members",
      targetId: p.id,
      req,
      details: String(req.body?.reason || req.body?.note || req.body?.membershipTier || ""),
    });
    return true;
  });

  if (!ok) {
    res.status(404).json({ error: "Member not found." });
    return;
  }
  res.json({ ok: true });
});

adminRouter.post("/members/bulk", requireStaff("MEMBERS_WRITE"), async (req: AuthenticatedStaffRequest, res) => {
  const ids: string[] = Array.isArray(req.body?.ids) ? req.body.ids.map(String) : [];
  const action = String(req.body?.action || "");
  if (ids.length === 0) {
    res.status(400).json({ error: "Select at least one member." });
    return;
  }
  const staff = req.staff!;
  if (action === "export_csv") {
    const store = await db.readStore();
    const selected = store.profiles.filter((p) => ids.includes(p.id));
    const csv = toCsv(
      ["Member ID", "Name", "Gender", "Age", "City", "Language", "Plan", "Tier", "Percent", "Status"],
      selected.map((p) => [
        p.memberCode,
        p.fullName,
        p.gender,
        p.age,
        p.city,
        p.motherTongue,
        p.membershipTier,
        p.tier,
        p.completionPercent,
        p.approvalStatus,
      ]),
    );
    res.json({ csv });
    return;
  }

  await db.mutate((store) => {
    const now = Date.now();
    for (const p of store.profiles) {
      if (!ids.includes(p.id)) continue;
      if (action === "approve") {
        p.approvalStatus = "APPROVED";
        p.active = true;
        p.approvedByStaffId = staff.id;
        p.approvedByName = staff.employeeName;
        p.approvedAt = now;
      } else if (action === "reject") {
        p.approvalStatus = "REJECTED";
        p.rejectedReason = String(req.body?.reason || "Bulk moderation rejection.");
        p.active = false;
      }
      p.updatedAt = now;
    }
    appendAccessLog(store, {
      staff,
      action: `BULK_${action.toUpperCase()}`,
      resource: "members",
      targetId: `${ids.length} members`,
      req,
    });
  });
  res.json({ ok: true });
});

// --- AI Approval ---
adminRouter.get("/ai-approval", requireStaff("AI_APPROVAL"), async (req: AuthenticatedStaffRequest, res) => {
  const store = await db.readStore();
  const subtab = String(req.query.subtab || "free");
  const tq = parseTableQuery(req.query as Record<string, unknown>, "createdAt");

  const joined = store.profiles
    .filter((p) => !p.deletedAt)
    .map((p) => {
      const screening = store.aiScreenings.find((a) => a.memberId === p.id);
      return {
        memberId: p.id,
        memberCode: p.memberCode,
        fullName: p.fullName,
        photoKey: p.photoKey,
        membershipTier: p.membershipTier,
        completionPercent: p.completionPercent,
        result: screening?.result || "PENDING",
        score: screening?.score ?? 50,
        reason: screening?.reason || "Awaiting initial AI evaluation.",
        overriddenBy: screening?.overriddenBy || null,
        modelUsed: screening?.modelUsed || "rules-fallback",
        createdAt: screening?.updatedAt || p.createdAt,
      };
    })
    .filter((row) => {
      if (subtab === "free") return row.membershipTier.toLowerCase() === "free";
      if (subtab === "accepted") return row.result === "ACCEPTED";
      if (subtab === "pending") return row.result === "PENDING";
      return true;
    });

  res.json(
    paginateAndSort(
      joined,
      tq,
      (r) => `${r.memberCode} ${r.fullName} ${r.reason} ${r.result}`,
      (r, k) => (k === "score" ? r.score : k === "fullName" ? r.fullName : r.createdAt),
    ),
  );
});

adminRouter.post("/ai-approval/:memberId/run", requireStaff("AI_APPROVAL"), async (req: AuthenticatedStaffRequest, res) => {
  const rec = await runAiScreeningForMember(req.params.memberId);
  if (!rec) {
    res.status(404).json({ error: "Member not found." });
    return;
  }
  await recordAccessLogDirect({
    staff: req.staff!,
    action: "AI_SCREENING_RUN",
    resource: "ai_screening",
    targetId: req.params.memberId,
    req,
    details: `${rec.result} (${rec.score}%) via ${rec.modelUsed}`,
  });
  res.json({ screening: rec });
});

adminRouter.post("/ai-approval/:memberId/override", requireStaff("AI_APPROVAL"), async (req: AuthenticatedStaffRequest, res) => {
  const result = String(req.body?.result || "").toUpperCase();
  if (result !== "ACCEPTED" && result !== "PENDING") {
    res.status(400).json({ error: "Invalid override result." });
    return;
  }
  const staff = req.staff!;
  await db.mutate((store) => {
    const existing = store.aiScreenings.find((a) => a.memberId === req.params.memberId);
    const now = Date.now();
    if (existing) {
      existing.result = result;
      existing.overriddenBy = staff.employeeName;
      existing.reason = String(req.body?.reason || `Manual override by ${staff.employeeName}`);
      existing.updatedAt = now;
    } else {
      store.aiScreenings.unshift({
        id: `ais_${crypto.randomUUID().replace(/-/g, "").slice(0, 10)}`,
        memberId: req.params.memberId,
        result,
        score: result === "ACCEPTED" ? 85 : 50,
        reason: `Manual override by ${staff.employeeName}`,
        overriddenBy: staff.employeeName,
        modelUsed: "human-override",
        createdAt: now,
        updatedAt: now,
      });
    }
    const prof = store.profiles.find((p) => p.id === req.params.memberId);
    if (prof && result === "ACCEPTED") {
      prof.approvalStatus = "APPROVED";
      prof.active = true;
      prof.approvedByStaffId = staff.id;
      prof.approvedByName = staff.employeeName;
      prof.approvedAt = now;
    }
    appendAccessLog(store, {
      staff,
      action: "AI_SCREENING_OVERRIDE",
      resource: "ai_screening",
      targetId: req.params.memberId,
      req,
      details: `Overridden to ${result}`,
    });
  });
  res.json({ ok: true });
});

// --- Duplicate Profiles & Auto-Close ---
adminRouter.get("/duplicates", requireStaff("DUPLICATES"), async (req: AuthenticatedStaffRequest, res) => {
  const store = await db.readStore();
  const staff = req.staff!;
  const items = store.duplicateDecisions.map((d) => {
    const a = store.profiles.find((p) => p.id === d.memberAId);
    const b = store.profiles.find((p) => p.id === d.memberBId);
    return {
      ...d,
      memberA: a ? maskProfilePiiForStaff(a, staff) : null,
      memberB: b ? maskProfilePiiForStaff(b, staff) : null,
    };
  });
  res.json({ items });
});

adminRouter.post("/duplicates/scan", requireStaff("DUPLICATES"), async (req: AuthenticatedStaffRequest, res) => {
  const added = await db.mutate((store) => {
    const found = detectDuplicatePairs(store);
    appendAccessLog(store, {
      staff: req.staff!,
      action: "DUPLICATE_SCAN",
      resource: "duplicates",
      targetId: `${found.length} new`,
      req,
    });
    return found;
  });
  res.json({ detectedCount: added.length });
});

adminRouter.post("/duplicates/:id/resolve", requireStaff("DUPLICATES"), async (req: AuthenticatedStaffRequest, res) => {
  const action = String(req.body?.action || "");
  const staff = req.staff!;
  await db.mutate((store) => {
    const d = store.duplicateDecisions.find((x) => x.id === req.params.id);
    if (!d) return;
    if (action === "merge") {
      d.status = "MERGED";
      const dupProfile = store.profiles.find((p) => p.id === d.memberBId);
      if (dupProfile) {
        dupProfile.deletedAt = Date.now();
        dupProfile.active = false;
        dupProfile.approvalStatus = "DISCARDED";
      }
    } else if (action === "block") {
      d.status = "BLOCKED";
      const dupProfile = store.profiles.find((p) => p.id === d.memberBId);
      if (dupProfile) {
        dupProfile.blockedContact = true;
        dupProfile.active = false;
      }
    } else {
      d.status = "KEPT_BOTH";
    }
    d.resolvedByStaffId = staff.id;
    d.updatedAt = Date.now();
    appendAccessLog(store, {
      staff,
      action: `DUPLICATE_${action.toUpperCase()}`,
      resource: "duplicates",
      targetId: d.id,
      req,
    });
  });
  res.json({ ok: true });
});

adminRouter.post("/auto-close/run", requireStaff("AUTO_CLOSE"), async (req: AuthenticatedStaffRequest, res) => {
  const closedCount = await db.mutate((store) => {
    const rules = store.adminSettings.autoCloseRules;
    const cutoff = Date.now() - rules.inactiveDays * 86400_000;
    let count = 0;
    for (const p of store.profiles) {
      if (p.deletedAt || p.approvalStatus === "AUTO_CLOSED") continue;
      if (p.lastLoginAt < cutoff || (p.membershipTier === "Free" && p.completionPercent < rules.expiredPlanMinPercent && Date.now() - p.createdAt > 90 * 86400_000)) {
        p.approvalStatus = "AUTO_CLOSED";
        p.autoClosedAt = Date.now();
        p.autoCloseReason = `Auto-closed by rule (${rules.inactiveDays}d inactivity / incomplete)`;
        p.active = false;
        count++;
      }
    }
    appendAccessLog(store, {
      staff: req.staff!,
      action: "AUTO_CLOSE_EXECUTED",
      resource: "members",
      targetId: `${count} closed`,
      req,
    });
    return count;
  });
  res.json({ closedCount });
});

// --- Request Call Back ---
adminRouter.get("/callbacks", requireStaff("CALLBACKS"), async (req: AuthenticatedStaffRequest, res) => {
  const store = await db.readStore();
  const staff = req.staff!;
  const tq = parseTableQuery(req.query as Record<string, unknown>, "createdAt");

  const enriched = store.callBackRequests.map((c) => {
    const member = store.profiles.find((p) => p.id === c.memberId);
    const maskedEmail = staff.isDemo || staff.role === "VIEWER"
      ? maskEmail(member?.contactEmail || "", true)
      : maskEmail(member?.contactEmail || "", false);
    return {
      ...c,
      memberName: member?.fullName || c.memberId,
      memberCode: member?.memberCode || c.memberId,
      photoKey: member?.photoKey || null,
      email: maskedEmail,
    };
  });

  res.json(
    paginateAndSort(
      enriched,
      tq,
      (r) => `${r.memberName} ${r.memberCode} ${r.type} ${r.eName} ${r.status}`,
      (r, k) => (k === "memberName" ? r.memberName : k === "type" ? r.type : k === "eName" ? r.eName : r.createdAt),
    ),
  );
});

adminRouter.patch("/callbacks/:id", requireStaff("CALLBACKS"), async (req: AuthenticatedStaffRequest, res) => {
  const staff = req.staff!;
  await db.mutate((store) => {
    const c = store.callBackRequests.find((x) => x.id === req.params.id);
    if (!c) return;
    if (req.body?.claim) {
      c.assignedStaffId = staff.id;
      c.eName = staff.employeeName;
      c.status = "IN_PROGRESS";
      c.seen = true;
    }
    if (typeof req.body?.seen === "boolean") {
      c.seen = req.body.seen;
      if (!c.eName) c.eName = staff.employeeName;
    }
    if (typeof req.body?.notes === "string") c.notes = req.body.notes;
    if (req.body?.status) {
      c.status = req.body.status;
      if (!c.eName) c.eName = staff.employeeName;
    }
    c.updatedAt = Date.now();
    appendAccessLog(store, {
      staff,
      action: "CALLBACK_UPDATED",
      resource: "callbacks",
      targetId: c.id,
      req,
      details: `status=${c.status}, seen=${c.seen}`,
    });
  });
  res.json({ ok: true });
});

// --- Payment Information & Sales Order ---
adminRouter.get("/payments", requireStaff("PAYMENTS_READ"), async (req: AuthenticatedStaffRequest, res) => {
  const store = await db.readStore();
  const status = String(req.query.status || "ALL");
  const type = String(req.query.type || "ALL");
  const plan = String(req.query.plan || "ALL");
  const currency = String(req.query.currency || "ALL");
  const lessThan40 = String(req.query.lessThan40 || "") === "true";
  const tq = parseTableQuery(req.query as Record<string, unknown>, "createdAt");

  const enriched = store.paymentOrders
    .map((o) => {
      const m = store.profiles.find((p) => p.id === o.memberId);
      const percent = m?.completionPercent ?? o.percentSnapshot;
      return {
        ...o,
        memberName: m?.fullName || o.memberId,
        memberCode: m?.memberCode || o.memberId,
        photoKey: m?.photoKey || null,
        percent,
      };
    })
    .filter((o) => {
      if (status !== "ALL" && o.status !== status) return false;
      if (type !== "ALL" && o.type !== type) return false;
      if (plan !== "ALL" && !o.plan.toLowerCase().includes(plan.toLowerCase())) return false;
      if (currency !== "ALL" && o.currency !== currency) return false;
      if (lessThan40 && o.percent >= 40) return false;
      return true;
    });

  res.json(
    paginateAndSort(
      enriched,
      tq,
      (r) => `${r.orderCode} ${r.memberName} ${r.memberCode} ${r.plan} ${r.status} ${r.type} ${r.currency} ${r.eName}`,
      (r, k) => {
        if (k === "amount") return r.amount;
        if (k === "percent") return r.percent;
        if (k === "memberName") return r.memberName;
        if (k === "status") return r.status;
        return r.createdAt;
      },
    ),
  );
});

adminRouter.patch("/payments/:id/seen", requireStaff("PAYMENTS_WRITE"), async (req: AuthenticatedStaffRequest, res) => {
  const staff = req.staff!;
  await db.mutate((store) => {
    const o = store.paymentOrders.find((x) => x.id === req.params.id);
    if (!o) return;
    o.seen = typeof req.body?.seen === "boolean" ? req.body.seen : !o.seen;
    if (!o.eName) o.eName = staff.employeeName;
    o.updatedAt = Date.now();
  });
  res.json({ ok: true });
});

adminRouter.post("/payments/manual", requireStaff("PAYMENTS_WRITE"), async (req: AuthenticatedStaffRequest, res) => {
  const schema = z.object({
    memberId: z.string().min(1),
    plan: z.string().min(2).max(120),
    amount: z.number().positive(),
    currency: z.enum(["INR", "SAR"]),
    notes: z.string().trim().min(4, "Audit note is required for manual Admin payment."),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || "Invalid manual payment payload." });
    return;
  }
  const staff = req.staff!;
  await db.mutate((store) => {
    const m = store.profiles.find((p) => p.id === parsed.data.memberId || p.memberCode === parsed.data.memberId);
    const now = Date.now();
    const orderId = `pay_${crypto.randomUUID().replace(/-/g, "").slice(0, 10)}`;
    store.paymentOrders.unshift({
      id: orderId,
      orderCode: `ORD-MAN-${String(9000 + store.paymentOrders.length + 1)}`,
      memberId: m?.id || parsed.data.memberId,
      plan: parsed.data.plan,
      amount: parsed.data.amount,
      currency: parsed.data.currency,
      gateway: "manual",
      gatewayOrderId: null,
      gatewayPaymentId: `ADMIN-${now.toString().slice(-6)}`,
      status: "paid details",
      type: "Admin",
      couponCode: null,
      staffId: staff.id,
      eName: staff.employeeName,
      notes: parsed.data.notes,
      seen: true,
      percentSnapshot: m?.completionPercent || 50,
      createdAt: now,
      updatedAt: now,
    });
    if (m) {
      m.membershipTier = parsed.data.plan.includes("Unlimited")
        ? "Unlimited"
        : parsed.data.plan.includes("Assisted")
          ? "Assisted"
          : "Gold";
      m.updatedAt = now;
    }
    appendAccessLog(store, {
      staff,
      action: "MANUAL_PAYMENT_RECORDED",
      resource: "payment_orders",
      targetId: orderId,
      req,
      details: `${parsed.data.amount} ${parsed.data.currency} (${parsed.data.plan}) — ${parsed.data.notes}`,
    });
  });
  res.json({ ok: true });
});

adminRouter.get("/payments/export", requireStaff("PAYMENTS_READ"), async (_req, res) => {
  const store = await db.readStore();
  const csv = toCsv(
    ["Order Code", "Member", "Plan", "Amount", "Currency", "Status", "Type", "Percent", "E Name", "Date"],
    store.paymentOrders.map((o) => {
      const m = store.profiles.find((p) => p.id === o.memberId);
      return [
        o.orderCode,
        m?.fullName || o.memberId,
        o.plan,
        o.amount,
        o.currency,
        o.status,
        o.type,
        m?.completionPercent ?? o.percentSnapshot,
        o.eName,
        new Date(o.createdAt).toISOString(),
      ];
    }),
  );
  res.type("text/csv").send(csv);
});

// --- Users Visited Plans ---
adminRouter.get("/visited-plans", requireStaff("VISITED_PLANS"), async (req: AuthenticatedStaffRequest, res) => {
  const store = await db.readStore();
  const staff = req.staff!;
  const tq = parseTableQuery(req.query as Record<string, unknown>, "visitedAt");
  const rows = store.planVisits.map((v) => {
    const m = store.profiles.find((p) => p.id === v.memberId);
    const email = staff.isDemo || staff.role === "VIEWER"
      ? maskEmail(m?.contactEmail || "", true)
      : maskEmail(m?.contactEmail || "", false);
    return {
      ...v,
      memberName: m?.fullName || v.memberId,
      memberCode: m?.memberCode || v.memberId,
      photoKey: m?.photoKey || null,
      email,
      percent: m?.completionPercent ?? 45,
    };
  });
  res.json(
    paginateAndSort(
      rows,
      tq,
      (r) => `${r.memberName} ${r.memberCode} ${r.device} ${r.eName} ${r.seen ? "seen" : "unseen"}`,
      (r, k) => (k === "percent" ? r.percent : k === "memberName" ? r.memberName : r.visitedAt),
    ),
  );
});

adminRouter.patch("/visited-plans/:id/seen", requireStaff("VISITED_PLANS"), async (req: AuthenticatedStaffRequest, res) => {
  const staff = req.staff!;
  await db.mutate((store) => {
    const v = store.planVisits.find((x) => x.id === req.params.id);
    if (!v) return;
    v.seen = typeof req.body?.seen === "boolean" ? req.body.seen : !v.seen;
    v.seenByStaffId = staff.id;
    v.eName = staff.employeeName;
  });
  res.json({ ok: true });
});

adminRouter.post("/visited-plans/mark-all-seen", requireStaff("VISITED_PLANS"), async (req: AuthenticatedStaffRequest, res) => {
  const staff = req.staff!;
  await db.mutate((store) => {
    for (const v of store.planVisits) {
      if (!v.seen) {
        v.seen = true;
        v.seenByStaffId = staff.id;
        v.eName = staff.employeeName;
      }
    }
    appendAccessLog(store, {
      staff,
      action: "VISITED_PLANS_MARK_ALL_SEEN",
      resource: "plan_visits",
      req,
    });
  });
  res.json({ ok: true });
});

// --- Unseen Messages / Support Messages ---
adminRouter.get("/messages/threads", requireStaff("MESSAGES"), async (req, res) => {
  const store = await db.readStore();
  const filter = String(req.query.filter || "unseen");
  const q = String(req.query.search || "").trim().toLowerCase();

  const byMember = new Map<string, typeof store.supportMessages>();
  for (const m of store.supportMessages) {
    const arr = byMember.get(m.memberId) || [];
    arr.push(m);
    byMember.set(m.memberId, arr);
  }

  const threads = Array.from(byMember.entries())
    .map(([memberId, msgs]) => {
      const sorted = [...msgs].sort((a, b) => b.createdAt - a.createdAt);
      const latest = sorted[0];
      const prof = store.profiles.find((p) => p.id === memberId);
      const unreadCount = sorted.filter((x) => x.direction === "INBOUND" && !x.readAt).length;
      const hasStarred = sorted.some((x) => x.starred);
      const hasHelp = sorted.some((x) => x.isHelpMsg);
      return {
        memberId,
        memberCode: prof?.memberCode || memberId,
        memberName: prof?.fullName || memberId,
        photoKey: prof?.photoKey || null,
        staffName: latest?.eName || "Care Desk",
        lastBody: latest?.body || "",
        lastAt: latest?.createdAt || 0,
        unreadCount,
        hasStarred,
        hasHelp,
      };
    })
    .filter((t) => {
      if (filter === "unseen" && t.unreadCount === 0) return false;
      if (filter === "starred" && !t.hasStarred) return false;
      if (filter === "help" && !t.hasHelp) return false;
      if (q && !`${t.memberName} ${t.memberCode} ${t.staffName} ${t.lastBody}`.toLowerCase().includes(q)) return false;
      return true;
    })
    .sort((a, b) => b.lastAt - a.lastAt);

  res.json({ threads });
});

adminRouter.get("/messages/thread/:memberId", requireStaff("MESSAGES"), async (req: AuthenticatedStaffRequest, res) => {
  const staff = req.staff!;
  const memberId = req.params.memberId;
  const store = await db.readStore();
  const member = store.profiles.find((p) => p.id === memberId);
  const messages = store.supportMessages
    .filter((m) => m.memberId === memberId)
    .sort((a, b) => a.createdAt - b.createdAt);

  // Mark inbound as read when non-demo staff opens thread
  if (!staff.isDemo && staff.role !== "VIEWER") {
    await db.mutate((s) => {
      const now = Date.now();
      for (const m of s.supportMessages) {
        if (m.memberId === memberId && !m.readAt) m.readAt = now;
      }
    });
  }

  const openReport = store.reports.find((r) => r.reportedProfileId === memberId && r.status === "OPEN") || null;

  res.json({
    member: member ? maskProfilePiiForStaff(member, staff) : null,
    messages,
    openReportId: openReport?.id || null,
  });
});

adminRouter.post("/messages/thread/:memberId", requireStaff("MESSAGES"), async (req: AuthenticatedStaffRequest, res) => {
  const body = String(req.body?.body || "").trim();
  if (!body) {
    res.status(400).json({ error: "Message body cannot be empty." });
    return;
  }
  const staff = req.staff!;
  const created = await db.mutate((store) => {
    const now = Date.now();
    const msg = {
      id: `smsg_${crypto.randomUUID().replace(/-/g, "").slice(0, 12)}`,
      memberId: req.params.memberId,
      staffId: staff.id,
      eName: staff.employeeName,
      body: body.slice(0, 2000),
      direction: "OUTBOUND" as const,
      starred: Boolean(req.body?.starred),
      isHelpMsg: false,
      readAt: now,
      createdAt: now,
    };
    store.supportMessages.push(msg);
    appendAccessLog(store, {
      staff,
      action: "SUPPORT_MESSAGE_SENT",
      resource: "support_messages",
      targetId: req.params.memberId,
      req,
    });
    return msg;
  });
  res.json({ message: created });
});

adminRouter.patch("/messages/:id/star", requireStaff("MESSAGES"), async (req, res) => {
  await db.mutate((store) => {
    const m = store.supportMessages.find((x) => x.id === req.params.id);
    if (m) m.starred = !m.starred;
  });
  res.json({ ok: true });
});

// Privacy-guarded Reported Member Chat Viewer (strictly blocks unless an OPEN report exists)
adminRouter.get("/messages/reported-chat/:reportId", requireStaff("REPORTS"), async (req: AuthenticatedStaffRequest, res) => {
  const store = await db.readStore();
  const report = store.reports.find((r) => r.id === req.params.reportId);
  if (!report || report.status !== "OPEN") {
    res.status(403).json({ error: "Private member chats can only be accessed while an OPEN safety report exists." });
    return;
  }
  const matchIds = store.matches
    .filter((m) => m.participantUids.includes(report.reportedProfileId))
    .map((m) => m.id);
  const messages = store.chatMessages.filter((m) => matchIds.includes(m.matchId));
  await recordAccessLogDirect({
    staff: req.staff!,
    action: "REPORTED_PRIVATE_CHAT_VIEWED",
    resource: "chat_messages",
    targetId: report.id,
    req,
    details: `Reviewed chat under open report for ${report.reportedProfileId}`,
  });
  res.json({ report, messages });
});

// --- Assisted Members ---
adminRouter.get("/assisted", requireStaff("ASSISTED"), async (req, res) => {
  const store = await db.readStore();
  const subtab = String(req.query.subtab || "all");
  const tq = parseTableQuery(req.query as Record<string, unknown>, "createdAt");

  if (subtab === "logs") {
    const rows = store.assistedLogs.map((l) => {
      const m = store.profiles.find((p) => p.id === l.memberId);
      return { ...l, memberName: m?.fullName || l.memberId, memberCode: m?.memberCode || l.memberId };
    });
    res.json(paginateAndSort(rows, tq, (r) => `${r.memberName} ${r.action} ${r.eName} ${r.notes}`, (r) => r.createdAt));
    return;
  }

  const rows = store.assistedPlans
    .map((a) => {
      const m = store.profiles.find((p) => p.id === a.memberId);
      return { ...a, memberName: m?.fullName || a.memberId, memberCode: m?.memberCode || a.memberId, city: m?.city || "" };
    })
    .filter((a) => {
      if (subtab === "expired") return a.status === "EXPIRED" || a.expiresAt < Date.now();
      if (subtab === "empty_prescheduled") return a.preScheduledProfileIds.length === 0;
      return true;
    });

  res.json(paginateAndSort(rows, tq, (r) => `${r.memberName} ${r.planName} ${r.eName}`, (r) => r.createdAt));
});

adminRouter.post("/assisted/:id/renew", requireStaff("ASSISTED"), async (req: AuthenticatedStaffRequest, res) => {
  const staff = req.staff!;
  await db.mutate((store) => {
    const plan = store.assistedPlans.find((a) => a.id === req.params.id);
    if (!plan) return;
    plan.status = "ACTIVE";
    plan.expiresAt = Date.now() + 90 * 86400_000;
    plan.eName = staff.employeeName;
    plan.updatedAt = Date.now();
    store.assistedLogs.unshift({
      id: `asl_${crypto.randomUUID().replace(/-/g, "").slice(0, 10)}`,
      assistedPlanId: plan.id,
      memberId: plan.memberId,
      staffId: staff.id,
      eName: staff.employeeName,
      action: "PLAN_RENEWED",
      notes: "Renewed Assisted plan for 90 days.",
      createdAt: Date.now(),
    });
  });
  res.json({ ok: true });
});

adminRouter.post("/assisted/:id/schedule", requireStaff("ASSISTED"), async (req: AuthenticatedStaffRequest, res) => {
  const targetId = String(req.body?.targetProfileId || "").trim();
  const staff = req.staff!;
  await db.mutate((store) => {
    const plan = store.assistedPlans.find((a) => a.id === req.params.id);
    if (!plan || !targetId) return;
    if (!plan.preScheduledProfileIds.includes(targetId)) {
      plan.preScheduledProfileIds.push(targetId);
    }
    plan.updatedAt = Date.now();
    store.assistedLogs.unshift({
      id: `asl_${crypto.randomUUID().replace(/-/g, "").slice(0, 10)}`,
      assistedPlanId: plan.id,
      memberId: plan.memberId,
      staffId: staff.id,
      eName: staff.employeeName,
      action: "PROFILE_SCHEDULED",
      notes: `Scheduled profile ${targetId}`,
      createdAt: Date.now(),
    });
  });
  res.json({ ok: true });
});

// --- Send Profile On Wati ---
adminRouter.get("/wati/data", requireStaff("WATI"), async (req: AuthenticatedStaffRequest, res) => {
  const store = await db.readStore();
  const staff = req.staff!;
  const tq = parseTableQuery(req.query as Record<string, unknown>, "createdAt");
  const shares = store.profileShares.map((s) => {
    const m = store.profiles.find((p) => p.id === s.memberId);
    const sp = store.profiles.find((p) => p.id === s.sharedProfileId);
    return {
      ...s,
      recipientName: m?.fullName || s.memberId,
      sharedName: sp?.displayName || s.sharedProfileId,
      recipient: staff.isDemo || staff.role === "VIEWER" ? maskPhone(s.recipient, true) : maskPhone(s.recipient, false),
    };
  });
  res.json({
    ...paginateAndSort(shares, tq, (r) => `${r.recipientName} ${r.sharedName} ${r.eName}`, (r) => r.createdAt),
    templates: store.watiTemplates,
    watiApiEnabled: Boolean(process.env.WATI_API_URL && process.env.WATI_API_TOKEN),
  });
});

adminRouter.post("/wati/send", requireStaff("WATI"), async (req: AuthenticatedStaffRequest, res) => {
  const schema = z.object({
    memberId: z.string().min(1),
    sharedProfileId: z.string().min(1),
    recipientType: z.enum(["Member", "Guardian"]),
    templateName: z.string().min(1),
    templateBody: z.string().min(5),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Complete recipient, profile, and template selection." });
    return;
  }
  const staff = req.staff!;
  const store = await db.readStore();
  const recipientMember = store.profiles.find((p) => p.id === parsed.data.memberId);
  const sharedProfile = store.profiles.find((p) => p.id === parsed.data.sharedProfileId);
  if (!recipientMember || !sharedProfile) {
    res.status(404).json({ error: "Member or shared profile not found." });
    return;
  }

  const recipientContact = store.privateContacts.find((c) => c.userId === recipientMember.ownerId);
  const recipientPhone =
    parsed.data.recipientType === "Guardian"
      ? recipientContact?.waliPhone || recipientMember.contactPhone
      : recipientMember.contactPhone;

  const built = buildHalalProfileShareText({
    profile: sharedProfile,
    recipientName: recipientMember.fullName,
    templateBody: parsed.data.templateBody,
    includeContactIfConsented: true,
  });

  const dispatch = await dispatchWhatsAppProfileShare({
    recipientPhone,
    message: built.preview,
  });

  await db.mutate((s) => {
    s.profileShares.unshift({
      id: `ps_${crypto.randomUUID().replace(/-/g, "").slice(0, 10)}`,
      memberId: recipientMember.id,
      sharedProfileId: sharedProfile.id,
      recipient: recipientPhone,
      recipientType: parsed.data.recipientType,
      channel: dispatch.channel,
      sentBy: staff.id,
      eName: staff.employeeName,
      templateName: parsed.data.templateName,
      messagePreview: dispatch.preview,
      status: dispatch.status,
      createdAt: Date.now(),
    });
    appendAccessLog(s, {
      staff,
      action: "WATI_PROFILE_SHARED",
      resource: "profile_shares",
      targetId: `${recipientMember.id}->${sharedProfile.id}`,
      req,
      details: `via ${dispatch.channel} (${parsed.data.recipientType})`,
    });
  });

  res.json(dispatch);
});

adminRouter.post("/wati/templates", requireStaff("WATI"), async (req, res) => {
  const name = String(req.body?.name || "").trim();
  const body = String(req.body?.body || "").trim();
  if (!name || !body) {
    res.status(400).json({ error: "Template name and body are required." });
    return;
  }
  await db.mutate((store) => {
    store.watiTemplates.unshift({ id: `tpl_${crypto.randomUUID().slice(0, 8)}`, name, body });
  });
  res.json({ ok: true });
});

// --- Users Interest (Read-only) ---
adminRouter.get("/interests", requireStaff("DASHBOARD"), async (req, res) => {
  const store = await db.readStore();
  const status = String(req.query.status || "ALL");
  const tq = parseTableQuery(req.query as Record<string, unknown>, "createdAt");
  const rows = store.proposals
    .filter((p) => (status === "ALL" ? true : p.status === status))
    .map((p) => ({
      id: p.id,
      senderId: p.fromUid,
      senderName: p.fromName,
      receiverId: p.toUid,
      receiverName: p.toName,
      status: p.status,
      noteSnippet: p.note.slice(0, 90),
      createdAt: p.createdAt,
    }));
  res.json(
    paginateAndSort(
      rows,
      tq,
      (r) => `${r.senderName} ${r.receiverName} ${r.status}`,
      (r, k) => (k === "status" ? r.status : r.createdAt),
    ),
  );
});

// --- Calls, Web Dialer, Inbound Calls, Call Quality & Inbound Duration ---
adminRouter.get("/calls", requireStaff("CALLS"), async (req, res) => {
  const store = await db.readStore();
  const direction = String(req.query.direction || "ALL");
  const tq = parseTableQuery(req.query as Record<string, unknown>, "createdAt");

  const rows = store.callLogs
    .filter((c) => (direction === "ALL" ? true : c.direction === direction))
    .map((c) => {
      const m = store.profiles.find((p) => p.id === c.memberId);
      return { ...c, memberName: m?.fullName || c.memberId, memberCode: m?.memberCode || c.memberId };
    });

  // Aggregate per-staff QA & inbound duration summary
  const staffSummaryMap = new Map<string, { eName: string; calls: number; totalSec: number; scored: number; scoreSum: number }>();
  for (const c of store.callLogs) {
    const key = c.eName || "Staff";
    const cur = staffSummaryMap.get(key) || { eName: key, calls: 0, totalSec: 0, scored: 0, scoreSum: 0 };
    cur.calls += 1;
    cur.totalSec += c.durationSec;
    if (typeof c.qualityScore === "number") {
      cur.scored += 1;
      cur.scoreSum += c.qualityScore;
    }
    staffSummaryMap.set(key, cur);
  }
  const staffSummary = Array.from(staffSummaryMap.values()).map((s) => ({
    eName: s.eName,
    calls: s.calls,
    totalSec: s.totalSec,
    avgQuality: s.scored > 0 ? Number((s.scoreSum / s.scored).toFixed(1)) : 0,
  }));

  res.json({
    ...paginateAndSort(
      rows,
      tq,
      (r) => `${r.memberName} ${r.memberCode} ${r.eName} ${r.outcome} ${r.direction}`,
      (r, k) => (k === "durationSec" ? r.durationSec : k === "qualityScore" ? r.qualityScore || 0 : r.createdAt),
    ),
    staffSummary,
  });
});

adminRouter.post("/calls", requireStaff("CALLS"), async (req: AuthenticatedStaffRequest, res) => {
  const schema = z.object({
    memberId: z.string().min(1),
    direction: z.enum(["INBOUND", "OUTBOUND"]),
    channel: z.enum(["tel", "whatsapp", "provider"]).default("tel"),
    durationSec: z.number().min(0).max(36000),
    outcome: z.string().trim().min(2).max(120),
    notes: z.string().trim().max(500).default(""),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid call log fields." });
    return;
  }
  const staff = req.staff!;
  await db.mutate((store) => {
    store.callLogs.unshift({
      id: `call_${crypto.randomUUID().replace(/-/g, "").slice(0, 10)}`,
      memberId: parsed.data.memberId,
      staffId: staff.id,
      eName: staff.employeeName,
      direction: parsed.data.direction,
      channel: parsed.data.channel,
      durationSec: parsed.data.durationSec,
      outcome: parsed.data.outcome,
      qualityScore: null,
      notes: parsed.data.notes,
      reviewedByStaffId: null,
      createdAt: Date.now(),
    });
    appendAccessLog(store, {
      staff,
      action: "CALL_LOGGED",
      resource: "call_logs",
      targetId: parsed.data.memberId,
      req,
      details: `${parsed.data.direction} (${parsed.data.durationSec}s)`,
    });
  });
  res.json({ ok: true });
});

adminRouter.patch("/calls/:id/quality", requireStaff("CALLS"), async (req: AuthenticatedStaffRequest, res) => {
  const schema = z.object({
    qualityScore: z.number().int().min(1).max(5),
    notes: z.string().trim().max(500).default(""),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Quality score must be 1 to 5." });
    return;
  }
  const staff = req.staff!;
  await db.mutate((store) => {
    const c = store.callLogs.find((x) => x.id === req.params.id);
    if (!c) return;
    c.qualityScore = parsed.data.qualityScore;
    if (parsed.data.notes) c.notes = parsed.data.notes;
    c.reviewedByStaffId = staff.id;
    appendAccessLog(store, {
      staff,
      action: "CALL_QUALITY_REVIEWED",
      resource: "call_logs",
      targetId: c.id,
      req,
      details: `score=${parsed.data.qualityScore}/5`,
    });
  });
  res.json({ ok: true });
});

// --- Moderation Reports ---
adminRouter.get("/reports", requireStaff("REPORTS"), async (req, res) => {
  const store = await db.readStore();
  const status = String(req.query.status || "ALL");
  const tq = parseTableQuery(req.query as Record<string, unknown>, "createdAt");
  const rows = store.reports.filter((r) => (status === "ALL" ? true : r.status === status));
  res.json(paginateAndSort(rows, tq, (r) => `${r.reportedMemberName} ${r.reporterName} ${r.reason}`, (r) => r.createdAt));
});

adminRouter.post("/reports/:id/action", requireStaff("REPORTS"), async (req: AuthenticatedStaffRequest, res) => {
  const action = String(req.body?.action || "");
  const resolution = String(req.body?.resolution || "");
  const staff = req.staff!;
  await db.mutate((store) => {
    const r = store.reports.find((x) => x.id === req.params.id);
    if (!r) return;
    r.assignedStaffId = staff.id;
    r.eName = staff.employeeName;
    r.resolution = resolution || action;
    r.status = action === "dismiss" ? "DISMISSED" : "REVIEWED";
    r.updatedAt = Date.now();

    const target = store.profiles.find((p) => p.id === r.reportedProfileId);
    if (target) {
      if (action === "block") target.blockedContact = true;
      if (action === "delete") {
        target.deletedAt = Date.now();
        target.active = false;
      }
      if (action === "warn") {
        store.supportMessages.unshift({
          id: `smsg_${crypto.randomUUID().replace(/-/g, "").slice(0, 10)}`,
          memberId: target.id,
          staffId: staff.id,
          eName: staff.employeeName,
          body: `Moderation Notice: ${resolution || "Please follow Qabiltoo Islamic etiquette & modesty guidelines."}`,
          direction: "OUTBOUND",
          starred: false,
          isHelpMsg: false,
          readAt: Date.now(),
          createdAt: Date.now(),
        });
      }
    }
    appendAccessLog(store, {
      staff,
      action: `REPORT_${action.toUpperCase()}`,
      resource: "reports",
      targetId: r.id,
      req,
    });
  });
  res.json({ ok: true });
});

// --- Immutable Access Logs ---
adminRouter.get("/access-logs", requireStaff("ACCESS_LOGS"), async (req, res) => {
  const store = await db.readStore();
  const actionFilter = String(req.query.action || "ALL");
  const roleFilter = String(req.query.role || "ALL");
  const tq = parseTableQuery(req.query as Record<string, unknown>, "createdAt");

  const rows = store.accessLogs.filter((l) => {
    if (actionFilter !== "ALL" && !l.action.includes(actionFilter)) return false;
    if (roleFilter !== "ALL" && l.role !== roleFilter) return false;
    return true;
  });
  res.json(
    paginateAndSort(
      rows,
      tq,
      (r) => `${r.staffName} ${r.role} ${r.action} ${r.resource} ${r.targetId} ${r.details}`,
      (r) => r.createdAt,
    ),
  );
});

adminRouter.get("/access-logs/export", requireStaff("ACCESS_LOGS"), async (_req, res) => {
  const store = await db.readStore();
  const csv = toCsv(
    ["Time", "Staff", "Role", "Action", "Resource", "Target", "IP", "Details"],
    store.accessLogs.map((l) => [
      new Date(l.createdAt).toISOString(),
      l.staffName,
      l.role,
      l.action,
      l.resource,
      l.targetId,
      l.ip,
      l.details,
    ]),
  );
  res.type("text/csv").send(csv);
});
