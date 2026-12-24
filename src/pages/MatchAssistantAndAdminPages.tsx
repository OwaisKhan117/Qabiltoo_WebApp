import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  Filter,
  Loader2,
  RotateCcw,
  Send,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import {
  GenderRoleBadge,
  PrivacyAvatarCard,
  TrustScorePill,
  VerificationBadgeChip,
} from "../components/QabiltooComponents";
import { useDocumentMeta, useQabiltoo } from "../context/QabiltooContext";
import { formatInr } from "../data/qabiltooData";
import type { UnlimitedLeadStage } from "../types/qabiltoo";

const AI_QUICK_SUGGESTIONS = [
  "Sunni practising bride in Mumbai or Pune, age 23 to 27",
  "Deobandi software engineer groom in Bangalore or Hyderabad",
  "Gold Verified doctor willing to relocate",
  "Urdu speaking never married family-oriented profile",
];

export function MatchAssistantPage() {
  useDocumentMeta({
    title: "Qabiltoo AI Rishta Matchmaker",
    description: "Describe your preferences in simple words and get compatible, opposite-gender Qabiltoo match suggestions.",
    noindex: true,
  });

  const navigate = useNavigate();
  const {
    profiles,
    sampleProfiles,
    aiMessages,
    aiDraft,
    setAiDraft,
    aiLoading,
    sendAiKeywords,
    resetAiConversation,
    applyAiFiltersToDiscover,
    isPhotoUnlocked,
  } = useQabiltoo();

  const allProfiles = profiles.length > 0 ? profiles : sampleProfiles;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-5 space-y-5">
      <div className="flex items-center justify-between gap-2">
        <button type="button" onClick={() => navigate(-1)} className="inline-flex items-center gap-1.5 text-sm font-semibold min-h-[44px]">
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-[var(--q-secondary)]" />
          <h1 className="font-serif-display text-xl sm:text-2xl font-bold">Qabiltoo AI Rishta Matchmaker</h1>
        </div>
        <button
          type="button"
          onClick={resetAiConversation}
          aria-label="Reset conversation"
          className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--q-primary)] min-h-[40px]"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>
      </div>

      {/* Intro card when empty */}
      {aiMessages.length === 0 && (
        <div className="rounded-3xl bg-[#073B31] text-white p-6 space-y-4 border border-[#D4AF37]/40">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#F5C518]">Bismillah · Intelligent Matchmaking</p>
          <h2 className="font-serif-display text-2xl font-bold">Describe your ideal companion & family values</h2>
          <p className="text-xs text-[#E5EAE8] leading-relaxed">
            Type keywords like city, maslak, age, profession, or verification tier. Our server-side Gemini matchmaker searches verified opposite-gender Qabiltoo profiles.
          </p>
          <div className="flex flex-wrap gap-2">
            {AI_QUICK_SUGGESTIONS.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => sendAiKeywords(chip)}
                className="text-left text-xs px-3.5 py-2 rounded-xl bg-white/10 border border-[#D4AF37]/50 hover:bg-white/20"
              >
                {chip}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Messages */}
      <div className="space-y-4">
        {aiMessages.map((msg) => (
          <div key={msg.id} className={`flex flex-col ${msg.fromUser ? "items-end" : "items-start"} space-y-3`}>
            <div
              className={`max-w-2xl rounded-2xl px-4 py-3 text-sm ${
                msg.fromUser
                  ? "bg-[var(--q-primary)] text-white"
                  : msg.error
                    ? "bg-[var(--q-error-container)] text-[var(--q-on-error-container)]"
                    : "bg-[var(--q-surface)] border border-[var(--q-outline)]"
              }`}
            >
              <p className="leading-relaxed">{msg.text}</p>
              {msg.error && (
                <button
                  type="button"
                  onClick={() => sendAiKeywords(aiMessages.find((m) => m.fromUser)?.text || AI_QUICK_SUGGESTIONS[0])}
                  className="mt-2 px-3 py-1.5 rounded-lg border border-current text-xs font-semibold"
                >
                  Retry
                </button>
              )}
            </div>

            {msg.response?.recommendations && msg.response.recommendations.length > 0 && (
              <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-3">
                {msg.response.recommendations.map((rec) => {
                  const prof = allProfiles.find((p) => p.id === rec.profileId);
                  if (!prof) return null;
                  return (
                    <div
                      key={rec.profileId}
                      className="rounded-2xl border border-[var(--q-gold)]/50 bg-[var(--q-surface)] p-4 flex gap-3 items-start"
                    >
                      <PrivacyAvatarCard
                        profile={prof}
                        unlocked={isPhotoUnlocked(prof.id)}
                        className="w-20 h-24 shrink-0"
                      />
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-serif-display font-bold text-sm truncate">
                            {prof.displayName}, {prof.age}
                          </span>
                          <span className="text-xs font-bold text-[var(--q-primary)] tabular-nums">
                            {rec.compatibilityScore}% Match
                          </span>
                        </div>
                        <span className="inline-block px-2 py-0.5 rounded-full bg-[var(--q-secondary-container)] text-[var(--q-on-secondary-container)] text-[10px] font-semibold">
                          {rec.highlightTag}
                        </span>
                        <p className="text-xs text-[var(--q-on-surface-variant)] line-clamp-2">{rec.matchReason}</p>
                        <button
                          type="button"
                          onClick={() => navigate(`/profiles/${prof.id}`)}
                          className="text-xs font-semibold text-[var(--q-primary)] hover:underline pt-1"
                        >
                          View Profile →
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {msg.response?.extractedFilters && (
              <button
                type="button"
                onClick={() => {
                  applyAiFiltersToDiscover(msg.response!.extractedFilters!);
                  navigate("/discover");
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--q-secondary-container)] text-[var(--q-on-secondary-container)] text-xs font-semibold min-h-[40px]"
              >
                <Filter className="w-3.5 h-3.5" />
                <span>Apply Filters to Discover →</span>
              </button>
            )}

            {msg.response?.suggestedKeywords && msg.response.suggestedKeywords.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {msg.response.suggestedKeywords.map((kw) => (
                  <button
                    key={kw}
                    type="button"
                    onClick={() => sendAiKeywords(kw)}
                    className="px-3 py-1.5 rounded-full border border-[var(--q-outline)] bg-[var(--q-surface)] text-xs font-medium hover:border-[var(--q-primary)]"
                  >
                    + {kw}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}

        {aiLoading && (
          <div className="inline-flex items-center gap-2 rounded-2xl bg-[var(--q-surface)] border border-[var(--q-outline)] px-4 py-3 text-xs font-semibold">
            <Loader2 className="w-4 h-4 animate-spin text-[var(--q-primary)]" />
            <span>Searching compatible verified Qabiltoo families...</span>
          </div>
        )}
      </div>

      {/* Input Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendAiKeywords(aiDraft);
        }}
        className="sticky bottom-20 lg:bottom-4 rounded-2xl border border-[var(--q-outline)] bg-[var(--q-surface)] p-2 flex gap-2 shadow-lg"
      >
        <input
          type="text"
          value={aiDraft}
          onChange={(e) => setAiDraft(e.target.value)}
          placeholder="e.g., Practising bride in Hyderabad, age 23-27, medical field..."
          className="flex-1 bg-transparent px-3 py-2 text-sm focus:outline-none min-h-[44px]"
        />
        <button
          type="submit"
          disabled={aiLoading || !aiDraft.trim()}
          className="px-4 py-2 rounded-xl bg-[var(--q-primary)] text-white text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-50 min-h-[44px]"
        >
          <Send className="w-4 h-4" />
          <span>Match</span>
        </button>
      </form>
    </div>
  );
}

type AdminTab = "OVERVIEW" | "CRM" | "LEADS" | "MEMBERS" | "VERIFICATIONS" | "MODERATION" | "CONTENT";

export function AdminOperationsPage({ demoMode = false }: { demoMode?: boolean }) {
  useDocumentMeta({
    title: demoMode ? "Demo Admin Operations — Qabiltoo" : "Admin Operations Console — Qabiltoo",
    description: "Qabiltoo Admin CRM, Unlimited Membership Leads, Member Directory, ID Verifications, Moderation, and Stories.",
    noindex: true,
  });

  const navigate = useNavigate();
  const {
    user,
    profiles,
    sampleProfiles,
    verificationQueue,
    moderationReports,
    unlimitedLeads,
    crmRecords,
    stories,
    reviewVerification,
    fetchPrivateIdDoc,
    resolveReport,
    publishSuccessStory,
    updateLeadFollowUp,
    manageMemberAccount,
    showStatusMessage,
  } = useQabiltoo();

  const hasAccess = demoMode || Boolean(user?.isAdmin);
  const [activeTab, setActiveTab] = useState<AdminTab>("OVERVIEW");
  const [leadStage, setLeadStage] = useState<UnlimitedLeadStage>("VISITOR");
  const [memberSearch, setMemberSearch] = useState("");
  const [viewingDoc, setViewingDoc] = useState<{ fileName: string; mimeType: string; encodedDataUri: string } | null>(null);

  // Story Publisher Form
  const [coupleNames, setCoupleNames] = useState("");
  const [storyTitle, setStoryTitle] = useState("");
  const [storyQuote, setStoryQuote] = useState("");
  const [storyBody, setStoryBody] = useState("");
  const [storyCity, setStoryCity] = useState("Mumbai");
  const [storyCountry, setStoryCountry] = useState("India");

  // Demo-local interactive fallback state when previewing /admin/demo without admin token
  const [demoLeadNotes, setDemoLeadNotes] = useState<Record<string, string>>({});

  const directory = useMemo(() => {
    const base = profiles.length > 0 ? profiles : sampleProfiles;
    const q = memberSearch.trim().toLowerCase();
    if (!q) return base;
    return base.filter((m) =>
      [m.fullName, m.displayName, m.city, m.country, m.tier, m.membershipTier].join(" ").toLowerCase().includes(q),
    );
  }, [profiles, sampleProfiles, memberSearch]);

  if (!hasAccess) {
    return (
      <div className="max-w-xl mx-auto px-4 py-12 text-center space-y-4">
        <ShieldAlert className="w-10 h-10 mx-auto text-[var(--q-error)]" />
        <h1 className="font-serif-display text-2xl font-bold">Admin Access Only</h1>
        <p className="text-sm text-[var(--q-on-surface-variant)]">
          The Qabiltoo Operations Console, Member CRM, and Unlimited Membership Tracking are strictly restricted to verified administrators.
        </p>
        <div className="flex justify-center gap-3">
          <button
            type="button"
            onClick={() => navigate("/app")}
            className="px-5 py-2.5 rounded-xl bg-[var(--q-primary)] text-white text-sm font-semibold min-h-[44px]"
          >
            Return to App
          </button>
          <button
            type="button"
            onClick={() => navigate("/admin/demo")}
            className="px-5 py-2.5 rounded-xl border border-[var(--q-outline)] text-sm font-semibold min-h-[44px]"
          >
            Open Demo Preview
          </button>
        </div>
      </div>
    );
  }

  const tabs: { id: AdminTab; label: string }[] = [
    { id: "OVERVIEW", label: "Overview" },
    { id: "CRM", label: "CRM" },
    { id: "LEADS", label: "Unlimited Leads" },
    { id: "MEMBERS", label: "Members" },
    { id: "VERIFICATIONS", label: "Verifications" },
    { id: "MODERATION", label: "Moderation" },
    { id: "CONTENT", label: "Content" },
  ];

  const pendingVerifications = verificationQueue.filter((v) => v.decision === "PENDING").length;
  const openReports = moderationReports.filter((r) => r.status === "OPEN").length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 space-y-5">
      <div className="rounded-3xl bg-[#073B31] text-white p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#F5C518]">
            {demoMode ? "Interactive Demo Admin Preview" : "Verified Admin Operations Console"}
          </p>
          <h1 className="font-serif-display text-2xl sm:text-3xl font-bold">Qabiltoo Command Desk</h1>
        </div>
        <button
          type="button"
          onClick={() => navigate(user ? "/app" : "/")}
          className="px-4 py-2 rounded-xl border border-white/40 text-xs font-semibold min-h-[40px]"
        >
          {user ? "Exit to Member App" : "Back to Landing"}
        </button>
      </div>

      {/* 7 Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveTab(t.id)}
            className={`px-4 py-2 rounded-full text-xs font-semibold border whitespace-nowrap min-h-[40px] ${
              activeTab === t.id
                ? "bg-[var(--q-primary)] text-white border-[var(--q-primary)]"
                : "bg-[var(--q-surface)] border-[var(--q-outline)]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {activeTab === "OVERVIEW" && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl border border-[var(--q-outline)] bg-[var(--q-surface)] p-4">
              <p className="text-xs text-[var(--q-on-surface-variant)]">Total Members</p>
              <p className="font-serif-display text-3xl font-bold tabular-nums">{directory.length}</p>
            </div>
            <div className="rounded-2xl border border-[var(--q-outline)] bg-[var(--q-surface)] p-4">
              <p className="text-xs text-[var(--q-on-surface-variant)]">Pending ID Reviews</p>
              <p className="font-serif-display text-3xl font-bold tabular-nums text-[var(--q-secondary)]">{pendingVerifications}</p>
            </div>
            <div className="rounded-2xl border border-[var(--q-outline)] bg-[var(--q-surface)] p-4">
              <p className="text-xs text-[var(--q-on-surface-variant)]">Open Safety Reports</p>
              <p className="font-serif-display text-3xl font-bold tabular-nums text-[var(--q-error)]">{openReports}</p>
            </div>
            <div className="rounded-2xl border border-[var(--q-outline)] bg-[var(--q-surface)] p-4">
              <p className="text-xs text-[var(--q-on-surface-variant)]">Unlimited Funnel Leads</p>
              <p className="font-serif-display text-3xl font-bold tabular-nums text-[var(--q-primary)]">{unlimitedLeads.length}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button type="button" onClick={() => setActiveTab("VERIFICATIONS")} className="rounded-2xl border border-[var(--q-outline)] bg-[var(--q-surface)] p-5 text-left hover:border-[var(--q-primary)]">
              <ShieldCheck className="w-6 h-6 text-[var(--q-primary)] mb-2" />
              <p className="font-bold text-sm">Review ID Queue</p>
              <p className="text-xs text-[var(--q-on-surface-variant)]">Audited government ID & Wali approvals</p>
            </button>
            <button type="button" onClick={() => setActiveTab("LEADS")} className="rounded-2xl border border-[var(--q-outline)] bg-[var(--q-surface)] p-5 text-left hover:border-[var(--q-primary)]">
              <Users className="w-6 h-6 text-[var(--q-secondary)] mb-2" />
              <p className="font-bold text-sm">Unlimited Leads & Follow-ups</p>
              <p className="text-xs text-[var(--q-on-surface-variant)]">Visitors, interested plans & converted members</p>
            </button>
            <button type="button" onClick={() => setActiveTab("CONTENT")} className="rounded-2xl border border-[var(--q-outline)] bg-[var(--q-surface)] p-5 text-left hover:border-[var(--q-primary)]">
              <Sparkles className="w-6 h-6 text-[var(--q-primary)] mb-2" />
              <p className="font-bold text-sm">Publish Nikah Stories</p>
              <p className="text-xs text-[var(--q-on-surface-variant)]">{stories.length} published Blessed Unions</p>
            </button>
          </div>
        </div>
      )}

      {activeTab === "CRM" && (
        <div className="space-y-3">
          {crmRecords.map((rec) => {
            const prof = directory.find((p) => p.id === rec.profileId);
            return (
              <div key={rec.profileId} className="rounded-2xl border border-[var(--q-outline)] bg-[var(--q-surface)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="font-bold text-sm">
                    {rec.crmCode} · {prof?.displayName || rec.profileId}
                  </p>
                  <p className="text-xs text-[var(--q-on-surface-variant)]">
                    Stage: {rec.stage} · Status: {rec.accountStatus} · Counselor: {rec.assignedCounselor}
                  </p>
                  <p className="text-xs mt-1">{rec.notes}</p>
                </div>
                <span className="text-[11px] font-semibold text-[var(--q-primary)]">Next: {rec.nextFollowUpDate}</span>
              </div>
            );
          })}
        </div>
      )}

      {activeTab === "LEADS" && (
        <div className="space-y-4">
          <div className="flex gap-2">
            {(["VISITOR", "INTERESTED", "PURCHASED"] as UnlimitedLeadStage[]).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setLeadStage(st)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold border min-h-[40px] ${
                  leadStage === st ? "bg-[var(--q-primary)] text-white" : "border-[var(--q-outline)]"
                }`}
              >
                {st}
              </button>
            ))}
          </div>
          {unlimitedLeads
            .filter((l) => l.stage === leadStage)
            .map((lead) => (
              <div key={lead.id} className="rounded-2xl border border-[var(--q-outline)] bg-[var(--q-surface)] p-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-bold text-sm">{lead.memberName}</p>
                    <p className="text-xs text-[var(--q-on-surface-variant)]">
                      {lead.email} · {lead.mobileNumber} · {lead.planName || "No plan selected"} ({formatInr(lead.planPriceInr)})
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-[var(--q-primary-container)] text-[11px] font-semibold">
                    {lead.followUpStatus}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  <input
                    type="text"
                    value={demoLeadNotes[lead.id] ?? lead.followUpNotes}
                    onChange={(e) => setDemoLeadNotes((m) => ({ ...m, [lead.id]: e.target.value }))}
                    placeholder="Counselor follow-up notes..."
                    className="flex-1 min-w-[200px] rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] px-3 py-2 text-xs min-h-[40px]"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      demoMode
                        ? showStatusMessage("Demo preview: Follow-up note saved locally.")
                        : updateLeadFollowUp(lead.id, "CALLED", demoLeadNotes[lead.id] ?? lead.followUpNotes)
                    }
                    className="px-4 py-2 rounded-xl bg-[var(--q-primary)] text-white text-xs font-semibold min-h-[40px]"
                  >
                    Save Follow-Up
                  </button>
                </div>
              </div>
            ))}
        </div>
      )}

      {activeTab === "MEMBERS" && (
        <div className="space-y-4">
          <input
            type="search"
            value={memberSearch}
            onChange={(e) => setMemberSearch(e.target.value)}
            placeholder="Filter members by name, city, tier..."
            className="w-full max-w-md rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] px-4 py-2.5 text-sm min-h-[44px]"
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {directory.map((m) => (
              <div key={m.id} className="rounded-2xl border border-[var(--q-outline)] bg-[var(--q-surface)] p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="font-serif-display font-bold text-base">{m.fullName}</p>
                    <p className="text-xs text-[var(--q-on-surface-variant)]">
                      {m.city}, {m.country} · {m.membershipTier} · {m.active ? "Active" : "Suspended"}
                    </p>
                  </div>
                  <VerificationBadgeChip tier={m.tier} />
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      demoMode
                        ? showStatusMessage(`Demo preview: Upgraded ${m.displayName} to GOLD Elite.`)
                        : manageMemberAccount(m.id, { tier: "GOLD", membershipTier: m.membershipTier, active: m.active })
                    }
                    className="px-3 py-1.5 rounded-lg border border-[var(--q-gold)] text-xs font-semibold"
                  >
                    Set Gold Elite
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      demoMode
                        ? showStatusMessage(`Demo preview: Toggled active status for ${m.displayName}.`)
                        : manageMemberAccount(m.id, { tier: m.tier, membershipTier: m.membershipTier, active: !m.active })
                    }
                    className="px-3 py-1.5 rounded-lg border border-[var(--q-outline)] text-xs font-semibold"
                  >
                    {m.active ? "Suspend" : "Activate"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "VERIFICATIONS" && (
        <div className="space-y-3">
          {verificationQueue.map((item) => (
            <div key={item.id} className="rounded-2xl border border-[var(--q-outline)] bg-[var(--q-surface)] p-4 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-bold text-sm">
                    {item.memberName} ({item.city})
                  </p>
                  <p className="text-xs text-[var(--q-on-surface-variant)]">
                    Documents: {item.documentType} {item.lastFourDigits ? `· •••• ${item.lastFourDigits}` : ""} · Status: {item.decision}
                  </p>
                </div>
                <VerificationBadgeChip tier={item.targetTier} />
              </div>
              <div className="flex flex-wrap gap-2">
                {item.hasFrontFile && (
                  <button
                    type="button"
                    onClick={async () => {
                      if (demoMode) {
                        showStatusMessage("Demo preview: Private ID vault viewing requires live admin session.");
                        return;
                      }
                      const doc = await fetchPrivateIdDoc(item.frontDocId);
                      setViewingDoc(doc);
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[var(--q-outline)] text-xs font-semibold"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>View Front ID (Audited)</span>
                  </button>
                )}
                {item.decision === "PENDING" && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        demoMode
                          ? showStatusMessage("Demo preview: ID Approved.")
                          : reviewVerification(item.id, "APPROVED")
                      }
                      className="px-3.5 py-1.5 rounded-lg bg-[var(--q-primary)] text-white text-xs font-semibold"
                    >
                      Approve Tier
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        demoMode
                          ? showStatusMessage("Demo preview: ID Rejected.")
                          : reviewVerification(item.id, "REJECTED")
                      }
                      className="px-3.5 py-1.5 rounded-lg bg-[var(--q-error)] text-white text-xs font-semibold"
                    >
                      Reject
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === "MODERATION" && (
        <div className="space-y-3">
          {moderationReports.map((rep) => (
            <div key={rep.id} className="rounded-2xl border border-[var(--q-outline)] bg-[var(--q-surface)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="font-bold text-sm">
                  {rep.reportedMemberName} — {rep.reason}
                </p>
                <p className="text-xs text-[var(--q-on-surface-variant)]">
                  Reported by {rep.reporterName} · {rep.details} · Status: {rep.status}
                </p>
              </div>
              {rep.status === "OPEN" && (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => (demoMode ? showStatusMessage("Marked reviewed.") : resolveReport(rep.id, "REVIEWED"))}
                    className="px-3.5 py-1.5 rounded-lg bg-[var(--q-primary)] text-white text-xs font-semibold"
                  >
                    Mark Reviewed
                  </button>
                  <button
                    type="button"
                    onClick={() => (demoMode ? showStatusMessage("Dismissed.") : resolveReport(rep.id, "DISMISSED"))}
                    className="px-3.5 py-1.5 rounded-lg border border-[var(--q-outline)] text-xs font-semibold"
                  >
                    Dismiss
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {activeTab === "CONTENT" && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (demoMode) {
              showStatusMessage("Demo preview: Story ready to publish in live admin mode.");
              return;
            }
            await publishSuccessStory({
              coupleNames,
              title: storyTitle,
              quote: storyQuote,
              story: storyBody,
              city: storyCity,
              country: storyCountry,
              marriedAt: "2026",
              featured: true,
            });
            setCoupleNames("");
            setStoryTitle("");
            setStoryQuote("");
            setStoryBody("");
          }}
          className="rounded-3xl border border-[var(--q-outline)] bg-[var(--q-surface)] p-6 space-y-4 max-w-2xl"
        >
          <h2 className="font-serif-display text-xl font-bold">Publish Blessed Union Success Story</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input required value={coupleNames} onChange={(e) => setCoupleNames(e.target.value)} placeholder="Couple names (e.g. Hamza & Noor)" className="rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] px-3 py-2.5 text-sm min-h-[44px]" />
            <input required value={storyTitle} onChange={(e) => setStoryTitle(e.target.value)} placeholder="Headline title" className="rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] px-3 py-2.5 text-sm min-h-[44px]" />
            <input required value={storyCity} onChange={(e) => setStoryCity(e.target.value)} placeholder="City" className="rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] px-3 py-2.5 text-sm min-h-[44px]" />
            <input required value={storyCountry} onChange={(e) => setStoryCountry(e.target.value)} placeholder="Country" className="rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] px-3 py-2.5 text-sm min-h-[44px]" />
          </div>
          <input required value={storyQuote} onChange={(e) => setStoryQuote(e.target.value)} placeholder="Short inspiring quote" className="w-full rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] px-3 py-2.5 text-sm min-h-[44px]" />
          <textarea required rows={3} value={storyBody} onChange={(e) => setStoryBody(e.target.value)} placeholder="Couple's Nikah journey..." className="w-full rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] p-3 text-sm" />
          <button type="submit" className="px-6 py-2.5 rounded-xl bg-[var(--q-primary)] text-white text-sm font-semibold min-h-[44px]">
            Publish Story
          </button>
        </form>
      )}

      {viewingDoc && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-3xl bg-[var(--q-surface)] border border-[var(--q-outline)] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <p className="font-serif-display font-bold">{viewingDoc.fileName}</p>
              <button type="button" onClick={() => setViewingDoc(null)}><X className="w-5 h-5" /></button>
            </div>
            {viewingDoc.mimeType.startsWith("image/") ? (
              <img src={viewingDoc.encodedDataUri} alt={viewingDoc.fileName} className="w-full max-h-96 object-contain rounded-xl bg-black/10" />
            ) : (
              <p className="text-xs text-[var(--q-on-surface-variant)]">PDF Document validated and stored ({viewingDoc.fileName}).</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
