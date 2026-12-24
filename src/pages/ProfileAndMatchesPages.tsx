import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Ban,
  Bookmark,
  CheckCircle2,
  Edit3,
  Flag,
  Heart,
  KeyRound,
  Lock,
  LogOut,
  MessageCircle,
  Phone,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { IdDocumentUploadSection } from "../components/IdDocumentUploadSection";
import {
  GenderRoleBadge,
  MultiPhotoGalleryManager,
  PhotoLightboxDialog,
  PrivacyAvatarCard,
  ProfileManagementBadge,
  SearchableLocationFields,
  TrustScorePill,
  VerificationBadgeChip,
  resolveProfilePhotoSources,
} from "../components/QabiltooComponents";
import { useDocumentMeta, useQabiltoo } from "../context/QabiltooContext";
import {
  CHAT_ICEBREAKERS,
  EDUCATION_LEVELS,
  FATHER_OCCUPATIONS,
  HEIGHT_OPTIONS,
  HIJAB_OPTIONS,
  INCOME_BRACKETS,
  MARITAL_STATUSES,
  MASLAK_OPTIONS,
  MOTHER_TONGUES,
  NAMAZ_OPTIONS,
  NIKAH_TIMELINES,
  QURAN_LEVELS,
  RELIGIOUS_LEVELS,
  REPORT_REASONS,
  SECTS,
  WALI_RELATIONS,
} from "../data/qabiltooData";
import type { ProfileGender, ValidatedIdDocument } from "../types/qabiltoo";

export function ProfileDetailPage() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const {
    user,
    profiles,
    sampleProfiles,
    myProfile,
    blockedProfileIds,
    shortlistedIds,
    unlockedContactIds,
    isPhotoUnlocked,
    photoRequestFor,
    proposalFor,
    recordProfileView,
    toggleShortlist,
    toggleBlockMember,
    onViewContactClicked,
    sendProposal,
    respondProposal,
    requestMemberPhoto,
    submitReport,
  } = useQabiltoo();

  const profile =
    (myProfile?.id === id ? myProfile : null) ||
    profiles.find((p) => p.id === id) ||
    sampleProfiles.find((p) => p.id === id);

  useDocumentMeta({
    title: profile ? `${profile.displayName}, ${profile.age} — Qabiltoo Profile` : "Member Profile — Qabiltoo",
    description: profile
      ? `${profile.displayName} from ${profile.city}, ${profile.country} · ${profile.profession}`
      : "Qabiltoo verified matrimonial profile.",
    noindex: true,
  });

  useEffect(() => {
    if (profile && user && profile.id !== user.id) {
      recordProfileView(profile.id);
    }
  }, [profile?.id, user?.id, recordProfileView]);

  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [showProposalModal, setShowProposalModal] = useState(false);
  const [proposalNote, setProposalNote] = useState(
    "Assalamu Alaikum. Our family would be honoured to connect and discuss a blessed Nikah.",
  );
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportReason, setReportReason] = useState(REPORT_REASONS[0]);
  const [reportDetails, setReportDetails] = useState("");
  const [showBlockConfirm, setShowBlockConfirm] = useState(false);

  if (!profile) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 text-center space-y-4">
        <p className="font-serif-display text-2xl font-bold">Profile not found</p>
        <button
          type="button"
          onClick={() => navigate("/discover")}
          className="px-5 py-2.5 rounded-xl bg-[var(--q-primary)] text-white text-sm font-semibold min-h-[44px]"
        >
          Return to Discover
        </button>
      </div>
    );
  }

  const isOwn = profile.id === user?.id;
  const unlocked = isPhotoUnlocked(profile.id);
  const shortlisted = shortlistedIds.has(profile.id);
  const isBlocked = blockedProfileIds.has(profile.id);
  const contactUnlocked = isOwn || unlockedContactIds.has(profile.id);
  const proposal = proposalFor(profile.id);
  const isMutual = proposal?.status === "ACCEPTED";
  const outgoingPhotoReq = photoRequestFor(profile.id);
  const photos = resolveProfilePhotoSources(profile);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-5 space-y-5">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-sm font-semibold min-h-[44px]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>
        {!isOwn && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowReportModal(true)}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-[var(--q-outline)] text-xs font-semibold min-h-[40px]"
            >
              <Flag className="w-3.5 h-3.5" />
              <span>Report</span>
            </button>
            <button
              type="button"
              onClick={() => setShowBlockConfirm(true)}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-[var(--q-outline)] text-xs font-semibold min-h-[40px]"
            >
              <Ban className="w-3.5 h-3.5" />
              <span>{isBlocked ? "Unblock" : "Block"}</span>
            </button>
          </div>
        )}
      </div>

      {/* Hero Photo & Summary Card */}
      <section className="rounded-3xl border border-[var(--q-outline)] bg-[var(--q-surface)] overflow-hidden grid grid-cols-1 md:grid-cols-12">
        <div className="md:col-span-5">
          <PrivacyAvatarCard
            profile={profile}
            unlocked={unlocked}
            onClick={() => setLightboxOpen(true)}
            className="h-72 md:h-full min-h-[280px] rounded-none"
          />
        </div>

        <div className="md:col-span-7 p-5 sm:p-6 space-y-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h1 className="font-serif-display text-2xl sm:text-3xl font-bold">
                {profile.displayName}, {profile.age}
              </h1>
              <GenderRoleBadge gender={profile.gender} />
            </div>
            <div className="flex flex-wrap gap-1.5">
              <VerificationBadgeChip tier={profile.tier} />
              <TrustScorePill score={profile.trustScore} />
              <ProfileManagementBadge createdBy={profile.createdBy} waliRelation={profile.waliRelation} />
            </div>
            <p className="text-sm text-[var(--q-on-surface-variant)]">
              {profile.city}, {profile.state}, {profile.country} · {profile.height} · {profile.maritalStatus}
            </p>
            <p className="text-sm font-semibold">
              {profile.profession} · {profile.education} · {profile.income}
            </p>
          </div>

          {!isOwn && (
            <div className="flex flex-wrap gap-2 pt-2">
              {!unlocked && (
                <button
                  type="button"
                  disabled={outgoingPhotoReq?.status === "PENDING"}
                  onClick={() => (user ? requestMemberPhoto(profile.id) : navigate("/signin"))}
                  className="px-4 py-2.5 rounded-xl border border-[var(--q-gold)] text-xs font-semibold min-h-[44px]"
                >
                  {outgoingPhotoReq?.status === "PENDING" ? "Photo Request Pending" : "Request Photo Access"}
                </button>
              )}

              <button
                type="button"
                onClick={() => (user ? toggleShortlist(profile.id) : navigate("/signin"))}
                className={`px-4 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 min-h-[44px] ${
                  shortlisted ? "bg-[#1A1D1E] text-white" : "border border-[var(--q-outline)]"
                }`}
              >
                <Bookmark className="w-3.5 h-3.5" />
                <span>{shortlisted ? "Shortlisted" : "Shortlist"}</span>
              </button>

              {proposal?.incoming && proposal.status === "PENDING" ? (
                <>
                  <button
                    type="button"
                    onClick={() => respondProposal(proposal.id, true)}
                    className="px-4 py-2.5 rounded-xl bg-[var(--q-primary)] text-white text-xs font-semibold min-h-[44px]"
                  >
                    Accept & Unlock
                  </button>
                  <button
                    type="button"
                    onClick={() => respondProposal(proposal.id, false)}
                    className="px-4 py-2.5 rounded-xl border border-[var(--q-outline)] text-xs font-semibold min-h-[44px]"
                  >
                    Decline
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  disabled={Boolean(proposal && proposal.status !== "DECLINED")}
                  onClick={() => (user ? setShowProposalModal(true) : navigate("/signin"))}
                  className="px-4 py-2.5 rounded-xl bg-[#E11D48] text-white text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-60 min-h-[44px]"
                >
                  <Heart className="w-3.5 h-3.5" />
                  <span>
                    {isMutual ? "Mutual Match" : proposal?.status === "PENDING" ? "Proposal Sent" : "Send Proposal"}
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={() => navigate(user ? `/chat/${profile.id}` : "/signin")}
                className="px-4 py-2.5 rounded-xl bg-[#5B73E8] text-white text-xs font-semibold inline-flex items-center gap-1.5 min-h-[44px]"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>{isMutual ? "Open Halal Chat" : "Message"}</span>
              </button>
            </div>
          )}

          {unlocked && photos.length > 1 && (
            <div className="flex gap-2 pt-1">
              {photos.map((src, idx) => (
                <img
                  key={idx}
                  src={src}
                  alt={`${profile.displayName} gallery ${idx + 1}`}
                  onClick={() => setLightboxOpen(true)}
                  className="w-14 h-14 rounded-xl object-cover border border-[var(--q-outline)] cursor-pointer"
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Contact Details Card */}
      {!isOwn && (
        <section className="rounded-2xl border border-[var(--q-outline)] bg-[var(--q-surface)] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--q-secondary)]">
              Direct Contact & Family Phone
            </p>
            {contactUnlocked ? (
              <div className="text-sm space-y-0.5">
                <p className="font-semibold">Phone: {profile.contactPhone || "Protected on request"}</p>
                {profile.contactEmail && <p className="text-xs text-[var(--q-on-surface-variant)]">Email: {profile.contactEmail}</p>}
              </div>
            ) : (
              <p className="text-xs text-[var(--q-on-surface-variant)]">
                Contact numbers stay hidden by default. Unlock with an active Unlimited plan.
              </p>
            )}
          </div>
          {!contactUnlocked && (
            <button
              type="button"
              onClick={() => (user ? onViewContactClicked(profile.id) : navigate("/signin"))}
              className="px-4 py-2.5 rounded-xl bg-[var(--q-primary)] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap min-h-[44px]"
            >
              <Phone className="w-4 h-4" />
              <span>View Contact Details</span>
            </button>
          )}
        </section>
      )}

      {/* Detailed Biodata */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <section className="rounded-2xl border border-[var(--q-outline)] bg-[var(--q-surface)] p-5 space-y-2.5">
          <h2 className="font-serif-display text-lg font-bold text-[var(--q-primary)]">About & Partner Expectations</h2>
          <p className="text-sm text-[var(--q-on-surface)] leading-relaxed">{profile.bio || "No bio added yet."}</p>
          <div className="pt-2 border-t border-[var(--q-outline)]/50">
            <p className="text-xs font-semibold text-[var(--q-secondary)]">Partner Preference</p>
            <p className="text-xs text-[var(--q-on-surface-variant)] mt-1">
              {profile.partnerPreference || "Seeking a sincere, practising Muslim partner with family values."}
            </p>
          </div>
        </section>

        <section className="rounded-2xl border border-[var(--q-outline)] bg-[var(--q-surface)] p-5 space-y-2 text-xs">
          <h2 className="font-serif-display text-lg font-bold text-[var(--q-primary)]">Faith & Deen Practice</h2>
          <div className="grid grid-cols-2 gap-y-2">
            <span className="text-[var(--q-on-surface-variant)]">Sect / Tradition</span>
            <span className="font-semibold">{profile.sect} ({profile.maslak})</span>
            <span className="text-[var(--q-on-surface-variant)]">Religious Level</span>
            <span className="font-semibold">{profile.religiousLevel}</span>
            <span className="text-[var(--q-on-surface-variant)]">Salah Commitment</span>
            <span className="font-semibold">{profile.prayerHabit}</span>
            <span className="text-[var(--q-on-surface-variant)]">Quran Reading</span>
            <span className="font-semibold">{profile.quranLevel}</span>
            <span className="text-[var(--q-on-surface-variant)]">Modesty / Hijab / Beard</span>
            <span className="font-semibold">{profile.hijabBeard}</span>
            <span className="text-[var(--q-on-surface-variant)]">Nikah Timeline</span>
            <span className="font-semibold">{profile.nikahTimeline}</span>
          </div>
        </section>

        <section className="rounded-2xl border border-[var(--q-outline)] bg-[var(--q-surface)] p-5 space-y-2 text-xs md:col-span-2">
          <h2 className="font-serif-display text-lg font-bold text-[var(--q-primary)]">Family & Wali Background</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <p className="text-[var(--q-on-surface-variant)]">Wali / Guardian</p>
              <p className="font-semibold">{profile.waliName || "Family Elder"} ({profile.waliRelation})</p>
            </div>
            <div>
              <p className="text-[var(--q-on-surface-variant)]">Siblings</p>
              <p className="font-semibold">{profile.brothersCount} Brothers · {profile.sistersCount} Sisters</p>
            </div>
            <div>
              <p className="text-[var(--q-on-surface-variant)]">Mother Tongue & Relocation</p>
              <p className="font-semibold">
                {profile.motherTongue} · {profile.openToRelocate ? "Open to relocate" : "Prefers current city"}
              </p>
            </div>
          </div>
          {profile.familySummary && (
            <p className="text-xs text-[var(--q-on-surface-variant)] pt-2 border-t border-[var(--q-outline)]/50">
              {profile.familySummary}
            </p>
          )}
        </section>
      </div>

      {lightboxOpen && (
        <PhotoLightboxDialog
          profile={profile}
          unlocked={unlocked}
          outgoingRequest={outgoingPhotoReq}
          onRequestPhoto={() => (user ? requestMemberPhoto(profile.id) : navigate("/signin"))}
          onClose={() => setLightboxOpen(false)}
        />
      )}

      {showProposalModal && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl bg-[var(--q-surface)] border border-[var(--q-outline)] p-6 space-y-4">
            <h3 className="font-serif-display text-xl font-bold">Send Nikah Proposal</h3>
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
                  setShowProposalModal(false);
                  await sendProposal(profile.id, proposalNote);
                }}
                className="flex-1 py-2.5 rounded-xl bg-[var(--q-primary)] text-white text-sm font-semibold min-h-[44px]"
              >
                Send Proposal
              </button>
              <button
                type="button"
                onClick={() => setShowProposalModal(false)}
                className="px-4 py-2.5 rounded-xl border border-[var(--q-outline)] text-sm font-semibold min-h-[44px]"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {showReportModal && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl bg-[var(--q-surface)] border border-[var(--q-outline)] p-6 space-y-4">
            <h3 className="font-serif-display text-xl font-bold">Report {profile.displayName}</h3>
            <select
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              className="w-full rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] px-3 py-2.5 text-sm min-h-[44px]"
            >
              {REPORT_REASONS.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
            <textarea
              rows={3}
              value={reportDetails}
              onChange={(e) => setReportDetails(e.target.value)}
              placeholder="Share details for our Trust & Safety moderators..."
              className="w-full rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] p-3 text-sm"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={async () => {
                  setShowReportModal(false);
                  await submitReport(profile.id, profile.displayName, reportReason, reportDetails);
                }}
                className="flex-1 py-2.5 rounded-xl bg-[var(--q-error)] text-white text-sm font-semibold min-h-[44px]"
              >
                Submit Report
              </button>
              <button
                type="button"
                onClick={() => setShowReportModal(false)}
                className="px-4 py-2.5 rounded-xl border border-[var(--q-outline)] text-sm font-semibold min-h-[44px]"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {showBlockConfirm && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-3xl bg-[var(--q-surface)] border border-[var(--q-outline)] p-6 space-y-4">
            <h3 className="font-serif-display text-lg font-bold">
              {isBlocked ? `Unblock ${profile.displayName}?` : `Hide & Block ${profile.displayName}?`}
            </h3>
            <p className="text-xs text-[var(--q-on-surface-variant)]">
              Blocked members cannot view your profile or message you.
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={async () => {
                  setShowBlockConfirm(false);
                  await toggleBlockMember(profile.id, !isBlocked);
                }}
                className="flex-1 py-2.5 rounded-xl bg-[var(--q-primary)] text-white text-xs font-semibold min-h-[44px]"
              >
                Confirm
              </button>
              <button
                type="button"
                onClick={() => setShowBlockConfirm(false)}
                className="px-4 py-2.5 rounded-xl border border-[var(--q-outline)] text-xs font-semibold min-h-[44px]"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function MemberProfileTabPage() {
  useDocumentMeta({
    title: "My Profile & Settings — Qabiltoo",
    description: "Manage your Qabiltoo profile preview, photos, verification tier, password, and theme.",
    noindex: true,
  });

  const navigate = useNavigate();
  const {
    user,
    myProfile,
    myPrivateContact,
    darkTheme,
    toggleTheme,
    updateMyPhotosAndPrivacy,
    changePassword,
    signOut,
  } = useQabiltoo();

  const [photos, setPhotos] = useState<string[]>(myProfile?.photoGallery || []);
  const [privacy, setPrivacy] = useState<string>(myProfile?.photoPrivacy || "private");
  const [showChangePwd, setShowChangePwd] = useState(false);
  const [curPwd, setCurPwd] = useState("");
  const [newPwd, setNewPwd] = useState("");
  const [confPwd, setConfPwd] = useState("");
  const [pwdErr, setPwdErr] = useState<string | null>(null);

  useEffect(() => {
    if (myProfile) {
      setPhotos(myProfile.photoGallery || []);
      setPrivacy(myProfile.photoPrivacy || "private");
    }
  }, [myProfile]);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif-display text-2xl font-bold">My Profile & Settings</h1>
          <p className="text-xs text-[var(--q-on-surface-variant)]">
            {user?.email || user?.phone} · {myPrivateContact?.selectedPlan || "Free Plan"}
          </p>
        </div>
        <div className="flex gap-2">
          {myProfile && (
            <button
              type="button"
              onClick={() => navigate(`/profiles/${myProfile.id}`)}
              className="px-3.5 py-2 rounded-xl border border-[var(--q-outline)] text-xs font-semibold min-h-[40px]"
            >
              Preview Public Card
            </button>
          )}
          <button
            type="button"
            onClick={() => navigate("/profile/edit")}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--q-primary)] text-white text-xs font-semibold min-h-[40px]"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Edit Full Biodata</span>
          </button>
        </div>
      </div>

      {myProfile && (
        <section className="rounded-3xl border border-[var(--q-outline)] bg-[var(--q-surface)] p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <PrivacyAvatarCard profile={myProfile} unlocked className="w-20 h-20 shrink-0" />
            <div className="space-y-1">
              <h2 className="font-serif-display text-xl font-bold">{myProfile.fullName}</h2>
              <p className="text-xs text-[var(--q-on-surface-variant)]">
                Public card name: <strong>{myProfile.displayName}</strong> · {myProfile.city}, {myProfile.country}
              </p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                <VerificationBadgeChip tier={myProfile.tier} />
                <TrustScorePill score={myProfile.trustScore} />
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate("/profile/edit")}
            className="px-4 py-2.5 rounded-xl border border-[var(--q-gold)] text-xs font-semibold min-h-[44px]"
          >
            ID Vault Status: {myProfile.idStatus}
          </button>
        </section>
      )}

      <section className="rounded-3xl border border-[var(--q-outline)] bg-[var(--q-surface)] p-5 space-y-4">
        <MultiPhotoGalleryManager
          photos={photos}
          photoPrivacy={privacy}
          onChangePhotos={setPhotos}
          onChangePrivacy={setPrivacy}
        />
        <button
          type="button"
          onClick={() => updateMyPhotosAndPrivacy(photos, privacy)}
          className="px-5 py-2.5 rounded-xl bg-[var(--q-primary)] text-white text-xs font-semibold min-h-[44px]"
        >
          Save Photos & Privacy
        </button>
      </section>

      <section className="rounded-3xl border border-[var(--q-outline)] bg-[var(--q-surface)] p-5 space-y-3">
        <h3 className="font-serif-display text-lg font-bold">Account Security & Appearance</h3>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={toggleTheme}
            className="px-4 py-2.5 rounded-xl border border-[var(--q-outline)] text-xs font-semibold min-h-[44px]"
          >
            Theme: {darkTheme ? "Emerald Night (Dark)" : "Daylight Ivory (Light)"}
          </button>
          <button
            type="button"
            onClick={() => setShowChangePwd(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[var(--q-outline)] text-xs font-semibold min-h-[44px]"
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>Change Password</span>
          </button>
          <button
            type="button"
            onClick={() => navigate("/pricing")}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[var(--q-secondary-container)] text-[var(--q-on-secondary-container)] text-xs font-semibold min-h-[44px]"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Membership Plans</span>
          </button>
          <button
            type="button"
            onClick={async () => {
              await signOut();
              navigate("/");
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[var(--q-error-container)] text-[var(--q-on-error-container)] text-xs font-semibold min-h-[44px]"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </section>

      {showChangePwd && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl bg-[var(--q-surface)] border border-[var(--q-outline)] p-6 space-y-3">
            <h3 className="font-serif-display text-xl font-bold">Change Account Password</h3>
            {pwdErr && <p className="text-xs text-[var(--q-error)]">{pwdErr}</p>}
            <input
              type="password"
              value={curPwd}
              onChange={(e) => setCurPwd(e.target.value)}
              placeholder="Current password"
              className="w-full rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] px-3 py-2.5 text-sm min-h-[44px]"
            />
            <input
              type="password"
              value={newPwd}
              onChange={(e) => setNewPwd(e.target.value)}
              placeholder="New password (min 8 characters)"
              className="w-full rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] px-3 py-2.5 text-sm min-h-[44px]"
            />
            <input
              type="password"
              value={confPwd}
              onChange={(e) => setConfPwd(e.target.value)}
              placeholder="Confirm new password"
              className="w-full rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] px-3 py-2.5 text-sm min-h-[44px]"
            />
            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={async () => {
                  setPwdErr(null);
                  try {
                    await changePassword(curPwd, newPwd, confPwd);
                    setShowChangePwd(false);
                    setCurPwd("");
                    setNewPwd("");
                    setConfPwd("");
                  } catch (err) {
                    setPwdErr(err instanceof Error ? err.message : "Could not change password.");
                  }
                }}
                className="flex-1 py-2.5 rounded-xl bg-[var(--q-primary)] text-white text-xs font-semibold min-h-[44px]"
              >
                Update Password
              </button>
              <button
                type="button"
                onClick={() => setShowChangePwd(false)}
                className="px-4 py-2.5 rounded-xl border border-[var(--q-outline)] text-xs font-semibold min-h-[44px]"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function ProfileEditorPage() {
  useDocumentMeta({
    title: "Edit Profile & ID Verification — Qabiltoo",
    description: "Edit your matrimonial profile biodata, upload private government ID, or manage account.",
    noindex: true,
  });

  const navigate = useNavigate();
  const { myProfile, user, saveMyProfile, uploadPrivateIdVerification, deleteAccount } = useQabiltoo();

  const [fullName, setFullName] = useState(myProfile?.fullName || "");
  const [gender, setGender] = useState<ProfileGender>(myProfile?.gender || "FEMALE");
  const [age, setAge] = useState(String(myProfile?.age || 26));
  const [height, setHeight] = useState(myProfile?.height || HEIGHT_OPTIONS[4]);
  const [maritalStatus, setMaritalStatus] = useState(myProfile?.maritalStatus || MARITAL_STATUSES[0]);
  const [country, setCountry] = useState(myProfile?.country || "India");
  const [state, setState] = useState(myProfile?.state || "Maharashtra");
  const [city, setCity] = useState(myProfile?.city || "Mumbai");
  const [motherTongue, setMotherTongue] = useState(myProfile?.motherTongue || "Urdu");
  const [sect, setSect] = useState(myProfile?.sect || "Sunni");
  const [religiousLevel, setReligiousLevel] = useState(myProfile?.religiousLevel || "Practicing");
  const [maslak, setMaslak] = useState(myProfile?.maslak || "Prefer not to say");
  const [prayerHabit, setPrayerHabit] = useState(myProfile?.prayerHabit || "5 times daily");
  const [quranLevel, setQuranLevel] = useState(myProfile?.quranLevel || "Reads regularly");
  const [hijabBeard, setHijabBeard] = useState(myProfile?.hijabBeard || "Yes, always");
  const [education, setEducation] = useState(myProfile?.education || "Master");
  const [profession, setProfession] = useState(myProfile?.profession || "");
  const [income, setIncome] = useState(myProfile?.income || INCOME_BRACKETS[2]);
  const [nikahTimeline, setNikahTimeline] = useState(myProfile?.nikahTimeline || NIKAH_TIMELINES[2]);
  const [bio, setBio] = useState(myProfile?.bio || "");
  const [partnerPreference, setPartnerPreference] = useState(myProfile?.partnerPreference || "");
  const [waliRelation, setWaliRelation] = useState(myProfile?.waliRelation || "Father");
  const [waliName, setWaliName] = useState(myProfile?.waliName || "");
  const [fatherOccupation, setFatherOccupation] = useState(myProfile?.fatherOccupation || FATHER_OCCUPATIONS[1]);
  const [contactPhone, setContactPhone] = useState(myProfile?.contactPhone || user?.phone || "");

  // ID Upload state
  const [docType, setDocType] = useState("Aadhaar");
  const [lastFour, setLastFour] = useState("");
  const [frontDoc, setFrontDoc] = useState<ValidatedIdDocument | null>(null);
  const [backDoc, setBackDoc] = useState<ValidatedIdDocument | null>(null);
  const [guardianDoc, setGuardianDoc] = useState<ValidatedIdDocument | null>(null);
  const [dpdpConsent, setDpdpConsent] = useState(false);

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [busy, setBusy] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await saveMyProfile({
        ...myProfile,
        fullName,
        gender,
        age: Number(age) || 26,
        height,
        maritalStatus,
        country,
        state,
        city,
        motherTongue,
        sect,
        religiousLevel,
        maslak,
        prayerHabit,
        quranLevel,
        hijabBeard,
        education,
        profession,
        income,
        nikahTimeline,
        bio,
        partnerPreference,
        waliRelation,
        waliName,
        fatherOccupation,
        contactPhone,
      });
      navigate("/profile");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-5 space-y-6">
      <div className="flex items-center justify-between">
        <button type="button" onClick={() => navigate(-1)} className="inline-flex items-center gap-1.5 text-sm font-semibold min-h-[44px]">
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>
        <h1 className="font-serif-display text-2xl font-bold">Edit Biodata & Verification</h1>
        <button
          type="button"
          onClick={() => setShowDeleteConfirm(true)}
          className="text-xs font-semibold text-[var(--q-error)] hover:underline"
        >
          Delete Account
        </button>
      </div>

      {/* Private ID Upload Section */}
      <section className="space-y-3">
        <IdDocumentUploadSection
          docType={docType}
          onDocTypeChange={setDocType}
          lastFourDigits={lastFour}
          onLastFourChange={setLastFour}
          frontDoc={frontDoc}
          onFrontDocSelected={setFrontDoc}
          backDoc={backDoc}
          onBackDocSelected={setBackDoc}
          guardianDoc={guardianDoc}
          onGuardianDocSelected={setGuardianDoc}
          dpdpConsent={dpdpConsent}
          onDpdpConsentChange={setDpdpConsent}
        />
        <button
          type="button"
          disabled={!frontDoc || !dpdpConsent}
          onClick={() =>
            uploadPrivateIdVerification({
              docType,
              lastFourDigits: lastFour,
              frontDoc,
              backDoc,
              guardianDoc,
              dpdpConsent,
              targetTier: guardianDoc ? "GOLD" : "BLUE",
            })
          }
          className="px-5 py-2.5 rounded-xl bg-[var(--q-primary)] text-white text-xs font-semibold disabled:opacity-50 min-h-[44px]"
        >
          Submit ID to Verification Queue
        </button>
      </section>

      <form onSubmit={handleSave} className="rounded-3xl border border-[var(--q-outline)] bg-[var(--q-surface)] p-6 space-y-4">
        <h2 className="font-serif-display text-xl font-bold">Profile Information</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold mb-1">Full Name</label>
            <input type="text" required value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] px-3 py-2.5 text-sm min-h-[44px]" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Role</label>
            <select value={gender} onChange={(e) => setGender(e.target.value as ProfileGender)} className="w-full rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] px-3 py-2.5 text-sm min-h-[44px]">
              <option value="FEMALE">Bride (Female)</option>
              <option value="MALE">Groom (Male)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Age (18–75)</label>
            <input type="number" min={18} max={75} value={age} onChange={(e) => setAge(e.target.value)} className="w-full rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] px-3 py-2.5 text-sm min-h-[44px]" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Height</label>
            <select value={height} onChange={(e) => setHeight(e.target.value)} className="w-full rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] px-3 py-2.5 text-sm min-h-[44px]">
              {HEIGHT_OPTIONS.map((h) => <option key={h} value={h}>{h}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Marital Status</label>
            <select value={maritalStatus} onChange={(e) => setMaritalStatus(e.target.value)} className="w-full rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] px-3 py-2.5 text-sm min-h-[44px]">
              {MARITAL_STATUSES.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Mother Tongue</label>
            <select value={motherTongue} onChange={(e) => setMotherTongue(e.target.value)} className="w-full rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] px-3 py-2.5 text-sm min-h-[44px]">
              {MOTHER_TONGUES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
        </div>

        <SearchableLocationFields
          country={country}
          state={state}
          city={city}
          onCountryChange={setCountry}
          onStateChange={setState}
          onCityChange={setCity}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold mb-1">Sect</label>
            <select value={sect} onChange={(e) => setSect(e.target.value)} className="w-full rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] px-3 py-2.5 text-sm min-h-[44px]">
              {SECTS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Religious Level</label>
            <select value={religiousLevel} onChange={(e) => setReligiousLevel(e.target.value)} className="w-full rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] px-3 py-2.5 text-sm min-h-[44px]">
              {RELIGIOUS_LEVELS.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Maslak</label>
            <select value={maslak} onChange={(e) => setMaslak(e.target.value)} className="w-full rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] px-3 py-2.5 text-sm min-h-[44px]">
              {MASLAK_OPTIONS.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Salah Commitment</label>
            <select value={prayerHabit} onChange={(e) => setPrayerHabit(e.target.value)} className="w-full rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] px-3 py-2.5 text-sm min-h-[44px]">
              {NAMAZ_OPTIONS.map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Quran Level</label>
            <select value={quranLevel} onChange={(e) => setQuranLevel(e.target.value)} className="w-full rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] px-3 py-2.5 text-sm min-h-[44px]">
              {QURAN_LEVELS.map((q) => <option key={q} value={q}>{q}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Hijab / Modesty</label>
            <select value={hijabBeard} onChange={(e) => setHijabBeard(e.target.value)} className="w-full rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] px-3 py-2.5 text-sm min-h-[44px]">
              {HIJAB_OPTIONS.map((h) => <option key={h} value={h}>{h}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Education Level</label>
            <select value={education} onChange={(e) => setEducation(e.target.value)} className="w-full rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] px-3 py-2.5 text-sm min-h-[44px]">
              {EDUCATION_LEVELS.map((ed) => <option key={ed} value={ed}>{ed}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Profession</label>
            <input type="text" value={profession} onChange={(e) => setProfession(e.target.value)} className="w-full rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] px-3 py-2.5 text-sm min-h-[44px]" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Annual Income</label>
            <select value={income} onChange={(e) => setIncome(e.target.value)} className="w-full rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] px-3 py-2.5 text-sm min-h-[44px]">
              {INCOME_BRACKETS.map((inc) => <option key={inc} value={inc}>{inc}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Nikah Timeline</label>
            <select value={nikahTimeline} onChange={(e) => setNikahTimeline(e.target.value)} className="w-full rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] px-3 py-2.5 text-sm min-h-[44px]">
              {NIKAH_TIMELINES.map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Wali Relation</label>
            <select value={waliRelation} onChange={(e) => setWaliRelation(e.target.value)} className="w-full rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] px-3 py-2.5 text-sm min-h-[44px]">
              {WALI_RELATIONS.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Wali / Guardian Name</label>
            <input type="text" value={waliName} onChange={(e) => setWaliName(e.target.value)} className="w-full rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] px-3 py-2.5 text-sm min-h-[44px]" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Father's Occupation</label>
            <select value={fatherOccupation} onChange={(e) => setFatherOccupation(e.target.value)} className="w-full rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] px-3 py-2.5 text-sm min-h-[44px]">
              {FATHER_OCCUPATIONS.map((f) => <option key={f} value={f}>{f}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Private Contact Phone</label>
            <input type="tel" value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} className="w-full rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] px-3 py-2.5 text-sm min-h-[44px]" />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1">About You</label>
          <textarea rows={3} value={bio} onChange={(e) => setBio(e.target.value)} className="w-full rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] p-3 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Partner Preference</label>
          <textarea rows={3} value={partnerPreference} onChange={(e) => setPartnerPreference(e.target.value)} className="w-full rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] p-3 text-sm" />
        </div>

        <button
          type="submit"
          disabled={busy}
          className="px-6 py-3 rounded-xl bg-[var(--q-primary)] text-white text-sm font-semibold min-h-[48px]"
        >
          {busy ? "Saving..." : "Save Profile Changes"}
        </button>
      </form>

      {showDeleteConfirm && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl bg-[var(--q-surface)] border border-[var(--q-outline)] p-6 space-y-4">
            <h3 className="font-serif-display text-xl font-bold">Delete Qabiltoo Account?</h3>
            <p className="text-xs text-[var(--q-on-surface-variant)]">
              This permanently removes your profile, proposals, and private ID verification data.
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={async () => {
                  setShowDeleteConfirm(false);
                  await deleteAccount();
                  navigate("/");
                }}
                className="flex-1 py-2.5 rounded-xl bg-[var(--q-error)] text-white text-xs font-semibold min-h-[44px]"
              >
                Delete Account
              </button>
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(false)}
                className="px-4 py-2.5 rounded-xl border border-[var(--q-outline)] text-xs font-semibold min-h-[44px]"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function MatchesPage() {
  useDocumentMeta({
    title: "Proposals, Photo Requests & Mutual Matches — Qabiltoo",
    description: "Review incoming proposals, approve photo requests, and open Halal Chat with mutual matches.",
    noindex: true,
  });

  const navigate = useNavigate();
  const {
    profiles,
    proposals,
    photoRequests,
    pendingIncomingPhotoRequests,
    shortlistedIds,
    mutualMatchIds,
    respondProposal,
    respondToPhotoRequest,
  } = useQabiltoo();

  const findProfile = (id: string) => profiles.find((p) => p.id === id);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-5 space-y-6">
      <h1 className="font-serif-display text-2xl font-bold">Matches, Proposals & Photo Access</h1>

      {/* Incoming Proposals */}
      <section className="space-y-3">
        <h2 className="font-serif-display text-lg font-bold">Proposals ({proposals.length})</h2>
        {proposals.length === 0 ? (
          <div className="rounded-2xl border border-[var(--q-outline)] bg-[var(--q-surface)] p-5 text-xs text-[var(--q-on-surface-variant)]">
            No proposals sent or received yet. Explore profiles in Discover to begin.
          </div>
        ) : (
          <div className="space-y-3">
            {proposals.map((prop) => {
              const p = findProfile(prop.profileId);
              if (!p) return null;
              return (
                <div
                  key={prop.id}
                  className="rounded-2xl border border-[var(--q-outline)] bg-[var(--q-surface)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => navigate(`/profiles/${p.id}`)}
                        className="font-serif-display font-bold text-base hover:underline"
                      >
                        {p.displayName}, {p.age}
                      </button>
                      <VerificationBadgeChip tier={p.tier} />
                      <span className="px-2 py-0.5 rounded-full bg-[var(--q-surface-variant)] text-[11px] font-semibold">
                        {prop.status}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--q-on-surface-variant)]">
                      {p.city}, {p.country} · {prop.incoming ? "Incoming" : "Sent"}
                    </p>
                    {prop.note && <p className="text-xs italic text-[var(--q-on-surface)]">“{prop.note}”</p>}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {prop.incoming && prop.status === "PENDING" && (
                      <>
                        <button
                          type="button"
                          onClick={() => respondProposal(prop.id, true)}
                          className="px-4 py-2 rounded-xl bg-[var(--q-primary)] text-white text-xs font-semibold min-h-[40px]"
                        >
                          Accept & Unlock
                        </button>
                        <button
                          type="button"
                          onClick={() => respondProposal(prop.id, false)}
                          className="px-4 py-2 rounded-xl border border-[var(--q-outline)] text-xs font-semibold min-h-[40px]"
                        >
                          Decline
                        </button>
                      </>
                    )}
                    {prop.status === "ACCEPTED" && (
                      <button
                        type="button"
                        onClick={() => navigate(`/chat/${p.id}`)}
                        className="px-4 py-2 rounded-xl bg-[#5B73E8] text-white text-xs font-semibold min-h-[40px]"
                      >
                        Photos Unlocked · Open Halal Chat
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Incoming Photo Requests */}
      <section className="space-y-3">
        <h2 className="font-serif-display text-lg font-bold">
          Photo Access Requests ({pendingIncomingPhotoRequests.length} Pending)
        </h2>
        {photoRequests.length === 0 ? (
          <p className="text-xs text-[var(--q-on-surface-variant)]">No photo access requests yet.</p>
        ) : (
          <div className="space-y-2.5">
            {photoRequests.map((req) => (
              <div
                key={req.id}
                className="rounded-2xl border border-[var(--q-outline)] bg-[var(--q-surface)] p-4 flex items-center justify-between gap-3"
              >
                <div>
                  <p className="text-sm font-semibold">
                    {req.requesterName} → {req.targetName}
                  </p>
                  <p className="text-xs text-[var(--q-on-surface-variant)]">Status: {req.status}</p>
                </div>
                {req.status === "PENDING" && (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => respondToPhotoRequest(req.id, "ACCEPTED")}
                      className="px-3.5 py-2 rounded-xl bg-[var(--q-primary)] text-white text-xs font-semibold min-h-[38px]"
                    >
                      Accept
                    </button>
                    <button
                      type="button"
                      onClick={() => respondToPhotoRequest(req.id, "DECLINED")}
                      className="px-3.5 py-2 rounded-xl border border-[var(--q-outline)] text-xs font-semibold min-h-[38px]"
                    >
                      Decline
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Shortlisted & Mutual Matches Summary */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-[var(--q-outline)] bg-[var(--q-surface)] p-4 space-y-2">
          <h3 className="font-serif-display text-base font-bold">Mutual Matches ({mutualMatchIds.size})</h3>
          {Array.from(mutualMatchIds).map((id) => {
            const p = findProfile(id);
            return p ? (
              <div key={id} className="flex items-center justify-between text-xs py-1">
                <span className="font-semibold">{p.displayName}</span>
                <button type="button" onClick={() => navigate(`/chat/${p.id}`)} className="text-[var(--q-primary)] font-semibold">
                  Chat →
                </button>
              </div>
            ) : null;
          })}
        </div>
        <div className="rounded-2xl border border-[var(--q-outline)] bg-[var(--q-surface)] p-4 space-y-2">
          <h3 className="font-serif-display text-base font-bold">Shortlisted ({shortlistedIds.size})</h3>
          {Array.from(shortlistedIds).map((id) => {
            const p = findProfile(id);
            return p ? (
              <div key={id} className="flex items-center justify-between text-xs py-1">
                <span className="font-semibold">{p.displayName}</span>
                <button type="button" onClick={() => navigate(`/profiles/${p.id}`)} className="text-[var(--q-primary)] font-semibold">
                  View →
                </button>
              </div>
            ) : null;
          })}
        </div>
      </section>
    </div>
  );
}

export function HalalChatPage() {
  useDocumentMeta({
    title: "Halal Chat & Wali Mode — Qabiltoo",
    description: "Dignified family-first matrimonial chat with optional Guardian-Aware Mode.",
    noindex: true,
  });

  const { profileId } = useParams();
  const navigate = useNavigate();
  const {
    profiles,
    mutualMatchIds,
    proposals,
    messagesByOtherUid,
    waliChaperoneByOtherUid,
    sendChatMessage,
    toggleWaliChaperone,
  } = useQabiltoo();

  const chatPartners = profiles.filter(
    (p) =>
      mutualMatchIds.has(p.id) ||
      Boolean(messagesByOtherUid[p.id]?.length) ||
      proposals.some((pr) => pr.profileId === p.id) ||
      p.id === profileId,
  );

  const activeId = profileId || chatPartners[0]?.id || "";
  const activeProfile = profiles.find((p) => p.id === activeId);
  const thread = messagesByOtherUid[activeId] || [];
  const waliEnabled = waliChaperoneByOtherUid[activeId] ?? true;

  const [draft, setDraft] = useState("");
  const [showAdabBanner, setShowAdabBanner] = useState(true);

  if (chatPartners.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 text-center space-y-4">
        <Users className="w-10 h-10 mx-auto text-[var(--q-primary)]" />
        <h1 className="font-serif-display text-2xl font-bold">Halal Chat Opens With Mutual Matches</h1>
        <p className="text-sm text-[var(--q-on-surface-variant)]">
          Send or accept a proposal first so conversations begin respectfully with clear Nikah intention.
        </p>
        <button
          type="button"
          onClick={() => navigate("/matches")}
          className="px-5 py-2.5 rounded-xl bg-[var(--q-primary)] text-white text-sm font-semibold min-h-[44px]"
        >
          View Proposals
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 space-y-4">
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {chatPartners.map((partner) => (
          <button
            key={partner.id}
            type="button"
            onClick={() => navigate(`/chat/${partner.id}`)}
            className={`px-4 py-2 rounded-full text-xs font-semibold border whitespace-nowrap min-h-[40px] ${
              partner.id === activeId
                ? "bg-[var(--q-primary)] text-white border-[var(--q-primary)]"
                : "bg-[var(--q-surface)] border-[var(--q-outline)]"
            }`}
          >
            {partner.displayName}
          </button>
        ))}
      </div>

      {activeProfile && (
        <div className="rounded-3xl border border-[var(--q-outline)] bg-[var(--q-surface)] overflow-hidden flex flex-col min-h-[540px]">
          {/* Chat Header + Guardian-Aware Mode Toggle */}
          <div className="px-5 py-3.5 border-b border-[var(--q-outline)] flex flex-wrap items-center justify-between gap-3">
            <div>
              <button
                type="button"
                onClick={() => navigate(`/profiles/${activeProfile.id}`)}
                className="font-serif-display text-lg font-bold hover:underline"
              >
                {activeProfile.displayName}, {activeProfile.age}
              </button>
              <p className="text-xs text-[var(--q-on-surface-variant)]">
                {waliEnabled
                  ? `Wali (${activeProfile.waliName || "Guardian"}) included in transcript`
                  : "Private 1-on-1 Nikah introduction"}
              </p>
            </div>

            <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-semibold bg-[var(--q-surface-variant)]/70 px-3 py-2 rounded-xl min-h-[40px]">
              <ShieldCheck className="w-4 h-4 text-[var(--q-primary)]" />
              <span>Guardian-Aware Mode</span>
              <input
                type="checkbox"
                checked={waliEnabled}
                onChange={() => toggleWaliChaperone(activeProfile.id)}
                className="accent-[#0B5345]"
              />
            </label>
          </div>

          {showAdabBanner && (
            <div className="bg-[var(--q-primary-container)]/50 px-5 py-2.5 text-xs flex items-center justify-between gap-2">
              <span>
                Adab Reminder: Speak as you would in front of your elders. Keep conversations purposeful for Nikah.
              </span>
              <button type="button" onClick={() => setShowAdabBanner(false)} aria-label="Dismiss reminder">
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Messages */}
          <div className="flex-1 p-5 space-y-3 overflow-y-auto">
            {thread.length === 0 ? (
              <div className="space-y-3 pt-4">
                <p className="text-xs font-semibold text-[var(--q-on-surface-variant)]">
                  Begin with a respectful Salaam or tap an icebreaker:
                </p>
                <div className="flex flex-wrap gap-2">
                  {CHAT_ICEBREAKERS.map((ice) => (
                    <button
                      key={ice}
                      type="button"
                      onClick={() => sendChatMessage(activeProfile.id, ice)}
                      className="text-left text-xs px-3.5 py-2 rounded-xl border border-[var(--q-gold)]/60 bg-[var(--q-bg)] hover:border-[var(--q-primary)]"
                    >
                      {ice}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              thread.map((msg) => (
                <div key={msg.id} className={`flex flex-col ${msg.fromMe ? "items-end" : "items-start"}`}>
                  <div
                    className={`max-w-md rounded-2xl px-4 py-2.5 text-sm ${
                      msg.fromMe
                        ? "bg-[var(--q-primary)] text-white"
                        : "bg-[var(--q-surface-variant)] text-[var(--q-on-surface)]"
                    }`}
                  >
                    <p>{msg.text}</p>
                  </div>
                  <span className="text-[10px] text-[var(--q-on-surface-variant)] mt-1 px-1">
                    {msg.senderName} · {msg.timestamp} {msg.waliVisible ? "· Wali-aware" : ""}
                  </span>
                </div>
              ))
            )}
          </div>

          {/* Composer */}
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!draft.trim()) return;
              const txt = draft.trim();
              setDraft("");
              await sendChatMessage(activeProfile.id, txt);
            }}
            className="p-4 border-t border-[var(--q-outline)] flex gap-2"
          >
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Write a respectful message..."
              className="flex-1 rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] px-4 py-2.5 text-sm min-h-[44px]"
            />
            <button
              type="submit"
              aria-label="Send message"
              className="px-4 py-2.5 rounded-xl bg-[var(--q-primary)] text-white inline-flex items-center justify-center min-h-[44px]"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
