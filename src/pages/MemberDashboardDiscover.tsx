import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bookmark,
  Compass,
  Crown,
  Eye,
  Heart,
  MessageCircle,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  User,
  X,
} from "lucide-react";
import {
  CallForGuidanceCard,
  GenderRoleBadge,
  IslamicGeometricPattern,
  PhotoLightboxDialog,
  PrivacyAvatarCard,
  ProfileManagementBadge,
  QabiltooBrandWordmark,
  TrustScorePill,
  VerificationBadgeChip,
} from "../components/QabiltooComponents";
import { useDocumentMeta, useQabiltoo } from "../context/QabiltooContext";
import {
  MARITAL_STATUSES,
  MASLAK_OPTIONS,
  RELIGIOUS_LEVELS,
  SECTS,
  WORLD_COUNTRIES,
} from "../data/qabiltooData";
import type { AdvancedFilterState, DiscoverFilter, MemberProfile } from "../types/qabiltoo";

export function MemberHomeDashboardPage() {
  useDocumentMeta({
    title: "Member Home — Qabiltoo Matrimony",
    description: "Your Qabiltoo member dashboard: quick navigation, photo requests, viewers, and guidance.",
    noindex: true,
  });

  const navigate = useNavigate();
  const {
    user,
    myProfile,
    myPrivateContact,
    darkTheme,
    toggleTheme,
    pendingIncomingCount,
    pendingIncomingPhotoRequests,
    profileViewers,
    respondToPhotoRequest,
    mutualMatchIds,
    shortlistedIds,
  } = useQabiltoo();

  const firstName =
    myProfile?.fullName?.trim().split(" ")[0] ||
    myProfile?.displayName?.split(" ")[0] ||
    user?.email?.split("@")[0] ||
    "Member";
  const activePlanLabel = myPrivateContact?.selectedPlan || "Free Plan";
  const needsIdReminder = Boolean(myProfile && myProfile.idStatus !== "APPROVED");

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-5 space-y-5">
      {/* Header Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#04241D] via-[#0B5345] to-[#073B31] text-white p-5 sm:p-6">
        <IslamicGeometricPattern className="absolute inset-0 w-full h-full text-[#D4AF37]" />
        <div className="relative space-y-4">
          <div className="flex items-center justify-between gap-2">
            <QabiltooBrandWordmark />
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleTheme}
                className="px-3 py-1.5 rounded-full bg-white/10 border border-white/25 text-xs font-semibold min-h-[36px]"
              >
                {darkTheme ? "Daylight" : "Night"}
              </button>
              <button
                type="button"
                onClick={() => navigate("/pricing")}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#D4AF37]/20 border border-[#D4AF37]/70 text-xs font-bold text-white min-h-[36px]"
              >
                <Crown className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span>{activePlanLabel.split(" (")[0]}</span>
              </button>
            </div>
          </div>

          <div className="flex items-center gap-3.5">
            {myProfile && <PrivacyAvatarCard profile={myProfile} unlocked className="w-16 h-16 shrink-0" />}
            <div className="min-w-0 flex-1 space-y-1">
              <h1 className="font-serif-display text-xl sm:text-2xl font-bold truncate">
                Assalamu Alaikum, {firstName}
              </h1>
              <p className="text-xs text-white/85 truncate">
                {myProfile
                  ? `${myProfile.city}, ${myProfile.country} · Trust ${myProfile.trustScore}%`
                  : "Welcome back to Qabiltoo Matrimony"}
              </p>
              {myProfile && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  <VerificationBadgeChip tier={myProfile.tier} />
                  <ProfileManagementBadge createdBy={myProfile.createdBy} waliRelation={myProfile.waliRelation} />
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ID Reminder */}
      {needsIdReminder && (
        <div className="rounded-2xl border border-[#D4AF37]/70 bg-[#D4AF37]/15 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold text-[var(--q-on-surface)]">
              {myProfile?.idStatus === "PENDING" ? "ID Verification Under Review" : "ID Verification Pending"}
            </p>
            <p className="text-xs text-[var(--q-on-surface-variant)] mt-0.5">
              Upload your ID to get a Verified badge and higher family trust.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate("/profile/edit")}
            className="px-4 py-2.5 rounded-xl bg-[var(--q-primary)] text-[var(--q-on-primary)] text-xs font-semibold whitespace-nowrap min-h-[44px]"
          >
            Upload ID
          </button>
        </div>
      )}

      {!myProfile && (
        <div className="rounded-2xl border border-[#D4AF37]/60 bg-[#D4AF37]/15 p-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-bold">Finish Your Member Profile</p>
            <p className="text-xs text-[var(--q-on-surface-variant)]">Add your bio, family details, and photos so families can connect.</p>
          </div>
          <button
            type="button"
            onClick={() => navigate("/onboarding")}
            className="px-4 py-2.5 rounded-xl bg-[var(--q-primary)] text-[var(--q-on-primary)] text-xs font-semibold min-h-[44px]"
          >
            Complete
          </button>
        </div>
      )}

      {/* Quick Navigation 4 Tiles */}
      <section className="space-y-2.5">
        <h2 className="font-serif-display text-lg font-bold">Quick Navigation</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <button
            type="button"
            onClick={() => navigate("/discover")}
            className="rounded-2xl border border-[var(--q-outline)] bg-[var(--q-surface)] p-4 text-left hover:border-[var(--q-primary)] transition space-y-2"
          >
            <Compass className="w-6 h-6 text-[var(--q-primary)]" />
            <p className="font-bold text-sm">Discover</p>
            <p className="text-xs text-[var(--q-on-surface-variant)]">Explore new & suitable profiles</p>
          </button>

          <button
            type="button"
            onClick={() => navigate("/matches")}
            className="rounded-2xl border border-[var(--q-outline)] bg-[var(--q-surface)] p-4 text-left hover:border-[var(--q-primary)] transition space-y-2 relative"
          >
            <Heart className="w-6 h-6 text-[#D9466E]" />
            {(pendingIncomingCount + pendingIncomingPhotoRequests.length) > 0 && (
              <span className="absolute top-3 right-3 px-2 py-0.5 rounded-full bg-[#D9466E] text-white text-[11px] font-bold tabular-nums">
                {pendingIncomingCount + pendingIncomingPhotoRequests.length}
              </span>
            )}
            <p className="font-bold text-sm">Matches</p>
            <p className="text-xs text-[var(--q-on-surface-variant)]">
              {mutualMatchIds.size} mutual · {shortlistedIds.size} shortlisted
            </p>
          </button>

          <button
            type="button"
            onClick={() => navigate("/chat")}
            className="rounded-2xl border border-[var(--q-outline)] bg-[var(--q-surface)] p-4 text-left hover:border-[var(--q-primary)] transition space-y-2"
          >
            <MessageCircle className="w-6 h-6 text-[#5B73E8]" />
            <p className="font-bold text-sm">Halal Chat</p>
            <p className="text-xs text-[var(--q-on-surface-variant)]">Wali-inclusive conversations</p>
          </button>

          <button
            type="button"
            onClick={() => navigate("/profile")}
            className="rounded-2xl border border-[var(--q-outline)] bg-[var(--q-surface)] p-4 text-left hover:border-[var(--q-primary)] transition space-y-2"
          >
            <User className="w-6 h-6 text-[var(--q-secondary)]" />
            <p className="font-bold text-sm">Profile</p>
            <p className="text-xs text-[var(--q-on-surface-variant)]">Photos, privacy & verification</p>
          </button>
        </div>
      </section>

      {/* AI Matchmaker Launch */}
      <button
        type="button"
        onClick={() => navigate("/ai-matchmaker")}
        className="w-full rounded-2xl border border-[var(--q-gold)]/70 bg-[var(--q-surface)] p-4 flex items-center justify-between gap-3 text-left hover:shadow-md transition"
      >
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-full bg-[#0B5345] flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5 text-[#D4AF37]" />
          </div>
          <div>
            <p className="font-serif-display font-bold text-base">Qabiltoo AI Rishta Matchmaker</p>
            <p className="text-xs text-[var(--q-on-surface-variant)]">
              Describe preferences in natural words — get compatible suggestions instantly.
            </p>
          </div>
        </div>
        <span className="text-xs font-semibold text-[var(--q-primary)] shrink-0">Open →</span>
      </button>

      {/* Pending Photo Access Requests */}
      {pendingIncomingPhotoRequests.length > 0 && (
        <section className="rounded-2xl border border-[var(--q-outline)] bg-[var(--q-surface)] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-serif-display text-base font-bold">Incoming Photo Requests</h2>
            <button type="button" onClick={() => navigate("/matches")} className="text-xs font-semibold text-[var(--q-primary)]">
              See All
            </button>
          </div>
          {pendingIncomingPhotoRequests.map((req) => (
            <div key={req.id} className="flex items-center justify-between gap-3 rounded-xl bg-[var(--q-surface-variant)]/50 p-3">
              <div>
                <p className="text-sm font-semibold">{req.requesterName}</p>
                <p className="text-xs text-[var(--q-on-surface-variant)]">Requested permission to view your photos</p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => respondToPhotoRequest(req.id, "ACCEPTED")}
                  className="px-3 py-1.5 rounded-lg bg-[var(--q-primary)] text-white text-xs font-semibold min-h-[36px]"
                >
                  Approve
                </button>
                <button
                  type="button"
                  onClick={() => respondToPhotoRequest(req.id, "DECLINED")}
                  className="px-3 py-1.5 rounded-lg border border-[var(--q-outline)] text-xs font-semibold min-h-[36px]"
                >
                  Decline
                </button>
              </div>
            </div>
          ))}
        </section>
      )}

      {/* Who Viewed My Profile */}
      <section className="rounded-2xl border border-[var(--q-outline)] bg-[var(--q-surface)] p-4 space-y-3">
        <div className="flex items-center gap-2">
          <Eye className="w-4 h-4 text-[var(--q-primary)]" />
          <h2 className="font-serif-display text-base font-bold">Who Viewed Your Profile</h2>
        </div>
        {profileViewers.length === 0 ? (
          <p className="text-xs text-[var(--q-on-surface-variant)]">No recent profile views yet.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {profileViewers.slice(0, 4).map((vw) => (
              <button
                key={vw.id}
                type="button"
                onClick={() => navigate(`/profiles/${vw.viewerUid}`)}
                className="flex items-center justify-between gap-2 rounded-xl border border-[var(--q-outline)]/60 p-3 text-left hover:border-[var(--q-primary)]"
              >
                <div>
                  <p className="text-sm font-semibold">{vw.viewerName}</p>
                  <p className="text-xs text-[var(--q-on-surface-variant)]">{vw.viewerCity}</p>
                </div>
                <VerificationBadgeChip tier={vw.viewerTier} />
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Admin Quick Entry if admin */}
      {user?.isAdmin && (
        <button
          type="button"
          onClick={() => navigate("/admin")}
          className="w-full rounded-2xl border border-[var(--q-gold)] bg-[#073B31] text-white p-4 flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-5 h-5 text-[#D4AF37]" />
            <div className="text-left">
              <p className="text-sm font-bold">Admin Operations Console</p>
              <p className="text-xs text-white/80">Manage ID verifications, moderation, CRM & leads</p>
            </div>
          </div>
          <span className="text-xs font-bold text-[#D4AF37]">Open Console →</span>
        </button>
      )}

      <CallForGuidanceCard />
    </div>
  );
}

export function DiscoverPage() {
  useDocumentMeta({
    title: "Discover Verified Matches — Qabiltoo",
    description: "Browse verified opposite-gender Muslim matrimonial profiles with privacy-first photo blur and halal filters.",
    noindex: true,
  });

  const navigate = useNavigate();
  const {
    user,
    myProfile,
    discoverProfiles,
    searchQuery,
    setSearchQuery,
    activeFilter,
    setActiveFilter,
    advancedFilters,
    setAdvancedFilters,
    resetAllFilters,
    shortlistedIds,
    mutualMatchIds,
    isPhotoUnlocked,
    photoRequestFor,
    proposalFor,
    toggleShortlist,
    sendProposal,
    requestMemberPhoto,
  } = useQabiltoo();

  const [showFiltersModal, setShowFiltersModal] = useState(false);
  const [proposalTarget, setProposalTarget] = useState<MemberProfile | null>(null);
  const [proposalNote, setProposalNote] = useState(
    "Assalamu Alaikum. Our family appreciated your profile and would love to discuss a dignified Nikah introduction.",
  );
  const [lightboxTarget, setLightboxTarget] = useState<MemberProfile | null>(null);

  const filtered = useMemo(() => {
    let list = [...discoverProfiles];
    if (activeFilter === "SHORTLISTED") {
      list = list.filter((p) => shortlistedIds.has(p.id));
    } else if (activeFilter === "UNLIMITED_PROFILES") {
      list = list.filter((p) => p.membershipTier.toLowerCase() !== "free");
    } else if (activeFilter === "NEW_PROFILES") {
      list = [...list].reverse();
    }

    const q = searchQuery.trim().toLowerCase();
    if (q) {
      const ageMatch = q.match(/^(\d{2})\s*-\s*(\d{2})$/);
      if (ageMatch) {
        const minA = Number(ageMatch[1]);
        const maxA = Number(ageMatch[2]);
        list = list.filter((p) => p.age >= minA && p.age <= maxA);
      } else {
        list = list.filter((p) =>
          [p.displayName, p.city, p.state, p.country, p.profession, p.education, p.sect, p.maslak, p.bio]
            .join(" ")
            .toLowerCase()
            .includes(q),
        );
      }
    }

    list = list.filter((p) => {
      if (p.age < advancedFilters.ageMin || p.age > advancedFilters.ageMax) return false;
      if (advancedFilters.country !== "all" && p.country !== advancedFilters.country) return false;
      if (advancedFilters.state !== "all" && p.state !== advancedFilters.state) return false;
      if (advancedFilters.city !== "all" && p.city !== advancedFilters.city) return false;
      if (advancedFilters.sect !== "all" && p.sect !== advancedFilters.sect) return false;
      if (advancedFilters.maslak !== "all" && p.maslak !== advancedFilters.maslak) return false;
      if (advancedFilters.religiousLevel !== "all" && p.religiousLevel !== advancedFilters.religiousLevel) return false;
      if (advancedFilters.maritalStatus !== "all" && p.maritalStatus !== advancedFilters.maritalStatus) return false;
      if (advancedFilters.verificationTier !== "all" && p.tier !== advancedFilters.verificationTier) return false;
      if (advancedFilters.relocateOnly && !p.openToRelocate) return false;
      return true;
    });

    if (activeFilter === "BEST_MATCHES") {
      list.sort((a, b) => b.trustScore - a.trustScore);
    }
    return list;
  }, [discoverProfiles, activeFilter, shortlistedIds, searchQuery, advancedFilters]);

  const enforcedLabel =
    myProfile?.gender === "MALE"
      ? "Showing Brides"
      : myProfile?.gender === "FEMALE"
        ? "Showing Grooms"
        : "Verified Members";

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 space-y-4">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="lg:hidden">
            <QabiltooBrandWordmark size="sm" />
          </span>
          <span className="px-2.5 py-1 rounded-full bg-[var(--q-primary-container)] text-[var(--q-on-primary-container)] text-xs font-semibold">
            {enforcedLabel}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => navigate("/ai-matchmaker")}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#0B5345] border border-[#D4AF37]/80 text-white text-xs font-semibold min-h-[40px]"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
            <span>AI Rishta</span>
          </button>
          <button
            type="button"
            onClick={() => setShowFiltersModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[var(--q-outline)] bg-[var(--q-surface)] text-xs font-semibold min-h-[40px]"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Filters</span>
          </button>
        </div>
      </div>

      {/* Search + Filter Pills */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[var(--q-on-surface-variant)] absolute left-3.5 top-3.5" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search your Nikah Forever (city, profession, sect, or age 24-29)..."
            className="w-full rounded-2xl border border-[var(--q-outline)] bg-[var(--q-surface)] pl-10 pr-4 py-2.5 text-sm min-h-[44px]"
          />
        </div>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {(
          [
            { id: "BEST_MATCHES", label: "Best Matches" },
            { id: "NEW_PROFILES", label: "New Profiles" },
            { id: "UNLIMITED_PROFILES", label: "Unlimited Profiles" },
            {
              id: "SHORTLISTED",
              label: shortlistedIds.size > 0 ? `Shortlisted (${shortlistedIds.size})` : "Shortlisted Profiles",
            },
          ] as { id: DiscoverFilter; label: string }[]
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveFilter(tab.id)}
            className={`px-4 py-2 rounded-full text-xs font-semibold border whitespace-nowrap min-h-[40px] ${
              activeFilter === tab.id
                ? "bg-[#141817] text-white border-[#141817]"
                : "bg-[var(--q-surface)] text-[var(--q-on-surface)] border-[var(--q-outline)]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-[var(--q-outline)] bg-[var(--q-surface)] p-8 text-center space-y-3">
          <p className="font-serif-display text-xl font-bold">
            {activeFilter === "SHORTLISTED" ? "No shortlisted profiles yet" : "No matching profiles found"}
          </p>
          <p className="text-xs text-[var(--q-on-surface-variant)] max-w-md mx-auto">
            {activeFilter === "SHORTLISTED"
              ? "Tap the Shortlist button on any profile card to save them for your family."
              : "Search by name initial, city, profession, education, sect, or age range (e.g. 24-29), or reset filters."}
          </p>
          <div className="flex justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={resetAllFilters}
              className="px-4 py-2.5 rounded-xl border border-[var(--q-outline)] text-xs font-semibold min-h-[44px]"
            >
              Reset Filters
            </button>
            <button
              type="button"
              onClick={() => navigate("/ai-matchmaker")}
              className="px-4 py-2.5 rounded-xl bg-[var(--q-primary)] text-[var(--q-on-primary)] text-xs font-semibold min-h-[44px]"
            >
              Ask AI Matchmaker
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((profile) => {
            const shortlisted = shortlistedIds.has(profile.id);
            const isMutual = mutualMatchIds.has(profile.id);
            const proposal = proposalFor(profile.id);
            const unlocked = isPhotoUnlocked(profile.id);

            return (
              <article
                key={profile.id}
                className="rounded-3xl border border-[var(--q-outline)] bg-[var(--q-surface)] overflow-hidden flex flex-col"
              >
                <PrivacyAvatarCard
                  profile={profile}
                  unlocked={unlocked}
                  onClick={() => setLightboxTarget(profile)}
                  className="h-56 rounded-none"
                />

                <div className="p-4 space-y-3 flex-1 flex flex-col">
                  <div
                    onClick={() => navigate(`/profiles/${profile.id}`)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => e.key === "Enter" && navigate(`/profiles/${profile.id}`)}
                    className="cursor-pointer space-y-1.5 flex-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="font-serif-display text-lg font-bold truncate">
                        {profile.displayName}, {profile.age}
                      </h2>
                      <GenderRoleBadge gender={profile.gender} />
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <VerificationBadgeChip tier={profile.tier} />
                      <TrustScorePill score={profile.trustScore} />
                    </div>
                    <p className="text-xs text-[var(--q-on-surface-variant)]">
                      {profile.city}, {profile.country} · {profile.height} · {profile.maritalStatus}
                    </p>
                    <p className="text-xs font-medium text-[var(--q-on-surface)]">
                      {profile.profession} · {profile.education}
                    </p>
                    <p className="text-xs text-[var(--q-on-surface-variant)]">
                      {profile.sect} · {profile.religiousLevel} · {profile.motherTongue}
                    </p>
                    <ProfileManagementBadge createdBy={profile.createdBy} waliRelation={profile.waliRelation} />
                  </div>

                  {/* Action Buttons */}
                  <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[var(--q-outline)]/60">
                    <button
                      type="button"
                      onClick={() => toggleShortlist(profile.id)}
                      className={`py-2 px-2 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1 min-h-[40px] ${
                        shortlisted
                          ? "bg-[#1A1D1E] text-white"
                          : "bg-[var(--q-surface-variant)] text-[var(--q-on-surface)]"
                      }`}
                    >
                      <Bookmark className="w-3.5 h-3.5" />
                      <span>{shortlisted ? "Shortlisted" : "Shortlist"}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => navigate(`/chat/${profile.id}`)}
                      className="py-2 px-2 rounded-xl bg-[#5B73E8] text-white text-xs font-semibold inline-flex items-center justify-center gap-1 min-h-[40px]"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>{isMutual ? "Halal Chat" : "Message"}</span>
                    </button>

                    <button
                      type="button"
                      disabled={Boolean(proposal && proposal.status !== "DECLINED")}
                      onClick={() => setProposalTarget(profile)}
                      className="py-2 px-2 rounded-xl bg-[#E11D48] text-white text-xs font-semibold inline-flex items-center justify-center gap-1 disabled:opacity-60 min-h-[40px]"
                    >
                      <Heart className="w-3.5 h-3.5" />
                      <span>
                        {proposal?.status === "ACCEPTED"
                          ? "Matched"
                          : proposal?.status === "PENDING"
                            ? "Sent"
                            : "Interest"}
                      </span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Send Proposal Dialog */}
      {proposalTarget && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl bg-[var(--q-surface)] border border-[var(--q-outline)] p-6 space-y-4">
            <h3 className="font-serif-display text-xl font-bold">Send Nikah Proposal to {proposalTarget.displayName}</h3>
            <p className="text-xs text-[var(--q-on-surface-variant)]">
              Write a respectful introductory Salaam for {proposalTarget.displayName} and their family.
            </p>
            <textarea
              rows={3}
              value={proposalNote}
              onChange={(e) => setProposalNote(e.target.value)}
              className="w-full rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] p-3 text-sm"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={async () => {
                  const target = proposalTarget;
                  setProposalTarget(null);
                  await sendProposal(target.id, proposalNote);
                }}
                className="flex-1 py-2.5 rounded-xl bg-[var(--q-primary)] text-[var(--q-on-primary)] text-sm font-semibold min-h-[44px]"
              >
                Send Proposal
              </button>
              <button
                type="button"
                onClick={() => setProposalTarget(null)}
                className="px-4 py-2.5 rounded-xl border border-[var(--q-outline)] text-sm font-semibold min-h-[44px]"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Photo Lightbox */}
      {lightboxTarget && (
        <PhotoLightboxDialog
          profile={lightboxTarget}
          unlocked={isPhotoUnlocked(lightboxTarget.id)}
          outgoingRequest={photoRequestFor(lightboxTarget.id)}
          onRequestPhoto={() => {
            if (!user) navigate("/signin");
            else requestMemberPhoto(lightboxTarget.id);
          }}
          onClose={() => setLightboxTarget(null)}
        />
      )}

      {/* Advanced Filters Modal */}
      {showFiltersModal && (
        <AdvancedFiltersModal
          initial={advancedFilters}
          onClose={() => setShowFiltersModal(false)}
          onReset={() => {
            resetAllFilters();
            setShowFiltersModal(false);
          }}
          onApply={(next) => {
            setAdvancedFilters(next);
            setShowFiltersModal(false);
          }}
        />
      )}
    </div>
  );
}

function AdvancedFiltersModal({
  initial,
  onClose,
  onReset,
  onApply,
}: {
  initial: AdvancedFilterState;
  onClose: () => void;
  onReset: () => void;
  onApply: (next: AdvancedFilterState) => void;
}) {
  const [draft, setDraft] = useState<AdvancedFilterState>(initial);

  return (
    <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
      <div className="w-full max-w-lg rounded-3xl bg-[var(--q-surface)] border border-[var(--q-outline)] p-6 space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <h3 className="font-serif-display text-xl font-bold">Advanced Nikah Filters</h3>
          <button type="button" onClick={onClose} className="w-9 h-9 rounded-full hover:bg-[var(--q-surface-variant)] flex items-center justify-center">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold mb-1">Min Age</label>
            <input
              type="number"
              min={18}
              max={75}
              value={draft.ageMin}
              onChange={(e) => setDraft((d) => ({ ...d, ageMin: Number(e.target.value) || 18 }))}
              className="w-full rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] px-3 py-2 text-sm min-h-[44px]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Max Age</label>
            <input
              type="number"
              min={18}
              max={75}
              value={draft.ageMax}
              onChange={(e) => setDraft((d) => ({ ...d, ageMax: Number(e.target.value) || 75 }))}
              className="w-full rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] px-3 py-2 text-sm min-h-[44px]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Country</label>
            <select
              value={draft.country}
              onChange={(e) => setDraft((d) => ({ ...d, country: e.target.value }))}
              className="w-full rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] px-3 py-2 text-sm min-h-[44px]"
            >
              <option value="all">All Countries</option>
              {WORLD_COUNTRIES.map((c) => <option key={c.name} value={c.name}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Sect</label>
            <select
              value={draft.sect}
              onChange={(e) => setDraft((d) => ({ ...d, sect: e.target.value }))}
              className="w-full rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] px-3 py-2 text-sm min-h-[44px]"
            >
              <option value="all">All Sects</option>
              {SECTS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Maslak</label>
            <select
              value={draft.maslak}
              onChange={(e) => setDraft((d) => ({ ...d, maslak: e.target.value }))}
              className="w-full rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] px-3 py-2 text-sm min-h-[44px]"
            >
              <option value="all">Any Maslak</option>
              {MASLAK_OPTIONS.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Marital Status</label>
            <select
              value={draft.maritalStatus}
              onChange={(e) => setDraft((d) => ({ ...d, maritalStatus: e.target.value }))}
              className="w-full rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] px-3 py-2 text-sm min-h-[44px]"
            >
              <option value="all">All Statuses</option>
              {MARITAL_STATUSES.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Religious Commitment</label>
            <select
              value={draft.religiousLevel}
              onChange={(e) => setDraft((d) => ({ ...d, religiousLevel: e.target.value }))}
              className="w-full rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] px-3 py-2 text-sm min-h-[44px]"
            >
              <option value="all">Any Level</option>
              {RELIGIOUS_LEVELS.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Verification Tier</label>
            <select
              value={draft.verificationTier}
              onChange={(e) => setDraft((d) => ({ ...d, verificationTier: e.target.value as AdvancedFilterState["verificationTier"] }))}
              className="w-full rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] px-3 py-2 text-sm min-h-[44px]"
            >
              <option value="all">Any Tier</option>
              <option value="BLUE">ID Verified (Blue)</option>
              <option value="GREEN">Verified & Active (Green)</option>
              <option value="GOLD">Elite Verified (Gold)</option>
            </select>
          </div>
        </div>

        <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
          <input
            type="checkbox"
            checked={draft.relocateOnly}
            onChange={(e) => setDraft((d) => ({ ...d, relocateOnly: e.target.checked }))}
            className="accent-[#0B5345]"
          />
          <span>Only members open to relocate</span>
        </label>

        <div className="flex gap-2 pt-2">
          <button type="button" onClick={onReset} className="px-4 py-2.5 rounded-xl border border-[var(--q-outline)] text-xs font-semibold min-h-[44px]">
            Reset
          </button>
          <button type="button" onClick={() => onApply(draft)} className="flex-1 py-2.5 rounded-xl bg-[var(--q-primary)] text-[var(--q-on-primary)] text-sm font-semibold min-h-[44px]">
            Apply Filters
          </button>
        </div>
      </div>
    </div>
  );
}
