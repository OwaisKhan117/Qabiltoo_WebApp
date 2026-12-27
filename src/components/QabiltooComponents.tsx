import React, { useMemo, useState } from "react";
import {
  Award,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Lock,
  Phone,
  Plus,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import {
  GUIDANCE_PHONE_DISPLAY,
  GUIDANCE_PHONE_E164,
  MEMBERSHIP_SECTIONS,
  PHOTO_PRIVACY_OPTIONS,
  PROFILE_PHOTO_URLS,
  WORLD_COUNTRIES,
  formatInr,
} from "../data/qabiltooData";
import type {
  MemberProfile,
  MembershipPlan,
  PhotoRequestItem,
  ProfileCreatedBy,
  ProfileGender,
  VerificationTier,
} from "../types/qabiltoo";

export function QabiltooBrandWordmark({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const imgSize = size === "lg" ? "w-10 h-10" : size === "sm" ? "w-7 h-7" : "w-8 h-8";
  const textSize = size === "lg" ? "text-2xl" : size === "sm" ? "text-lg" : "text-xl";
  return (
    <span className="inline-flex items-center gap-2.5 shrink-0 whitespace-nowrap">
      <img
        src="/assets/aistudio/WhatsApp_Image_2026-12-22_at_5.45.22_PM_f68b000a.jpeg"
        alt="Qabiltoo geometric emblem"
        className={`${imgSize} rounded-lg object-cover bg-white border border-[var(--q-gold)]/40`}
        referrerPolicy="no-referrer"
      />
      <span className={`font-serif-display font-bold tracking-tight text-[var(--q-primary)] ${textSize}`}>
        Qabiltoo
      </span>
    </span>
  );
}

export function IslamicGeometricPattern({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={`pointer-events-none select-none opacity-[0.07] dark:opacity-[0.1] ${className}`}
      viewBox="0 0 200 200"
      fill="none"
    >
      <defs>
        <pattern id="qabiltoo-star" width="40" height="40" patternUnits="userSpaceOnUse">
          <path
            d="M20 2 L24 16 L38 20 L24 24 L20 38 L16 24 L2 20 L16 16 Z"
            stroke="currentColor"
            strokeWidth="0.9"
          />
          <circle cx="20" cy="20" r="5" stroke="currentColor" strokeWidth="0.7" />
        </pattern>
      </defs>
      <rect width="200" height="200" fill="url(#qabiltoo-star)" />
    </svg>
  );
}

export function VerificationBadgeChip({ tier }: { tier: VerificationTier }) {
  const styles =
    tier === "GOLD"
      ? {
          fg: "text-[var(--q-tier-gold-fg)]",
          bg: "bg-[var(--q-tier-gold-bg)]",
          label: "Elite Verified",
          Icon: Award,
        }
      : tier === "GREEN"
        ? {
            fg: "text-[var(--q-tier-green-fg)]",
            bg: "bg-[var(--q-tier-green-bg)]",
            label: "Verified & Active",
            Icon: ShieldCheck,
          }
        : {
            fg: "text-[var(--q-tier-blue-fg)]",
            bg: "bg-[var(--q-tier-blue-bg)]",
            label: "ID Verified",
            Icon: CheckCircle2,
          };
  const Icon = styles.Icon;
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${styles.bg} ${styles.fg}`}
    >
      <Icon className="w-3.5 h-3.5" />
      <span>{styles.label}</span>
    </span>
  );
}

export function ProfileManagementBadge({
  createdBy,
  waliRelation,
}: {
  createdBy: ProfileCreatedBy;
  waliRelation?: string;
}) {
  const isFamily = createdBy !== "SELF";
  const label = isFamily
    ? waliRelation && waliRelation !== "Self"
      ? `Managed by Family · ${waliRelation}`
      : "Managed by Family"
    : "Self Managed";
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-[var(--q-surface-variant)] text-[var(--q-on-surface-variant)] whitespace-nowrap">
      {isFamily ? <Users className="w-3.5 h-3.5" /> : <UserCheck className="w-3.5 h-3.5" />}
      <span>{label}</span>
    </span>
  );
}

export function GenderRoleBadge({ gender }: { gender: ProfileGender }) {
  return (
    <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-[var(--q-primary-container)] text-[var(--q-on-primary-container)] whitespace-nowrap">
      {gender === "FEMALE" ? "Bride" : "Groom"}
    </span>
  );
}

export function TrustScorePill({ score }: { score: number }) {
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold tabular-nums bg-[var(--q-secondary-container)] text-[var(--q-on-secondary-container)] whitespace-nowrap">
      <ShieldCheck className="w-3.5 h-3.5 text-[var(--q-secondary)]" />
      <span>Trust {score}%</span>
    </span>
  );
}

export function resolveProfilePhotoSources(profile: MemberProfile): string[] {
  const out: string[] = [];
  for (const item of profile.photoGallery || []) {
    if (item) out.push(item);
  }
  if (out.length === 0 && profile.photoKey && PROFILE_PHOTO_URLS[profile.photoKey]) {
    out.push(PROFILE_PHOTO_URLS[profile.photoKey]);
  }
  return out;
}

export function PrivacyAvatarCard({
  profile,
  unlocked,
  className = "h-56",
  onClick,
}: {
  profile: MemberProfile;
  unlocked: boolean;
  className?: string;
  onClick?: () => void;
}) {
  const sources = resolveProfilePhotoSources(profile);
  const primarySrc = sources[0];

  return (
    <div
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onClick={onClick}
      onKeyDown={onClick ? (e) => e.key === "Enter" && onClick() : undefined}
      className={`relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0B5345] via-[#146C5B] to-[#073B31] flex items-center justify-center ${
        onClick ? "cursor-pointer" : ""
      } ${className}`}
    >
      {primarySrc ? (
        <img
          src={primarySrc}
          alt={unlocked ? `${profile.displayName} portrait` : "Privacy-locked member photograph"}
          referrerPolicy="no-referrer"
          className={`w-full h-full object-cover object-top transition duration-300 ${
            unlocked ? "" : "blur-xl scale-110 opacity-75"
          }`}
        />
      ) : (
        <div className="flex flex-col items-center justify-center text-white/90">
          <span className="font-serif-display text-4xl font-bold">{profile.initials}</span>
        </div>
      )}

      {!unlocked && (
        <div className="absolute inset-0 bg-[#073B31]/45 backdrop-blur-[2px] flex flex-col items-center justify-center px-4 text-center text-white">
          <div className="w-10 h-10 rounded-full bg-white/15 border border-[#D4AF37]/60 flex items-center justify-center mb-2">
            <Lock className="w-5 h-5 text-[#D4AF37]" />
          </div>
          <p className="text-xs font-semibold tracking-wide">Privacy Protected</p>
          <p className="text-[11px] text-white/80 mt-0.5">
            Revealed upon mutual match or photo approval
          </p>
        </div>
      )}
    </div>
  );
}

export function CallForGuidanceCard() {
  return (
    <div className="rounded-2xl border border-[var(--q-outline)] bg-[var(--q-surface)] p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--q-secondary)]">
          Family Guidance Desk
        </p>
        <h3 className="font-serif-display text-lg font-semibold text-[var(--q-on-surface)] mt-0.5">
          Need help for your family or elders?
        </h3>
        <p className="text-sm text-[var(--q-on-surface-variant)] mt-1">
          Speak directly with Qabiltoo support ({GUIDANCE_PHONE_DISPLAY}) for assisted matchmaking or verification.
        </p>
      </div>
      <a
        href={`tel:${GUIDANCE_PHONE_E164}`}
        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--q-primary)] text-[var(--q-on-primary)] text-sm font-semibold whitespace-nowrap shrink-0 hover:opacity-95 transition min-h-[44px]"
      >
        <Phone className="w-4 h-4" />
        <span>Call {GUIDANCE_PHONE_DISPLAY}</span>
      </a>
    </div>
  );
}

export function SearchableLocationFields({
  country,
  state,
  city,
  onCountryChange,
  onStateChange,
  onCityChange,
}: {
  country: string;
  state: string;
  city: string;
  onCountryChange: (c: string) => void;
  onStateChange: (s: string) => void;
  onCityChange: (c: string) => void;
}) {
  const countryObj = useMemo(
    () => WORLD_COUNTRIES.find((c) => c.name === country) || WORLD_COUNTRIES[0],
    [country],
  );
  const states = Object.keys(countryObj.statesAndCities);
  const cities = countryObj.statesAndCities[state] || [];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
      <div>
        <label className="block text-xs font-semibold text-[var(--q-on-surface-variant)] mb-1">
          Country *
        </label>
        <select
          value={country}
          onChange={(e) => {
            const nextCountry = e.target.value;
            onCountryChange(nextCountry);
            const nextObj = WORLD_COUNTRIES.find((c) => c.name === nextCountry);
            const firstState = nextObj ? Object.keys(nextObj.statesAndCities)[0] || "" : "";
            onStateChange(firstState);
            const firstCity = nextObj && firstState ? nextObj.statesAndCities[firstState]?.[0] || "" : "";
            onCityChange(firstCity);
          }}
          className="w-full rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] px-3 py-2.5 text-sm text-[var(--q-on-surface)] min-h-[44px]"
        >
          {WORLD_COUNTRIES.map((c) => (
            <option key={c.name} value={c.name}>
              {c.flag} {c.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-semibold text-[var(--q-on-surface-variant)] mb-1">
          Region / State *
        </label>
        <select
          value={states.includes(state) ? state : ""}
          onChange={(e) => {
            const nextState = e.target.value;
            onStateChange(nextState);
            const firstCity = countryObj.statesAndCities[nextState]?.[0] || "";
            onCityChange(firstCity);
          }}
          className="w-full rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] px-3 py-2.5 text-sm text-[var(--q-on-surface)] min-h-[44px]"
        >
          <option value="">Select state / region</option>
          {states.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-semibold text-[var(--q-on-surface-variant)] mb-1">
          City *
        </label>
        {cities.length > 0 ? (
          <select
            value={cities.includes(city) ? city : "__other"}
            onChange={(e) => {
              if (e.target.value !== "__other") onCityChange(e.target.value);
            }}
            className="w-full rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] px-3 py-2.5 text-sm text-[var(--q-on-surface)] min-h-[44px]"
          >
            <option value="">Select city</option>
            {cities.map((ct) => (
              <option key={ct} value={ct}>
                {ct}
              </option>
            ))}
            <option value="__other">Other city</option>
          </select>
        ) : (
          <input
            type="text"
            value={city}
            onChange={(e) => onCityChange(e.target.value)}
            placeholder="Enter city"
            className="w-full rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] px-3 py-2.5 text-sm text-[var(--q-on-surface)] min-h-[44px]"
          />
        )}
      </div>
    </div>
  );
}

export async function compressImageToDataUri(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const maxDim = 480;
  const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
  const w = Math.max(1, Math.round(bitmap.width * scale));
  const h = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unsupported");
  ctx.drawImage(bitmap, 0, 0, w, h);
  bitmap.close();
  let quality = 0.76;
  let dataUri = canvas.toDataURL("image/jpeg", quality);
  while (dataUri.length > 60_000 && quality >= 0.36) {
    quality -= 0.12;
    dataUri = canvas.toDataURL("image/jpeg", quality);
  }
  return dataUri;
}

export function MultiPhotoGalleryManager({
  photos,
  photoPrivacy,
  onChangePhotos,
  onChangePrivacy,
}: {
  photos: string[];
  photoPrivacy: string;
  onChangePhotos: (next: string[]) => void;
  onChangePrivacy: (privacy: string) => void;
}) {
  const [uploading, setUploading] = useState(false);

  const handleFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).slice(0, 3 - photos.length);
    if (files.length === 0) return;
    setUploading(true);
    try {
      const encoded = await Promise.all(files.map(compressImageToDataUri));
      onChangePhotos([...photos, ...encoded].slice(0, 3));
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold text-[var(--q-on-surface)]">
            Profile Photos ({photos.length}/3)
          </p>
          <p className="text-xs text-[var(--q-on-surface-variant)]">
            Upload 2–3 modest photos. Compressed privately before saving.
          </p>
        </div>
        {photos.length < 3 && (
          <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--q-primary)] text-[var(--q-on-primary)] text-xs font-semibold cursor-pointer min-h-[40px]">
            <Plus className="w-4 h-4" />
            <span>{uploading ? "Processing..." : "Add Photos"}</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              onChange={handleFiles}
              className="hidden"
            />
          </label>
        )}
      </div>

      {photos.length > 0 && (
        <div className="grid grid-cols-3 gap-3">
          {photos.map((src, idx) => (
            <div key={idx} className="relative aspect-square rounded-xl overflow-hidden border border-[var(--q-outline)]">
              <img src={src} alt={`Member photo ${idx + 1}`} className="w-full h-full object-cover" />
              <button
                type="button"
                aria-label={`Remove photo ${idx + 1}`}
                onClick={() => onChangePhotos(photos.filter((_, i) => i !== idx))}
                className="absolute top-1.5 right-1.5 w-7 h-7 rounded-full bg-black/70 text-white flex items-center justify-center hover:bg-black"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="space-y-2">
        <p className="text-xs font-semibold text-[var(--q-on-surface-variant)]">Photo Privacy Control</p>
        {PHOTO_PRIVACY_OPTIONS.map((opt) => (
          <label
            key={opt.value}
            className={`flex items-start gap-2.5 p-3 rounded-xl border cursor-pointer transition ${
              photoPrivacy === opt.value
                ? "border-[var(--q-primary)] bg-[var(--q-primary-container)]/40"
                : "border-[var(--q-outline)] bg-[var(--q-surface)]"
            }`}
          >
            <input
              type="radio"
              name="photoPrivacy"
              checked={photoPrivacy === opt.value}
              onChange={() => onChangePrivacy(opt.value)}
              className="mt-1 accent-[#0B5345]"
            />
            <span className="text-xs text-[var(--q-on-surface)]">{opt.label}</span>
          </label>
        ))}
      </div>
    </div>
  );
}

export function PhotoLightboxDialog({
  profile,
  unlocked,
  outgoingRequest,
  onRequestPhoto,
  onClose,
}: {
  profile: MemberProfile;
  unlocked: boolean;
  outgoingRequest?: PhotoRequestItem;
  onRequestPhoto: () => void;
  onClose: () => void;
}) {
  const sources = resolveProfilePhotoSources(profile);
  const [index, setIndex] = useState(0);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${profile.displayName} photos`}
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="relative w-full max-w-lg rounded-3xl bg-[var(--q-surface)] border border-[var(--q-outline)] overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[var(--q-outline)]">
          <div>
            <p className="font-serif-display font-semibold text-[var(--q-on-surface)]">{profile.displayName}</p>
            <p className="text-xs text-[var(--q-on-surface-variant)]">
              {unlocked ? "Photos Unlocked" : "Privacy-Protected Portrait"}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close lightbox"
            className="w-10 h-10 rounded-full hover:bg-[var(--q-surface-variant)] flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="relative h-80 sm:h-96 bg-[#073B31] flex items-center justify-center">
          {sources[index] ? (
            <img
              src={sources[index]}
              alt={unlocked ? `${profile.displayName} photo ${index + 1}` : "Locked member photo"}
              className={`w-full h-full object-cover ${unlocked ? "" : "blur-2xl scale-110 opacity-70"}`}
            />
          ) : (
            <span className="font-serif-display text-5xl text-white">{profile.initials}</span>
          )}

          {!unlocked && (
            <div className="absolute inset-0 bg-black/45 flex flex-col items-center justify-center p-6 text-center text-white">
              <Lock className="w-8 h-8 text-[#D4AF37] mb-3" />
              <p className="font-serif-display text-lg font-semibold">Photos blurred until approved</p>
              <p className="text-xs text-white/80 mt-1 max-w-xs">
                Send a respectful photo request or accept a mutual proposal to unlock clear photos.
              </p>
              <button
                type="button"
                disabled={outgoingRequest?.status === "PENDING"}
                onClick={onRequestPhoto}
                className="mt-4 px-5 py-2.5 rounded-xl bg-[#D4AF37] text-[#332500] text-sm font-bold disabled:opacity-60 min-h-[44px]"
              >
                {outgoingRequest?.status === "PENDING" ? "Photo Request Pending" : "Request Photo Access"}
              </button>
            </div>
          )}

          {unlocked && sources.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous photo"
                onClick={() => setIndex((i) => (i - 1 + sources.length) % sources.length)}
                className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 text-white flex items-center justify-center"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                aria-label="Next photo"
                onClick={() => setIndex((i) => (i + 1) % sources.length)}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 text-white flex items-center justify-center"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export function ProposalSent3DCelebrationOverlay({
  memberDisplayName,
  onDismiss,
}: {
  memberDisplayName: string;
  onDismiss: () => void;
}) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Proposal Sent"
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="w-full max-w-md rounded-3xl bg-[var(--q-surface)] border border-[var(--q-gold)]/50 p-6 text-center shadow-2xl animate-qabiltoo-seal">
        <div className="relative mx-auto w-28 h-28 rounded-full overflow-hidden border-2 border-[#D4AF37] shadow-lg animate-qabiltoo-orbit">
          <img
            src="/assets/qabiltoo/img_proposal_3d_seal_1797352371496.jpg"
            alt="Qabiltoo Royal Proposal Seal"
            className="w-full h-full object-cover"
          />
        </div>
        <p className="mt-4 text-xs font-semibold uppercase tracking-widest text-[var(--q-secondary)]">
          Bismillah · Proposal Delivered
        </p>
        <h3 className="font-serif-display text-2xl font-bold text-[var(--q-on-surface)] mt-1">
          Sent to {memberDisplayName}
        </h3>
        <p className="text-sm text-[var(--q-on-surface-variant)] mt-2">
          Your sincere introduction has been delivered respectfully to {memberDisplayName} and their family. May Allah place barakah in your search.
        </p>
        <button
          type="button"
          onClick={onDismiss}
          className="mt-5 w-full py-3 rounded-xl bg-[var(--q-primary)] text-[var(--q-on-primary)] font-semibold text-sm min-h-[44px]"
        >
          Alhamdulillah · Continue
        </button>
      </div>
    </div>
  );
}

export function UnlimitedUpgradeDialog({
  memberDisplayName,
  onDismiss,
  onTrackInterest,
  onPurchasePlan,
  onViewAllPlans,
}: {
  memberDisplayName: string | null;
  onDismiss: () => void;
  onTrackInterest: (plan: MembershipPlan) => void;
  onPurchasePlan: (plan: MembershipPlan) => void;
  onViewAllPlans: () => void;
}) {
  const featured = useMemo(
    () =>
      MEMBERSHIP_SECTIONS.flatMap((s) => s.plans).filter((p) =>
        ["silver-3m", "gold-3m", "silver-6m", "unlimited"].includes(p.id),
      ),
    [],
  );
  const [confirmPlan, setConfirmPlan] = useState<MembershipPlan | null>(null);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Unlock Unlimited Membership"
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="w-full max-w-lg rounded-3xl bg-[var(--q-surface)] border border-[var(--q-outline)] p-6 space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-[var(--q-secondary-container)] flex items-center justify-center text-[var(--q-secondary)]">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif-display text-xl font-bold text-[var(--q-on-surface)]">
                Unlock Contact Details
              </h3>
              <p className="text-xs text-[var(--q-on-surface-variant)]">
                {memberDisplayName
                  ? `Upgrade to reveal ${memberDisplayName}'s private contact & family phone.`
                  : "Choose a membership plan to unlock member contact details."}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Close upgrade modal"
            className="w-9 h-9 rounded-full hover:bg-[var(--q-surface-variant)] flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-2.5">
          {featured.map((plan) => (
            <div
              key={plan.id}
              className="rounded-2xl border border-[var(--q-outline)] p-3.5 flex items-center justify-between gap-3"
            >
              <div>
                <p className="text-sm font-bold text-[var(--q-on-surface)]">{plan.name}</p>
                <p className="text-xs text-[var(--q-on-surface-variant)]">
                  {plan.contactUnlocks} contact unlocks · {plan.duration}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onTrackInterest(plan);
                  setConfirmPlan(plan);
                }}
                className="px-3.5 py-2 rounded-xl bg-[var(--q-primary)] text-[var(--q-on-primary)] text-xs font-semibold tabular-nums whitespace-nowrap min-h-[40px]"
              >
                {formatInr(plan.priceInr)}
              </button>
            </div>
          ))}
        </div>

        {confirmPlan && (
          <div className="rounded-2xl bg-[var(--q-primary-container)]/50 border border-[var(--q-primary)]/30 p-4 space-y-2">
            <p className="text-sm font-semibold text-[var(--q-on-surface)]">
              Confirm {confirmPlan.name} ({formatInr(confirmPlan.priceInr)})
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => onPurchasePlan(confirmPlan)}
                className="flex-1 py-2.5 rounded-xl bg-[var(--q-primary)] text-[var(--q-on-primary)] text-xs font-bold min-h-[40px]"
              >
                Activate Plan
              </button>
              <button
                type="button"
                onClick={() => setConfirmPlan(null)}
                className="px-4 py-2.5 rounded-xl border border-[var(--q-outline)] text-xs font-semibold min-h-[40px]"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--q-outline)]">
          <a
            href={`tel:${GUIDANCE_PHONE_E164}`}
            className="text-xs font-semibold text-[var(--q-primary)] inline-flex items-center gap-1"
          >
            <Phone className="w-3.5 h-3.5" /> Call {GUIDANCE_PHONE_DISPLAY}
          </a>
          <button
            type="button"
            onClick={() => {
              onDismiss();
              onViewAllPlans();
            }}
            className="text-xs font-semibold text-[var(--q-secondary)] hover:underline"
          >
            View All Plans →
          </button>
        </div>
      </div>
    </div>
  );
}
