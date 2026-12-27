import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  Sparkles,
  User,
} from "lucide-react";
import { IdDocumentUploadSection } from "../components/IdDocumentUploadSection";
import {
  GenderRoleBadge,
  MultiPhotoGalleryManager,
  PrivacyAvatarCard,
  QabiltooBrandWordmark,
  SearchableLocationFields,
  VerificationBadgeChip,
} from "../components/QabiltooComponents";
import { useDocumentMeta, useQabiltoo } from "../context/QabiltooContext";
import {
  CASTE_OPTIONS,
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
  SECTS,
  WALI_RELATIONS,
  WORLD_COUNTRIES,
} from "../data/qabiltooData";
import type { ProfileCreatedBy, ProfileGender, ValidatedIdDocument } from "../types/qabiltoo";

type SignInTab = "PASSWORD" | "GMAIL" | "MOBILE";

export function AuthScreen({ initialMode = "signin" }: { initialMode?: "signin" | "signup" }) {
  useDocumentMeta({
    title: initialMode === "signup" ? "Create Free Profile — Qabiltoo" : "Sign In — Qabiltoo",
    description: "Sign in to Qabiltoo Matrimony with password, Gmail, or mobile OTP.",
    noindex: true,
  });

  const navigate = useNavigate();
  const {
    user,
    myProfile,
    signInWithPassword,
    signUpWithPassword,
    sendOtp,
    verifyOtp,
    startGoogleSignIn,
    forgotPassword,
    generateSecurePassword,
  } = useQabiltoo();

  const [tab, setTab] = useState<SignInTab>("PASSWORD");
  const [createAccountMode, setCreateAccountMode] = useState(initialMode === "signup");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);

  const [countryCode, setCountryCode] = useState("+91");
  const [mobileNumber, setMobileNumber] = useState("");
  const [activeE164, setActiveE164] = useState<string | null>(null);
  const [otpCode, setOtpCode] = useState("");
  const [devPreviewCode, setDevPreviewCode] = useState<string | null>(null);
  const [countdown, setCountdown] = useState(0);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [showForgot, setShowForgot] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");

  useEffect(() => {
    if (!user) return;
    if (!user.hasPasswordHash) {
      navigate("/set-password", { replace: true });
    } else if (!myProfile) {
      navigate("/onboarding", { replace: true });
    } else {
      navigate("/app", { replace: true });
    }
  }, [user, myProfile, navigate]);

  useEffect(() => {
    if (countdown <= 0) return;
    const t = setTimeout(() => setCountdown((c) => Math.max(0, c - 1)), 1000);
    return () => clearTimeout(t);
  }, [countdown]);

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setBusy(true);
    try {
      if (createAccountMode) {
        await signUpWithPassword(identifier, password, confirmPassword);
      } else {
        await signInWithPassword(identifier, password);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed.");
    } finally {
      setBusy(false);
    }
  };

  const handleSendOtp = async () => {
    setError(null);
    setInfo(null);
    setBusy(true);
    try {
      const res = await sendOtp(countryCode, mobileNumber);
      setActiveE164(res.e164);
      setCountdown(60);
      setDevPreviewCode(res.devPreviewCode || null);
      setInfo(res.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send SMS OTP.");
    } finally {
      setBusy(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeE164) return;
    setError(null);
    setBusy(true);
    try {
      await verifyOtp(activeE164, otpCode);
    } catch (err) {
      setError(err instanceof Error ? err.message : "OTP verification failed.");
    } finally {
      setBusy(false);
    }
  };

  const handleGeneratePassword = async () => {
    try {
      const pwd = await generateSecurePassword();
      setPassword(pwd);
      setConfirmPassword(pwd);
      setShowPwd(true);
      setInfo("Generated a strong random password — save it in your password manager.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not generate password.");
    }
  };

  const [adminPath, setAdminPath] = useState("/a3b1");
  useEffect(() => {
    fetch("/api/public/config")
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { adminPath?: string } | null) => {
        if (d?.adminPath) setAdminPath(d.adminPath);
      })
      .catch(() => {});
  }, []);

  return (
    <div className="min-h-screen bg-[var(--q-bg)] text-[var(--q-on-bg)] flex flex-col items-center justify-start px-4 py-6 sm:py-10">
      <div className="w-full max-w-lg space-y-5">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate("/")}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--q-on-surface)] hover:text-[var(--q-primary)] min-h-[44px]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Qabiltoo</span>
          </button>
          <button
            type="button"
            onClick={() => navigate(adminPath)}
            className="text-xs font-semibold text-[var(--q-secondary)] hover:underline"
          >
            Admin Login →
          </button>
        </div>

        {/* Hero Header */}
        <div className="relative overflow-hidden rounded-3xl bg-[#073B31] text-white p-6 border border-[#D4AF37]/40">
          <img
            src="/assets/qabiltoo/img_hero_nikah_1797078056871.jpg"
            alt="Qabiltoo Nikah Art"
            className="absolute inset-0 w-full h-full object-cover opacity-25"
          />
          <div className="relative space-y-2">
            <div className="flex items-center justify-between">
              <QabiltooBrandWordmark />
              <span className="px-3 py-1 rounded-full bg-[#D4AF37]/20 border border-[#D4AF37]/60 text-sm text-[#D4AF37]">
                نكاح
              </span>
            </div>
            <h1 className="font-serif-display text-2xl font-bold pt-1">
              {createAccountMode ? "Assalamu Alaikum — Create Your Free Account" : "Assalamu Alaikum — Sign in to Qabiltoo"}
            </h1>
            <p className="text-xs text-white/85">
              Sign in with your Mobile/Email Password, Gmail, or Mobile OTP.
            </p>
          </div>
        </div>

        {/* Tabs */}
        <div className="rounded-3xl border border-[var(--q-outline)] bg-[var(--q-surface)] p-5 sm:p-6 space-y-5">
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: "PASSWORD", label: "Password" },
                { id: "GMAIL", label: "Gmail" },
                { id: "MOBILE", label: "Mobile" },
              ] as { id: SignInTab; label: string }[]
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setTab(t.id);
                  setError(null);
                  setInfo(null);
                }}
                className={`py-2.5 rounded-xl text-xs font-semibold border transition min-h-[44px] ${
                  tab === t.id
                    ? "bg-[var(--q-primary)] text-[var(--q-on-primary)] border-[var(--q-primary)]"
                    : "bg-[var(--q-surface)] text-[var(--q-on-surface)] border-[var(--q-outline)]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {error && (
            <div className="rounded-xl bg-[var(--q-error-container)] text-[var(--q-on-error-container)] px-3.5 py-2.5 text-xs font-medium">
              {error}
            </div>
          )}
          {info && (
            <div className="rounded-xl bg-[var(--q-primary-container)] text-[var(--q-on-primary-container)] px-3.5 py-2.5 text-xs font-medium">
              {info}
            </div>
          )}

          {tab === "PASSWORD" && (
            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-serif-display text-lg font-bold">
                  {createAccountMode ? "Register with Email / Mobile" : "Sign in with Email or Mobile & Password"}
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setCreateAccountMode((m) => !m);
                    setError(null);
                  }}
                  className="text-xs font-semibold text-[var(--q-primary)] hover:underline whitespace-nowrap"
                >
                  {createAccountMode ? "Already registered? Sign In" : "New? Create Account"}
                </button>
              </div>
              <p className="text-xs text-[var(--q-on-surface-variant)]">
                Parents, guardians, or members can sign in with their registered mobile number or email and password (5-attempt lockout protection).
              </p>

              <div>
                <label className="block text-xs font-semibold text-[var(--q-on-surface-variant)] mb-1">
                  Mobile Number or Email
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[var(--q-on-surface-variant)] absolute left-3.5 top-3.5" />
                  <input
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="+919820451109 or name@gmail.com"
                    className="w-full rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] pl-10 pr-3.5 py-2.5 text-sm min-h-[44px]"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-[var(--q-on-surface-variant)]">
                    Password (min 8 characters)
                  </label>
                  {createAccountMode && (
                    <button
                      type="button"
                      onClick={handleGeneratePassword}
                      className="text-xs font-semibold text-[var(--q-secondary)] hover:underline inline-flex items-center gap-1"
                    >
                      <KeyRound className="w-3.5 h-3.5" /> Suggest strong password
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[var(--q-on-surface-variant)] absolute left-3.5 top-3.5" />
                  <input
                    type={showPwd ? "text" : "password"}
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value.slice(0, 128))}
                    className="w-full rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] pl-10 pr-11 py-2.5 text-sm min-h-[44px]"
                  />
                  <button
                    type="button"
                    aria-label={showPwd ? "Hide password" : "Show password"}
                    onClick={() => setShowPwd((s) => !s)}
                    className="absolute right-2 top-1.5 w-9 h-9 rounded-lg flex items-center justify-center text-[var(--q-on-surface-variant)]"
                  >
                    {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {createAccountMode && (
                <div>
                  <label className="block text-xs font-semibold text-[var(--q-on-surface-variant)] mb-1">
                    Confirm Password
                  </label>
                  <input
                    type={showPwd ? "text" : "password"}
                    required
                    minLength={8}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value.slice(0, 128))}
                    className="w-full rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] px-3.5 py-2.5 text-sm min-h-[44px]"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={busy}
                className="w-full py-3 rounded-xl bg-[var(--q-primary)] text-[var(--q-on-primary)] font-semibold text-sm disabled:opacity-60 min-h-[48px]"
              >
                {busy ? "Please wait..." : createAccountMode ? "Continue to 7-Step Profile Setup" : "Sign In"}
              </button>

              {!createAccountMode && (
                <div className="flex items-center justify-between text-xs pt-1">
                  <button
                    type="button"
                    onClick={() => setShowForgot(true)}
                    className="text-[var(--q-primary)] font-semibold hover:underline"
                  >
                    Forgot Password?
                  </button>
                  <span className="text-[var(--q-on-surface-variant)]">
                    Protected by 5-attempt lockout
                  </span>
                </div>
              )}
            </form>
          )}

          {tab === "GMAIL" && (
            <div className="space-y-4">
              <h2 className="font-serif-display text-lg font-bold">Continue with Google Account</h2>
              <p className="text-xs text-[var(--q-on-surface-variant)]">
                Secure OAuth sign-in for members and guardians. You can set an optional account password right after.
              </p>
              <button
                type="button"
                onClick={async () => {
                  setError(null);
                  try {
                    await startGoogleSignIn();
                  } catch (err) {
                    setError(err instanceof Error ? err.message : "Google sign-in not configured.");
                  }
                }}
                className="w-full py-3 rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] hover:bg-[var(--q-surface-variant)]/50 font-semibold text-sm inline-flex items-center justify-center gap-2 min-h-[48px]"
              >
                <Mail className="w-4 h-4 text-[var(--q-primary)]" />
                <span>Sign in with Google</span>
              </button>
            </div>
          )}

          {tab === "MOBILE" && (
            <div className="space-y-4">
              <h2 className="font-serif-display text-lg font-bold">Sign in with Mobile Number OTP</h2>
              <div className="flex gap-2">
                <select
                  aria-label="Country dial code"
                  value={countryCode}
                  onChange={(e) => setCountryCode(e.target.value)}
                  className="w-28 rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] px-2.5 py-2.5 text-sm min-h-[44px]"
                >
                  {WORLD_COUNTRIES.map((c) => (
                    <option key={c.isoCode} value={c.dialCode}>
                      {c.flag} {c.dialCode}
                    </option>
                  ))}
                </select>
                <input
                  type="tel"
                  value={mobileNumber}
                  onChange={(e) => setMobileNumber(e.target.value.replace(/[^\d\s-]/g, ""))}
                  placeholder="9820451109"
                  className="flex-1 rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] px-3.5 py-2.5 text-sm tabular-nums min-h-[44px]"
                />
              </div>

              <button
                type="button"
                disabled={busy || countdown > 0}
                onClick={handleSendOtp}
                className="w-full py-3 rounded-xl bg-[var(--q-primary)] text-[var(--q-on-primary)] font-semibold text-sm disabled:opacity-60 min-h-[44px]"
              >
                {countdown > 0 ? `Resend 6-Digit OTP (${countdown}s)` : activeE164 ? "Resend 6-Digit OTP" : "Send 6-Digit OTP"}
              </button>

              {devPreviewCode && (
                <div className="rounded-xl bg-[var(--q-secondary-container)] text-[var(--q-on-secondary-container)] px-3.5 py-2 text-xs font-semibold">
                  Development OTP Preview Code: <span className="tabular-nums font-bold">{devPreviewCode}</span>
                </div>
              )}

              {activeE164 && (
                <form onSubmit={handleVerifyOtp} className="space-y-3 pt-2 border-t border-[var(--q-outline)]">
                  <label className="block text-xs font-semibold text-[var(--q-on-surface-variant)]">
                    Enter 6-Digit OTP sent to {activeE164}
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    placeholder="6-digit code"
                    className="w-full rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] px-3.5 py-2.5 text-center tracking-[0.4em] font-bold text-lg tabular-nums min-h-[48px]"
                  />
                  <button
                    type="submit"
                    disabled={busy || otpCode.length !== 6}
                    className="w-full py-3 rounded-xl bg-[#D4AF37] text-[#332500] font-bold text-sm disabled:opacity-60 min-h-[44px]"
                  >
                    Verify & Sign In
                  </button>
                </form>
              )}
            </div>
          )}
        </div>

        {showForgot && (
          <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
            <div className="w-full max-w-md rounded-3xl bg-[var(--q-surface)] border border-[var(--q-outline)] p-6 space-y-4">
              <h3 className="font-serif-display text-xl font-bold">Reset Password</h3>
              <p className="text-xs text-[var(--q-on-surface-variant)]">
                Enter your registered email address to receive password reset instructions.
              </p>
              <input
                type="email"
                value={forgotEmail}
                onChange={(e) => setForgotEmail(e.target.value)}
                placeholder="your@email.com"
                className="w-full rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] px-3.5 py-2.5 text-sm min-h-[44px]"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={async () => {
                    const msg = await forgotPassword(forgotEmail);
                    setShowForgot(false);
                    setInfo(msg);
                  }}
                  className="flex-1 py-2.5 rounded-xl bg-[var(--q-primary)] text-[var(--q-on-primary)] text-xs font-semibold min-h-[44px]"
                >
                  Send Reset Link
                </button>
                <button
                  type="button"
                  onClick={() => setShowForgot(false)}
                  className="px-4 py-2.5 rounded-xl border border-[var(--q-outline)] text-xs font-semibold min-h-[44px]"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function MandatoryPasswordSetupScreen() {
  useDocumentMeta({
    title: "Secure Your Account Password — Qabiltoo",
    description: "Set a mandatory account password before completing Qabiltoo onboarding.",
    noindex: true,
  });

  const navigate = useNavigate();
  const { user, completeMandatoryPasswordSetup, generateSecurePassword } = useQabiltoo();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) navigate("/signin", { replace: true });
    else if (user.hasPasswordHash) navigate("/onboarding", { replace: true });
  }, [user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await completeMandatoryPasswordSetup(password, confirm);
      navigate("/onboarding", { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save password.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--q-bg)] flex items-center justify-center p-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-3xl border border-[var(--q-outline)] bg-[var(--q-surface)] p-6 space-y-4"
      >
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="w-6 h-6 text-[var(--q-primary)]" />
          <h1 className="font-serif-display text-2xl font-bold">Secure Your Account</h1>
        </div>
        <p className="text-xs text-[var(--q-on-surface-variant)]">
          Set an 8+ character password for future email or mobile logins.
        </p>
        {error && (
          <div className="rounded-xl bg-[var(--q-error-container)] text-[var(--q-on-error-container)] px-3 py-2 text-xs">
            {error}
          </div>
        )}
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-xs font-semibold">New Password *</label>
            <button
              type="button"
              onClick={async () => {
                const pwd = await generateSecurePassword();
                setPassword(pwd);
                setConfirm(pwd);
                setShow(true);
              }}
              className="text-xs font-semibold text-[var(--q-secondary)] hover:underline"
            >
              Generate Strong Password
            </button>
          </div>
          <input
            type={show ? "text" : "password"}
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] px-3.5 py-2.5 text-sm min-h-[44px]"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Confirm Password *</label>
          <input
            type={show ? "text" : "password"}
            required
            minLength={8}
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            className="w-full rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] px-3.5 py-2.5 text-sm min-h-[44px]"
          />
        </div>
        <button
          type="submit"
          disabled={busy}
          className="w-full py-3 rounded-xl bg-[var(--q-primary)] text-[var(--q-on-primary)] font-semibold text-sm min-h-[48px]"
        >
          {busy ? "Saving..." : "Save Password & Continue"}
        </button>
      </form>
    </div>
  );
}

const STEP_TITLES = [
  "Intent & Guardian",
  "Contact Security",
  "Basic & Location",
  "Faith & Practice",
  "Career & Family",
  "Photos & Privacy",
  "Private ID Vault",
];

export function RegisterWizardScreen() {
  useDocumentMeta({
    title: "Complete Your Qabiltoo Profile — 7-Step Onboarding",
    description: "7-step halal-first matrimonial profile onboarding with guardian options and DPDP Act ID verification.",
    noindex: true,
  });

  const navigate = useNavigate();
  const { user, myProfile, saveMyProfile, uploadPrivateIdVerification, signOut } = useQabiltoo();

  const [step, setStep] = useState(1);
  const [showPreview, setShowPreview] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Step 1
  const [createdBy, setCreatedBy] = useState<ProfileCreatedBy>(myProfile?.createdBy || "SELF");
  const [gender, setGender] = useState<ProfileGender | null>(myProfile?.gender || null);
  const [waliRelation, setWaliRelation] = useState(myProfile?.waliRelation || "Father");
  const [waliName, setWaliName] = useState(myProfile?.waliName || "");

  // Step 2
  const [contactPhone, setContactPhone] = useState(myProfile?.contactPhone || user?.phone || "");
  const [contactEmail, setContactEmail] = useState(myProfile?.contactEmail || user?.email || "");

  // Step 3
  const [fullName, setFullName] = useState(myProfile?.fullName || "");
  const [age, setAge] = useState(String(myProfile?.age || 26));
  const [height, setHeight] = useState(myProfile?.height || "5 ft 5 in");
  const [maritalStatus, setMaritalStatus] = useState(myProfile?.maritalStatus || "Never Married");
  const [country, setCountry] = useState(myProfile?.country || "India");
  const [state, setState] = useState(myProfile?.state || "Maharashtra");
  const [city, setCity] = useState(myProfile?.city || "Mumbai");
  const [motherTongue, setMotherTongue] = useState(myProfile?.motherTongue || "Urdu");
  const [caste, setCaste] = useState(myProfile?.caste || "Prefer not to say");
  const [openToRelocate, setOpenToRelocate] = useState(myProfile?.openToRelocate ?? true);

  // Step 4
  const [sect, setSect] = useState(myProfile?.sect || "Sunni");
  const [religiousLevel, setReligiousLevel] = useState(myProfile?.religiousLevel || "Practicing");
  const [maslak, setMaslak] = useState(myProfile?.maslak || "Prefer not to say");
  const [maslakOther, setMaslakOther] = useState(myProfile?.maslakOther || "");
  const [prayerHabit, setPrayerHabit] = useState(myProfile?.prayerHabit || "5 times daily");
  const [quranLevel, setQuranLevel] = useState(myProfile?.quranLevel || "Reads regularly");
  const [hijabBeard, setHijabBeard] = useState(myProfile?.hijabBeard || "Yes, always");

  // Step 5
  const [education, setEducation] = useState(myProfile?.education || "Master");
  const [profession, setProfession] = useState(myProfile?.profession || "");
  const [income, setIncome] = useState(myProfile?.income || "₹10–15 LPA");
  const [nikahTimeline, setNikahTimeline] = useState(myProfile?.nikahTimeline || "Within 6–12 months");
  const [bio, setBio] = useState(myProfile?.bio || "");
  const [partnerPreference, setPartnerPreference] = useState(myProfile?.partnerPreference || "");
  const [fatherName, setFatherName] = useState(myProfile?.fatherName || "");
  const [motherName, setMotherName] = useState(myProfile?.motherName || "");
  const [brothersCount, setBrothersCount] = useState(myProfile?.brothersCount || 0);
  const [sistersCount, setSistersCount] = useState(myProfile?.sistersCount || 0);
  const [fatherOccupation, setFatherOccupation] = useState(myProfile?.fatherOccupation || "Business");
  const [familySummary, setFamilySummary] = useState(myProfile?.familySummary || "");
  const [waliPhone, setWaliPhone] = useState("");
  const [includeWaliFromStart, setIncludeWaliFromStart] = useState(true);

  // Step 6
  const [photoGallery, setPhotoGallery] = useState<string[]>(myProfile?.photoGallery || []);
  const [photoPrivacy, setPhotoPrivacy] = useState(myProfile?.photoPrivacy || "private");

  // Step 7
  const [docType, setDocType] = useState("Aadhaar");
  const [lastFour, setLastFour] = useState("");
  const [frontDoc, setFrontDoc] = useState<ValidatedIdDocument | null>(null);
  const [backDoc, setBackDoc] = useState<ValidatedIdDocument | null>(null);
  const [guardianDoc, setGuardianDoc] = useState<ValidatedIdDocument | null>(null);
  const [dpdpConsent, setDpdpConsent] = useState(false);

  const validateStep = (): string | null => {
    if (step === 1) {
      if (!gender) return "Please select whether this profile is for a Bride (Female) or Groom (Male).";
      if (createdBy !== "SELF" && waliName.trim().length < 2) {
        return "Please enter the parent or guardian name.";
      }
    }
    if (step === 2) {
      if (contactPhone.replace(/\D/g, "").length < 8) return "Please enter a valid contact phone number.";
    }
    if (step === 3) {
      const nAge = Number(age);
      if (fullName.trim().length < 2) return "Please enter the full name.";
      if (!Number.isFinite(nAge) || nAge < 18 || nAge > 80) return "Age should be between 18 and 80.";
      if (!city.trim()) return "Please choose or enter a city.";
    }
    if (step === 4 && maslak === "Other" && !maslakOther.trim()) {
      return "Please specify your maslak or select another option.";
    }
    if (step === 5) {
      if (profession.trim().length < 2) return "Please enter your profession or occupation.";
    }
    return null;
  };

  const finishWizard = async (skipIdUpload: boolean) => {
    setError(null);
    if (!skipIdUpload) {
      if (!frontDoc) {
        setError("Please upload the front side of your government ID, or choose Upload Later.");
        return;
      }
      if (!dpdpConsent) {
        setError("Please accept the DPDP Act 2023 verification consent checkbox.");
        return;
      }
    }

    setBusy(true);
    try {
      await saveMyProfile({
        fullName: fullName.trim(),
        age: Number(age) || 26,
        gender: gender || "FEMALE",
        height,
        maritalStatus,
        createdBy,
        onBehalfOf: createdBy.toLowerCase(),
        motherTongue,
        caste,
        city,
        state,
        country,
        profession: profession.trim(),
        education,
        income,
        sect,
        religiousLevel,
        maslak,
        maslakOther,
        prayerHabit,
        quranLevel,
        hijabBeard,
        nikahTimeline,
        openToRelocate,
        waliRelation,
        waliName: waliName.trim(),
        waliPhone: waliPhone.trim(),
        includeWaliFromStart,
        bio: bio.trim(),
        partnerPreference: partnerPreference.trim(),
        familySummary: familySummary.trim(),
        fatherName: fatherName.trim(),
        motherName: motherName.trim(),
        brothersCount,
        sistersCount,
        fatherOccupation,
        photoGallery,
        photoPrivacy,
        contactPhone: contactPhone.trim(),
        contactEmail: contactEmail.trim(),
        idDeferred: skipIdUpload,
      });

      if (!skipIdUpload && frontDoc) {
        await uploadPrivateIdVerification({
          docType,
          lastFourDigits: lastFour,
          frontDoc,
          backDoc,
          guardianDoc,
          dpdpConsent,
          targetTier: guardianDoc ? "GOLD" : "BLUE",
        });
      }

      navigate("/app", { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save profile.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--q-bg)] text-[var(--q-on-bg)] px-4 py-6">
      <div className="max-w-3xl mx-auto space-y-5">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => (step > 1 ? setStep((s) => s - 1) : navigate("/"))}
            className="inline-flex items-center gap-1.5 text-sm font-semibold min-h-[44px]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{step > 1 ? "Previous Step" : "Back"}</span>
          </button>
          <div className="text-center">
            <p className="text-xs font-semibold text-[var(--q-primary)]">
              Step {step} of 7 · {STEP_TITLES[step - 1]}
            </p>
            <p className="text-[11px] text-[var(--q-on-surface-variant)]">Begin Your Journey to Nikah</p>
          </div>
          <button
            type="button"
            onClick={() => (user ? signOut().then(() => navigate("/signin")) : navigate("/signin"))}
            className="text-xs font-semibold text-[var(--q-primary)] hover:underline"
          >
            {user ? "Sign Out" : "Sign In"}
          </button>
        </div>

        {/* Step progress bar */}
        <div className="grid grid-cols-7 gap-1.5">
          {STEP_TITLES.map((t, idx) => (
            <div
              key={t}
              className={`h-2 rounded-full ${idx + 1 <= step ? "bg-[var(--q-primary)]" : "bg-[var(--q-outline)]"}`}
            />
          ))}
        </div>

        {/* Live Preview Card */}
        <div className="rounded-2xl border border-[var(--q-outline)] bg-[var(--q-surface)] p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[var(--q-secondary)]">Live Family Preview Card</span>
            <button
              type="button"
              onClick={() => setShowPreview((p) => !p)}
              className="text-xs font-semibold text-[var(--q-primary)]"
            >
              {showPreview ? "Hide Preview" : "Show Preview"}
            </button>
          </div>
          {showPreview && (
            <div className="mt-3 flex items-center gap-3.5">
              <div className="w-14 h-14 rounded-2xl bg-[var(--q-primary)] text-white font-serif-display font-bold flex items-center justify-center shrink-0">
                {(fullName.trim().charAt(0) || "Q").toUpperCase()}
              </div>
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-serif-display font-bold text-sm">
                    {fullName.trim() ? fullName.trim().split(" ")[0] : "Your Name"}, {age || 26}
                  </span>
                  {gender && <GenderRoleBadge gender={gender} />}
                  <VerificationBadgeChip tier="BLUE" />
                </div>
                <p className="text-xs text-[var(--q-on-surface-variant)] truncate">
                  {city}, {country} · {sect} · {profession || "Profession pending"}
                </p>
              </div>
            </div>
          )}
        </div>

        {error && (
          <div className="rounded-xl bg-[var(--q-error-container)] text-[var(--q-on-error-container)] px-4 py-3 text-xs font-semibold">
            {error}
          </div>
        )}

        <div className="rounded-3xl border border-[var(--q-outline)] bg-[var(--q-surface)] p-6 space-y-5">
          {step === 1 && (
            <div className="space-y-4">
              <p className="text-xs font-semibold uppercase tracking-widest text-[var(--q-secondary)]">
                بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
              </p>
              <h2 className="font-serif-display text-2xl font-bold">Profile Created By & Gender</h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {(["SELF", "PARENT", "GUARDIAN", "RELATIVE"] as ProfileCreatedBy[]).map((role) => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => setCreatedBy(role)}
                    className={`py-2.5 px-3 rounded-xl text-xs font-semibold border min-h-[44px] ${
                      createdBy === role
                        ? "bg-[var(--q-primary)] text-[var(--q-on-primary)] border-[var(--q-primary)]"
                        : "border-[var(--q-outline)]"
                    }`}
                  >
                    {role === "SELF" ? "Self" : role === "PARENT" ? "Parent" : role === "GUARDIAN" ? "Wali / Guardian" : "Sibling / Relative"}
                  </button>
                ))}
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-semibold text-[var(--q-on-surface-variant)]">
                  Looking for Nikah as *
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {(["FEMALE", "MALE"] as ProfileGender[]).map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setGender(g)}
                      className={`py-3 rounded-xl text-sm font-semibold border min-h-[48px] ${
                        gender === g
                          ? "bg-[var(--q-primary)] text-[var(--q-on-primary)] border-[var(--q-primary)]"
                          : "border-[var(--q-outline)]"
                      }`}
                    >
                      {g === "FEMALE" ? "Bride (Female)" : "Groom (Male)"}
                    </button>
                  ))}
                </div>
              </div>

              {createdBy !== "SELF" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold mb-1">Guardian / Wali Relation</label>
                    <select
                      value={waliRelation}
                      onChange={(e) => setWaliRelation(e.target.value)}
                      className="w-full rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] px-3 py-2.5 text-sm min-h-[44px]"
                    >
                      {WALI_RELATIONS.map((r) => (
                        <option key={r} value={r}>{r}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Parent / Guardian Name *</label>
                    <input
                      type="text"
                      value={waliName}
                      onChange={(e) => setWaliName(e.target.value)}
                      placeholder="e.g. Tariq Ahmed"
                      className="w-full rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] px-3 py-2.5 text-sm min-h-[44px]"
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <h2 className="font-serif-display text-2xl font-bold">Contact Security & Privacy</h2>
              <p className="text-xs text-[var(--q-on-surface-variant)]">
                Your phone and email remain hidden by default and are shared only on approved contact unlocks.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Primary Contact Phone *</label>
                  <input
                    type="tel"
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    placeholder="+91 98204 51109"
                    className="w-full rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] px-3.5 py-2.5 text-sm min-h-[44px]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Email Address</label>
                  <input
                    type="email"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] px-3.5 py-2.5 text-sm min-h-[44px]"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <h2 className="font-serif-display text-2xl font-bold">Basic Details & Location</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Full Name *</label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Your full name (masked on cards)"
                    className="w-full rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] px-3 py-2.5 text-sm min-h-[44px]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Age (18–80) *</label>
                  <input
                    type="number"
                    min={18}
                    max={80}
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    className="w-full rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] px-3 py-2.5 text-sm min-h-[44px]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Height</label>
                  <select
                    value={height}
                    onChange={(e) => setHeight(e.target.value)}
                    className="w-full rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] px-3 py-2.5 text-sm min-h-[44px]"
                  >
                    {HEIGHT_OPTIONS.map((h) => (
                      <option key={h} value={h}>{h}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Marital Status</label>
                  <select
                    value={maritalStatus}
                    onChange={(e) => setMaritalStatus(e.target.value)}
                    className="w-full rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] px-3 py-2.5 text-sm min-h-[44px]"
                  >
                    {MARITAL_STATUSES.map((m) => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Mother Tongue</label>
                  <select
                    value={motherTongue}
                    onChange={(e) => setMotherTongue(e.target.value)}
                    className="w-full rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] px-3 py-2.5 text-sm min-h-[44px]"
                  >
                    {MOTHER_TONGUES.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Community / Caste (Optional)</label>
                  <select
                    value={caste}
                    onChange={(e) => setCaste(e.target.value)}
                    className="w-full rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] px-3 py-2.5 text-sm min-h-[44px]"
                  >
                    {CASTE_OPTIONS.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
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

              <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={openToRelocate}
                  onChange={(e) => setOpenToRelocate(e.target.checked)}
                  className="accent-[#0B5345]"
                />
                <span>Open to relocate after Nikah</span>
              </label>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <h2 className="font-serif-display text-2xl font-bold">Faith & Practice</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Sect</label>
                  <select value={sect} onChange={(e) => setSect(e.target.value)} className="w-full rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] px-3 py-2.5 text-sm min-h-[44px]">
                    {SECTS.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Religious Commitment</label>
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
                  <label className="block text-xs font-semibold mb-1">Salah / Prayer Habit</label>
                  <select value={prayerHabit} onChange={(e) => setPrayerHabit(e.target.value)} className="w-full rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] px-3 py-2.5 text-sm min-h-[44px]">
                    {NAMAZ_OPTIONS.map((n) => <option key={n} value={n}>{n}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Quran Reading</label>
                  <select value={quranLevel} onChange={(e) => setQuranLevel(e.target.value)} className="w-full rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] px-3 py-2.5 text-sm min-h-[44px]">
                    {QURAN_LEVELS.map((q) => <option key={q} value={q}>{q}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">{gender === "MALE" ? "Sunnah Beard" : "Hijab / Niqab"}</label>
                  <select value={hijabBeard} onChange={(e) => setHijabBeard(e.target.value)} className="w-full rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] px-3 py-2.5 text-sm min-h-[44px]">
                    {HIJAB_OPTIONS.map((h) => <option key={h} value={h}>{h}</option>)}
                  </select>
                </div>
              </div>
              {maslak === "Other" && (
                <input
                  type="text"
                  value={maslakOther}
                  onChange={(e) => setMaslakOther(e.target.value)}
                  placeholder="Specify maslak"
                  className="w-full rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] px-3 py-2.5 text-sm min-h-[44px]"
                />
              )}
            </div>
          )}

          {step === 5 && (
            <div className="space-y-4">
              <h2 className="font-serif-display text-2xl font-bold">Career, Family & Wali Details</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Education Level</label>
                  <select value={education} onChange={(e) => setEducation(e.target.value)} className="w-full rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] px-3 py-2.5 text-sm min-h-[44px]">
                    {EDUCATION_LEVELS.map((ed) => <option key={ed} value={ed}>{ed}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Profession / Occupation *</label>
                  <input
                    type="text"
                    value={profession}
                    onChange={(e) => setProfession(e.target.value)}
                    placeholder="e.g. Pediatrician, Software Engineer"
                    className="w-full rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] px-3 py-2.5 text-sm min-h-[44px]"
                  />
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
                  <label className="block text-xs font-semibold mb-1">Father's Name</label>
                  <input type="text" value={fatherName} onChange={(e) => setFatherName(e.target.value)} className="w-full rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] px-3 py-2.5 text-sm min-h-[44px]" />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Mother's Name</label>
                  <input type="text" value={motherName} onChange={(e) => setMotherName(e.target.value)} className="w-full rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] px-3 py-2.5 text-sm min-h-[44px]" />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Father's Occupation</label>
                  <select value={fatherOccupation} onChange={(e) => setFatherOccupation(e.target.value)} className="w-full rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] px-3 py-2.5 text-sm min-h-[44px]">
                    {FATHER_OCCUPATIONS.map((f) => <option key={f} value={f}>{f}</option>)}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-semibold mb-1">Brothers</label>
                    <div className="flex items-center justify-between border border-[var(--q-outline)] rounded-xl px-2 py-1.5 min-h-[44px]">
                      <button type="button" onClick={() => setBrothersCount((c) => Math.max(0, c - 1))} className="px-2 font-bold">-</button>
                      <span className="tabular-nums text-sm font-semibold">{brothersCount}</span>
                      <button type="button" onClick={() => setBrothersCount((c) => c + 1)} className="px-2 font-bold">+</button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Sisters</label>
                    <div className="flex items-center justify-between border border-[var(--q-outline)] rounded-xl px-2 py-1.5 min-h-[44px]">
                      <button type="button" onClick={() => setSistersCount((c) => Math.max(0, c - 1))} className="px-2 font-bold">-</button>
                      <span className="tabular-nums text-sm font-semibold">{sistersCount}</span>
                      <button type="button" onClick={() => setSistersCount((c) => c + 1)} className="px-2 font-bold">+</button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Wali / Guardian Phone (Optional)</label>
                  <input type="tel" value={waliPhone} onChange={(e) => setWaliPhone(e.target.value)} className="w-full rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] px-3 py-2.5 text-sm min-h-[44px]" />
                </div>
                <label className="flex items-center gap-2 text-xs font-medium pt-5 cursor-pointer">
                  <input type="checkbox" checked={includeWaliFromStart} onChange={(e) => setIncludeWaliFromStart(e.target.checked)} className="accent-[#0B5345]" />
                  <span>Include Wali from first Salaam in chat</span>
                </label>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">About Me & Deen</label>
                <textarea rows={2} value={bio} onChange={(e) => setBio(e.target.value)} className="w-full rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Partner Preference</label>
                <textarea rows={2} value={partnerPreference} onChange={(e) => setPartnerPreference(e.target.value)} className="w-full rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Family Values Summary</label>
                <input type="text" value={familySummary} onChange={(e) => setFamilySummary(e.target.value)} className="w-full rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] px-3 py-2.5 text-sm min-h-[44px]" />
              </div>
            </div>
          )}

          {step === 6 && (
            <div className="space-y-4">
              <h2 className="font-serif-display text-2xl font-bold">Photos & Privacy Control</h2>
              <MultiPhotoGalleryManager
                photos={photoGallery}
                photoPrivacy={photoPrivacy}
                onChangePhotos={setPhotoGallery}
                onChangePrivacy={setPhotoPrivacy}
              />
            </div>
          )}

          {step === 7 && (
            <div className="space-y-4">
              <h2 className="font-serif-display text-2xl font-bold">Private Government ID Verification</h2>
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
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--q-outline)]">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => setStep((s) => s - 1)}
                className="px-5 py-2.5 rounded-xl border border-[var(--q-outline)] text-sm font-semibold min-h-[44px]"
              >
                Back
              </button>
            ) : (
              <span />
            )}

            {step < 7 ? (
              <button
                type="button"
                onClick={() => {
                  const err = validateStep();
                  if (err) {
                    setError(err);
                    return;
                  }
                  setError(null);
                  setStep((s) => s + 1);
                }}
                className="px-6 py-2.5 rounded-xl bg-[var(--q-primary)] text-[var(--q-on-primary)] text-sm font-semibold min-h-[44px]"
              >
                Continue →
              </button>
            ) : (
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => finishWizard(true)}
                  className="px-4 py-2.5 rounded-xl border border-[var(--q-outline)] text-xs font-semibold min-h-[44px]"
                >
                  Upload Later
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => finishWizard(false)}
                  className="px-6 py-2.5 rounded-xl bg-[var(--q-primary)] text-[var(--q-on-primary)] text-sm font-semibold disabled:opacity-60 min-h-[44px]"
                >
                  {busy ? "Completing..." : "Complete & Submit"}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
