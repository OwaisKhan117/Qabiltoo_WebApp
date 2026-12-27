import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  HeartHandshake,
  Lock,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import {
  CallForGuidanceCard,
  GenderRoleBadge,
  IslamicGeometricPattern,
  PrivacyAvatarCard,
  ProfileManagementBadge,
  QabiltooBrandWordmark,
  TrustScorePill,
  VerificationBadgeChip,
} from "../components/QabiltooComponents";
import { useDocumentMeta, useQabiltoo } from "../context/QabiltooContext";
import {
  ABOUT_TEAM,
  ABOUT_VALUES,
  APPROACH_SECTIONS,
  BILLING_FAQS,
  CONTACT_CARDS,
  CONTACT_TOPICS,
  ETIQUETTE_GUIDELINES,
  GUIDANCE_PHONE_DISPLAY,
  GUIDANCE_PHONE_E164,
  HELP_CENTRE_FAQS,
  HERO_CONTENT,
  LANDING_FAQS,
  MEMBERSHIP_SECTIONS,
  STORY_IMAGE_URLS,
  TRUST_PROMISES,
  TRUST_SCORE_EXAMPLES,
  TRUST_SCORE_FACTORS,
  VERIFICATION_TIER_INFO,
  formatInr,
} from "../data/qabiltooData";
import type { MembershipPlan, SuccessStoryItem, VerificationTier } from "../types/qabiltoo";

function PublicNavbar({ activePath }: { activePath?: string }) {
  const { user, darkTheme, toggleTheme, signOut } = useQabiltoo();
  const navigate = useNavigate();

  const navLinks = [
    { to: "/approach", label: "Our Approach" },
    { to: "/trust", label: "Trust & Safety" },
    { to: "/stories", label: "Stories" },
    { to: "/pricing", label: "Membership" },
    { to: "/about", label: "About" },
    { to: "/faq", label: "FAQ" },
    { to: "/contact", label: "Contact" },
  ];

  return (
    <header className="sticky top-0 z-30 w-full max-w-full border-b border-[var(--q-outline)] bg-[var(--q-surface)]/95 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2">
        <Link to="/" className="shrink-0">
          <QabiltooBrandWordmark size="sm" />
        </Link>

        <nav aria-label="Public Navigation" className="hidden lg:flex items-center gap-1">
          {navLinks.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={`px-3 py-2 rounded-xl text-xs font-semibold transition whitespace-nowrap ${
                activePath === item.to
                  ? "bg-[var(--q-primary-container)] text-[var(--q-on-primary-container)]"
                  : "text-[var(--q-on-surface-variant)] hover:bg-[var(--q-surface-variant)]"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={darkTheme ? "Switch to Daylight theme" : "Switch to Emerald Night theme"}
            className="px-2.5 sm:px-3 py-2 rounded-xl border border-[var(--q-outline)] text-[11px] sm:text-xs font-semibold text-[var(--q-on-surface)] min-h-[40px]"
          >
            {darkTheme ? "Daylight" : "Night"}
          </button>

          {user ? (
            <>
              <button
                type="button"
                onClick={() => navigate("/app")}
                className="px-2.5 sm:px-3.5 py-2 rounded-xl bg-[var(--q-primary)] text-[var(--q-on-primary)] text-[11px] sm:text-xs font-semibold whitespace-nowrap min-h-[40px]"
              >
                Member Home
              </button>
              <button
                type="button"
                onClick={() => signOut()}
                className="hidden sm:inline-flex px-3 py-2 rounded-xl border border-[var(--q-outline)] text-xs font-semibold text-[var(--q-on-surface)] min-h-[40px]"
              >
                Sign Out
              </button>
            </>
          ) : (
            <>
              <Link
                to="/signin"
                className="px-2.5 sm:px-3.5 py-2 rounded-xl border border-[var(--q-outline)] text-[11px] sm:text-xs font-semibold text-[var(--q-on-surface)] whitespace-nowrap min-h-[40px] inline-flex items-center"
              >
                Sign In
              </Link>
              <Link
                to="/signup"
                className="px-2.5 sm:px-3.5 py-2 rounded-xl bg-[var(--q-primary)] text-[var(--q-on-primary)] text-[11px] sm:text-xs font-semibold whitespace-nowrap min-h-[40px] inline-flex items-center"
              >
                Join Free
              </Link>
            </>
          )}
        </div>
      </div>

      {/* Horizontal quick links for mobile/tablet matching app pill row */}
      <div className="lg:hidden border-t border-[var(--q-outline)]/60 overflow-x-auto no-scrollbar">
        <div className="px-4 py-2 flex items-center gap-2 w-max">
          {navLinks.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold border whitespace-nowrap ${
                activePath === item.to
                  ? "bg-[var(--q-primary)] text-[var(--q-on-primary)] border-[var(--q-primary)]"
                  : "bg-[var(--q-surface)] text-[var(--q-primary)] border-[var(--q-gold)]/50"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </div>
      </div>
    </header>
  );
}

function QabiltooFooter() {
  const { submitSupportForm, showStatusMessage } = useQabiltoo();
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [adminPath, setAdminPath] = useState("/a3b1");

  useEffect(() => {
    fetch("/api/public/config")
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { adminPath?: string } | null) => {
        if (d?.adminPath) setAdminPath(d.adminPath);
      })
      .catch(() => {});
  }, []);

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    await submitSupportForm({
      name: "Qabiltoo Newsletter Subscriber",
      email: email.trim(),
      topic: "General question",
      message: "Newsletter signup from Qabiltoo Website Footer",
    }).catch(() => {});
    setSubscribed(true);
    setEmail("");
    showStatusMessage("JazakAllahu Khayran! Subscribed for Qabiltoo family & nikah updates.");
  };

  return (
    <footer className="mt-12 bg-[#04241D] text-[#F5F3EE] border-t border-[#D4AF37]/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="space-y-3">
          <div className="flex items-center gap-2.5">
            <img
              src="/assets/aistudio/WhatsApp_Image_2026-12-22_at_5.45.22_PM_f68b000a.jpeg"
              alt="Qabiltoo mark"
              className="w-9 h-9 rounded-lg object-cover bg-white border border-[#D4AF37]/50"
            />
            <span className="font-serif-display text-2xl font-bold text-white">Qabiltoo</span>
          </div>
          <p className="text-xs text-[#E5EAE8] leading-relaxed">
            Privacy-first, guardian-approved Muslim matrimony built for dignified families in India and worldwide.
          </p>
          <p className="text-xs text-[#D4AF37] font-semibold">care@qabiltoo.in · {GUIDANCE_PHONE_DISPLAY}</p>
        </div>

        <div className="space-y-2 text-xs">
          <p className="font-semibold text-[#D4AF37] uppercase tracking-wider">Explore</p>
          <ul className="space-y-1.5 text-[#E5EAE8]">
            <li><Link to="/approach" className="hover:text-white">Our Approach</Link></li>
            <li><Link to="/trust" className="hover:text-white">Trust & Safety</Link></li>
            <li><Link to="/stories" className="hover:text-white">Blessed Unions</Link></li>
            <li><Link to="/pricing" className="hover:text-white">Membership & Pricing</Link></li>
          </ul>
        </div>

        <div className="space-y-2 text-xs">
          <p className="font-semibold text-[#D4AF37] uppercase tracking-wider">Guidance & Help</p>
          <ul className="space-y-1.5 text-[#E5EAE8]">
            <li><Link to="/about" className="hover:text-white">About Qabiltoo</Link></li>
            <li><Link to="/faq" className="hover:text-white">Help Centre & FAQ</Link></li>
            <li><Link to="/contact" className="hover:text-white">Contact Support</Link></li>
            <li><Link to="/signin" className="hover:text-white">Member Sign In</Link></li>
            <li><Link to={adminPath} className="hover:text-white text-[#D4AF37]">Admin Login</Link></li>
          </ul>
        </div>

        <div className="space-y-2.5">
          <p className="text-xs font-semibold text-[#D4AF37] uppercase tracking-wider">Nikah Guidance Updates</p>
          <p className="text-xs text-[#E5EAE8]">Occasional Islamic matrimony reflections & community announcements.</p>
          <form onSubmit={handleNewsletter} className="flex gap-2">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@email.com"
              className="flex-1 min-w-0 rounded-xl bg-white/10 border border-[#B7C7C2]/50 px-3 py-2 text-xs text-white placeholder:text-[#E5EAE8]/70 min-h-[40px]"
            />
            <button
              type="submit"
              className="px-3.5 py-2 rounded-xl bg-[#D4AF37] text-[#332500] text-xs font-bold whitespace-nowrap min-h-[40px]"
            >
              {subscribed ? "Joined" : "Join"}
            </button>
          </form>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-[11px] text-[#E5EAE8]/80 px-4">
        © {new Date().getFullYear()} Qabiltoo Matrimony · Bandra West, Mumbai 400050 · Built with Haya & Adab
      </div>
    </footer>
  );
}

export function LandingPage() {
  useDocumentMeta({
    title: "Qabiltoo — Halal-First Muslim Matrimony | Privacy & Wali Approved",
    description:
      "A privacy-first, guardian-approved Muslim matrimonial platform where every introduction is halal, profiles are manually ID-verified, and photos stay blurred until matched.",
    noindex: false,
  });

  const navigate = useNavigate();
  const { user, sampleProfiles, profiles, stories, isPhotoUnlocked } = useQabiltoo();
  const [tickerIdx, setTickerIdx] = useState(0);
  const [storyIndex, setStoryIndex] = useState(0);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const tickerItems = React.useMemo(() => {
    const liveJoins = (profiles.length > 0 ? profiles : sampleProfiles)
      .slice(0, 3)
      .map((p) => `${p.displayName} from ${p.city} is active on Qabiltoo`);
    return [...liveJoins, ...HERO_CONTENT.activityTemplates].slice(0, 12);
  }, [profiles, sampleProfiles]);

  useEffect(() => {
    const timer = setInterval(() => setTickerIdx((i) => (i + 1) % tickerItems.length), 4000);
    return () => clearInterval(timer);
  }, [tickerItems.length]);

  const featuredProfiles = (user && profiles.length > 0 ? profiles : sampleProfiles).slice(0, 6);
  const activeStory = stories[storyIndex % Math.max(1, stories.length)];

  return (
    <div className="min-h-screen flex flex-col bg-[var(--q-bg)] text-[var(--q-on-bg)]">
      <PublicNavbar activePath="/" />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8">
        {/* Hero Banner */}
        <section className="relative overflow-hidden rounded-3xl bg-[#073B31] text-white border border-[#D4AF37]/40 shadow-xl">
          <img
            src="/assets/qabiltoo/img_hero_nikah_1797078056871.jpg"
            alt="Qabiltoo Nikah Art"
            className="absolute inset-0 w-full h-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-[#04241D]/90 via-[#0B5345]/85 to-[#073B31]/95" />
          <IslamicGeometricPattern className="absolute inset-0 w-full h-full text-[#D4AF37]" />

          <div className="relative p-6 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-[#D4AF37]/50 text-xs font-semibold text-[#F5C518]">
                <span className="w-2 h-2 rounded-full bg-[#34D399] animate-pulse" />
                <span>{tickerItems[tickerIdx]}</span>
              </div>

              <p className="text-xs font-semibold uppercase tracking-widest text-[#F5C518]">
                {HERO_CONTENT.eyebrow}
              </p>
              <h1 className="font-serif-display text-3xl sm:text-5xl font-bold leading-tight text-white">
                {HERO_CONTENT.titlePrefix}
                <span className="text-[#F5C518]">{HERO_CONTENT.titleAccent}</span>
              </h1>
              <p className="text-sm sm:text-base text-[#F5F3EE] max-w-2xl leading-relaxed">
                {HERO_CONTENT.subtitle}
              </p>

              <div className="flex flex-wrap gap-2">
                {HERO_CONTENT.trustPoints.map((pt) => (
                  <span
                    key={pt}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-xs text-white border border-white/20"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#34D399]" />
                    {pt}
                  </span>
                ))}
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => navigate(user ? "/discover" : "/signup")}
                  className="px-6 py-3 rounded-xl bg-[#D4AF37] text-[#332500] font-bold text-sm hover:opacity-95 transition min-h-[48px]"
                >
                  {user ? "Explore Matches" : "Create Free Profile"}
                </button>
                <button
                  type="button"
                  onClick={() => navigate(user ? "/app" : "/signin")}
                  className="px-6 py-3 rounded-xl border border-white/40 text-white font-semibold text-sm hover:bg-white/10 transition min-h-[48px]"
                >
                  {user ? "Member Dashboard" : "Sign In"}
                </button>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-4">
              <div className="rounded-2xl bg-[#04241D]/80 border border-[#D4AF37]/40 p-5 text-center space-y-2.5">
                <p className="font-serif-display text-2xl text-[#F5C518]" dir="rtl">
                  {HERO_CONTENT.verseArabic}
                </p>
                <p className="text-xs italic text-[#F5F3EE]/90 leading-relaxed">
                  {HERO_CONTENT.verseTranslation}
                </p>
                <p className="text-[11px] font-semibold text-[#D4AF37] uppercase tracking-wider">
                  {HERO_CONTENT.verseReference}
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-3">
                {HERO_CONTENT.stats.map((st) => (
                  <div
                    key={st.label}
                    className="rounded-2xl bg-white/10 border border-white/15 p-3.5 text-center"
                  >
                    <p className="font-serif-display text-xl font-bold text-[#F5C518] tabular-nums">{st.value}</p>
                    <p className="text-[11px] text-[#E5EAE8]">{st.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* AI Matchmaker Quick Launch */}
        <section
          onClick={() => navigate("/ai-matchmaker")}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === "Enter" && navigate("/ai-matchmaker")}
          className="cursor-pointer rounded-2xl bg-[var(--q-surface)] border border-[var(--q-gold)]/70 p-5 flex items-center gap-4 hover:shadow-md transition"
        >
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#073B31] to-[#0B5345] flex items-center justify-center shrink-0">
            <Sparkles className="w-6 h-6 text-[#D4AF37]" />
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="font-serif-display text-lg font-bold text-[var(--q-on-surface)]">
              Qabiltoo AI Matchmaker
            </h2>
            <p className="text-sm text-[var(--q-on-surface-variant)]">
              Type simple keywords like maslak, city, or job — get instant profile matches & suggestions.
            </p>
          </div>
          <ArrowRight className="w-5 h-5 text-[var(--q-primary)] shrink-0" />
        </section>

        {/* Direct Family Guidance Desk */}
        <CallForGuidanceCard />

        {/* 4 Trust Promises */}
        <section className="space-y-4">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[var(--q-secondary)]">
                Why Families Trust Qabiltoo
              </p>
              <h2 className="font-serif-display text-2xl sm:text-3xl font-bold text-[var(--q-on-surface)]">
                Halal by Design. Family at Heart.
              </h2>
            </div>
            <Link
              to="/approach"
              className="text-xs font-semibold text-[var(--q-primary)] hover:underline whitespace-nowrap"
            >
              Read Our Approach →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {TRUST_PROMISES.map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-[var(--q-outline)] bg-[var(--q-surface)] p-5 space-y-2"
              >
                <ShieldCheck className="w-6 h-6 text-[var(--q-primary)]" />
                <h3 className="font-serif-display text-lg font-bold text-[var(--q-on-surface)]">{item.title}</h3>
                <p className="text-sm text-[var(--q-on-surface-variant)] leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Sample Verified Profiles */}
        <section className="space-y-4">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[var(--q-secondary)]">
                Sample Member Profiles
              </p>
              <h2 className="font-serif-display text-2xl sm:text-3xl font-bold text-[var(--q-on-surface)]">
                Verified Brides & Grooms
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate(user ? "/discover" : "/signup")}
              className="text-xs font-semibold text-[var(--q-primary)] hover:underline"
            >
              View all →
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {featuredProfiles.map((profile) => (
              <div
                key={profile.id}
                onClick={() => navigate(user ? `/profiles/${profile.id}` : "/signin")}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === "Enter" && navigate(user ? `/profiles/${profile.id}` : "/signin")}
                className="cursor-pointer rounded-2xl border border-[var(--q-outline)] bg-[var(--q-surface)] overflow-hidden hover:border-[var(--q-primary)] transition flex flex-col"
              >
                <PrivacyAvatarCard profile={profile} unlocked={isPhotoUnlocked(profile.id)} className="h-52 rounded-none" />
                <div className="p-4 space-y-2.5 flex-1 flex flex-col">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-serif-display text-lg font-bold text-[var(--q-on-surface)] truncate">
                      {profile.displayName}, {profile.age}
                    </h3>
                    <GenderRoleBadge gender={profile.gender} />
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <VerificationBadgeChip tier={profile.tier} />
                    <TrustScorePill score={profile.trustScore} />
                  </div>
                  <p className="text-xs text-[var(--q-on-surface-variant)]">
                    {profile.city}, {profile.country} · {profile.profession}
                  </p>
                  <p className="text-xs text-[var(--q-on-surface-variant)] line-clamp-2 flex-1">{profile.bio}</p>
                  <div className="pt-2 border-t border-[var(--q-outline)]/60 flex items-center justify-between">
                    <ProfileManagementBadge createdBy={profile.createdBy} waliRelation={profile.waliRelation} />
                    <span className="text-xs font-semibold text-[var(--q-primary)]">View →</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Blessed Unions Carousel */}
        {activeStory && (
          <section className="rounded-3xl border border-[var(--q-gold)]/50 bg-[var(--q-surface)] p-6 sm:p-8 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-[var(--q-secondary)]">
                  Alhamdulillah · Blessed Unions
                </p>
                <h2 className="font-serif-display text-2xl font-bold text-[var(--q-on-surface)]">
                  Nikah Stories From Real Families
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Previous story"
                  onClick={() => setStoryIndex((i) => (i - 1 + stories.length) % stories.length)}
                  className="w-10 h-10 rounded-full border border-[var(--q-outline)] flex items-center justify-center"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next story"
                  onClick={() => setStoryIndex((i) => (i + 1) % stories.length)}
                  className="w-10 h-10 rounded-full border border-[var(--q-outline)] flex items-center justify-center"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              {activeStory.imageKey && STORY_IMAGE_URLS[activeStory.imageKey] && (
                <img
                  src={STORY_IMAGE_URLS[activeStory.imageKey]}
                  alt={activeStory.coupleNames}
                  className="md:col-span-4 w-full h-52 object-cover rounded-2xl border border-[var(--q-outline)]"
                />
              )}
              <div className="md:col-span-8 space-y-2.5">
                <p className="text-xs font-semibold text-[var(--q-primary)]">
                  {activeStory.coupleNames} · {activeStory.city}, {activeStory.country} · {activeStory.marriedAt}
                </p>
                <h3 className="font-serif-display text-xl font-bold text-[var(--q-on-surface)]">{activeStory.title}</h3>
                <p className="text-sm italic text-[var(--q-secondary)]">“{activeStory.quote}”</p>
                <p className="text-sm text-[var(--q-on-surface-variant)] leading-relaxed">{activeStory.story}</p>
                <Link to="/stories" className="inline-block text-xs font-semibold text-[var(--q-primary)] hover:underline pt-1">
                  Read their stories →
                </Link>
              </div>
            </div>
          </section>
        )}

        {/* Landing FAQ Accordion */}
        <section className="space-y-4">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[var(--q-secondary)]">Common Questions</p>
              <h2 className="font-serif-display text-2xl font-bold text-[var(--q-on-surface)]">
                Frequently Asked Questions
              </h2>
            </div>
            <Link to="/faq" className="text-xs font-semibold text-[var(--q-primary)] hover:underline">
              Full Help Centre →
            </Link>
          </div>
          <div className="space-y-2.5">
            {LANDING_FAQS.map((item, idx) => (
              <div key={item.question} className="rounded-2xl border border-[var(--q-outline)] bg-[var(--q-surface)]">
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left min-h-[48px]"
                >
                  <span className="font-semibold text-sm text-[var(--q-on-surface)]">{item.question}</span>
                  <ChevronDown className={`w-4 h-4 shrink-0 transition ${openFaq === idx ? "rotate-180" : ""}`} />
                </button>
                {openFaq === idx && (
                  <p className="px-5 pb-4 text-sm text-[var(--q-on-surface-variant)] leading-relaxed">{item.answer}</p>
                )}
              </div>
            ))}
          </div>
        </section>
      </main>

      <QabiltooFooter />
    </div>
  );
}

export function ApproachPage() {
  useDocumentMeta({
    title: "Our Approach — Qabiltoo Halal Matrimony",
    description:
      "How Qabiltoo protects modesty, involves parents & walis from first Salaam, and avoids casual swiping.",
    noindex: false,
  });
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col bg-[var(--q-bg)] text-[var(--q-on-bg)]">
      <PublicNavbar activePath="/approach" />
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="rounded-3xl bg-[#073B31] text-white p-6 sm:p-8 space-y-2 border border-[#D4AF37]/40">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#F5C518]">Our Approach</p>
          <h1 className="font-serif-display text-3xl font-bold">Manners Written Into Software</h1>
          <p className="text-sm text-[#E5EAE8] max-w-2xl">
            Every detail on Qabiltoo is crafted around Islamic adab, family guidance, and authentic nikah intention.
          </p>
        </div>

        <div className="space-y-4">
          {APPROACH_SECTIONS.map((sec) => (
            <section
              key={sec.id}
              className="rounded-2xl border border-[var(--q-outline)] bg-[var(--q-surface)] p-6 space-y-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[var(--q-secondary)]">{sec.eyebrow}</span>
                <span className="font-serif-display text-xl text-[var(--q-primary)]" dir="rtl">{sec.arabic}</span>
              </div>
              <h2 className="font-serif-display text-2xl font-bold text-[var(--q-on-surface)]">{sec.title}</h2>
              <p className="text-sm text-[var(--q-on-surface-variant)]">{sec.intro}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {sec.pillars.map((p) => (
                  <div key={p.title} className="rounded-xl bg-[var(--q-surface-variant)]/50 p-4 space-y-1">
                    <p className="font-semibold text-sm text-[var(--q-on-surface)]">{p.title}</p>
                    <p className="text-xs text-[var(--q-on-surface-variant)] leading-relaxed">{p.body}</p>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => navigate("/signup")}
            className="px-6 py-3 rounded-xl bg-[var(--q-primary)] text-[var(--q-on-primary)] font-semibold text-sm min-h-[48px]"
          >
            Begin with Bismillah
          </button>
          <button
            type="button"
            onClick={() => navigate("/trust")}
            className="px-6 py-3 rounded-xl border border-[var(--q-outline)] font-semibold text-sm min-h-[48px]"
          >
            Trust System
          </button>
        </div>
      </main>
      <QabiltooFooter />
    </div>
  );
}

export function TrustSafetyPage() {
  useDocumentMeta({
    title: "Trust & Safety — Qabiltoo Verification Tiers & Privacy",
    description:
      "Learn about Qabiltoo's three verification badges (ID Verified, Verified & Active, Elite Verified), Trust Score, and Islamic etiquette guidelines.",
    noindex: false,
  });
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col bg-[var(--q-bg)] text-[var(--q-on-bg)]">
      <PublicNavbar activePath="/trust" />
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="rounded-3xl bg-[#073B31] text-white p-6 sm:p-8 space-y-2 border border-[#D4AF37]/40">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#F5C518]">Trust & Verification</p>
          <h1 className="font-serif-display text-3xl font-bold">Three Tiers of Human Verification</h1>
          <p className="text-sm text-[#E5EAE8]">
            Badges are earned through manual moderation under the DPDP Act 2023 — never sold.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {(["BLUE", "GREEN", "GOLD"] as VerificationTier[]).map((tier) => {
            const info = VERIFICATION_TIER_INFO[tier];
            return (
              <div key={tier} className="rounded-2xl border border-[var(--q-outline)] bg-[var(--q-surface)] p-5 space-y-3">
                <VerificationBadgeChip tier={tier} />
                <h2 className="font-serif-display text-xl font-bold text-[var(--q-on-surface)]">{info.label}</h2>
                <p className="text-xs text-[var(--q-on-surface-variant)]">{info.subtitle}</p>
                <ul className="space-y-1.5 text-xs text-[var(--q-on-surface)]">
                  {info.requirements.map((req) => (
                    <li key={req} className="flex items-start gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[var(--q-primary)] shrink-0 mt-0.5" />
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
                <p className="text-[11px] text-[var(--q-secondary)] font-medium pt-1">{info.howToEarn}</p>
              </div>
            );
          })}
        </div>

        <section className="rounded-2xl border border-[var(--q-outline)] bg-[var(--q-surface)] p-6 space-y-4">
          <h2 className="font-serif-display text-2xl font-bold">Understanding Trust Score</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {TRUST_SCORE_EXAMPLES.map((ex) => (
              <div key={ex.label} className="rounded-xl bg-[var(--q-surface-variant)]/50 p-4 text-center space-y-1">
                <p className="font-serif-display text-3xl font-bold text-[var(--q-primary)] tabular-nums">{ex.value}%</p>
                <p className="text-sm font-bold">{ex.label}</p>
                <p className="text-xs text-[var(--q-on-surface-variant)]">{ex.note}</p>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            {TRUST_SCORE_FACTORS.map((f) => (
              <div key={f.title} className="p-3 rounded-xl border border-[var(--q-outline)]/60">
                <p className="text-xs font-bold">{f.title}</p>
                <p className="text-xs text-[var(--q-on-surface-variant)] mt-0.5">{f.detail}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-[var(--q-outline)] bg-[var(--q-surface)] p-6 space-y-4">
          <h2 className="font-serif-display text-2xl font-bold">Islamic Etiquette (Adab) Guidelines</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {ETIQUETTE_GUIDELINES.map((g) => (
              <div key={g.title} className="rounded-xl bg-[var(--q-surface-variant)]/40 p-4 space-y-1">
                <p className="text-sm font-bold text-[var(--q-primary)]">{g.title}</p>
                <p className="text-xs text-[var(--q-on-surface-variant)]">{g.body}</p>
              </div>
            ))}
          </div>
        </section>

        <button
          type="button"
          onClick={() => navigate("/profile")}
          className="px-6 py-3 rounded-xl bg-[var(--q-primary)] text-[var(--q-on-primary)] font-semibold text-sm min-h-[48px]"
        >
          Request Free ID & Wali Verification
        </button>
      </main>
      <QabiltooFooter />
    </div>
  );
}

export function StoriesPage() {
  useDocumentMeta({
    title: "Blessed Unions — Qabiltoo Nikah Success Stories",
    description:
      "Read heartwarming stories of Muslim couples and families who met on Qabiltoo with dignity and wali involvement.",
    noindex: false,
  });
  const { stories } = useQabiltoo();
  const [selected, setSelected] = useState<SuccessStoryItem | null>(null);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--q-bg)] text-[var(--q-on-bg)]">
      <PublicNavbar activePath="/stories" />
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="text-center space-y-2">
          <p className="text-xs font-semibold uppercase tracking-widest text-[var(--q-secondary)]">Alhamdulillah</p>
          <h1 className="font-serif-display text-3xl sm:text-4xl font-bold">Blessed Unions</h1>
          <p className="text-sm text-[var(--q-on-surface-variant)] max-w-xl mx-auto">
            Real couples and families united with niyyah, modesty, and parental du’as.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {stories.map((st) => (
            <article
              key={st.id}
              onClick={() => setSelected(st)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === "Enter" && setSelected(st)}
              className="cursor-pointer rounded-2xl border border-[var(--q-outline)] bg-[var(--q-surface)] overflow-hidden hover:border-[var(--q-gold)] transition flex flex-col"
            >
              {st.imageKey && STORY_IMAGE_URLS[st.imageKey] && (
                <img src={STORY_IMAGE_URLS[st.imageKey]} alt={st.coupleNames} className="w-full h-48 object-cover" />
              )}
              <div className="p-5 space-y-2 flex-1 flex flex-col">
                <p className="text-xs font-semibold text-[var(--q-primary)]">
                  {st.coupleNames} · {st.city}, {st.country}
                </p>
                <h2 className="font-serif-display text-lg font-bold">{st.title}</h2>
                <p className="text-xs italic text-[var(--q-secondary)]">“{st.quote}”</p>
                <p className="text-xs text-[var(--q-on-surface-variant)] line-clamp-3 flex-1">{st.story}</p>
                <p className="text-[11px] font-semibold text-[var(--q-primary)] pt-2">Read full story →</p>
              </div>
            </article>
          ))}
        </div>

        {selected && (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 bg-black/65 flex items-center justify-center p-4"
          >
            <div className="w-full max-w-lg rounded-3xl bg-[var(--q-surface)] border border-[var(--q-outline)] p-6 space-y-3 max-h-[85vh] overflow-y-auto">
              <h3 className="font-serif-display text-2xl font-bold">{selected.title}</h3>
              <p className="text-xs font-semibold text-[var(--q-primary)]">
                {selected.coupleNames} · {selected.city}, {selected.country} · {selected.marriedAt}
              </p>
              <p className="text-sm italic text-[var(--q-secondary)]">“{selected.quote}”</p>
              <p className="text-sm text-[var(--q-on-surface-variant)] leading-relaxed">{selected.story}</p>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="w-full py-2.5 rounded-xl bg-[var(--q-primary)] text-[var(--q-on-primary)] text-sm font-semibold min-h-[44px]"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </main>
      <QabiltooFooter />
    </div>
  );
}

export function PricingPage() {
  useDocumentMeta({
    title: "Membership & Pricing — Qabiltoo Plans",
    description:
      "Transparent, dignified Qabiltoo membership plans (3 Months, 6 Months, and Unlimited Until You Find Your Match).",
    noindex: false,
  });
  const navigate = useNavigate();
  const {
    user,
    myPrivateContact,
    trackUnlimitedPlanVisit,
    trackUnlimitedPlanInterest,
    selectMembershipPlan,
    showStatusMessage,
  } = useQabiltoo();
  const [sectionIdx, setSectionIdx] = useState(0);
  const [pendingPlan, setPendingPlan] = useState<MembershipPlan | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [callbackSent, setCallbackSent] = useState(false);

  useEffect(() => {
    if (user) trackUnlimitedPlanVisit();
  }, [user, trackUnlimitedPlanVisit]);

  const handleRequestCallback = async () => {
    if (!user) {
      navigate("/signin");
      return;
    }
    const res = await fetch("/api/callbacks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ type: "Plan Page", notes: "Requested call back from Qabiltoo Plans page." }),
    });
    if (res.ok) {
      setCallbackSent(true);
      showStatusMessage("JazakAllahu Khayran! Our Qabiltoo relationship desk will call your family shortly.");
    }
  };

  const activeSection = MEMBERSHIP_SECTIONS[sectionIdx];
  const selectedPlanName = myPrivateContact?.selectedPlan || "";

  return (
    <div className="min-h-screen flex flex-col bg-[var(--q-bg)] text-[var(--q-on-bg)]">
      <PublicNavbar activePath="/pricing" />
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="text-center space-y-2 max-w-2xl mx-auto">
          <p className="text-xl text-[var(--q-secondary)] font-serif-display" dir="rtl">العضوية</p>
          <h1 className="font-serif-display text-3xl sm:text-4xl font-bold">Transparent, dignified plans</h1>
          <p className="text-sm text-[var(--q-on-surface-variant)]">
            Creating a profile, browsing matches, sending proposals and earning verification badges are always free. Upgrade only when you want contact unlocks, advanced filters or family-assisted matchmaking.
          </p>
          {selectedPlanName && (
            <span className="inline-block px-4 py-1.5 rounded-full bg-[var(--q-primary-container)] text-[var(--q-on-primary-container)] text-xs font-semibold">
              Current Plan Preference: {selectedPlanName}
            </span>
          )}
        </div>

        <div className="flex justify-center gap-2 flex-wrap">
          {MEMBERSHIP_SECTIONS.map((sec, idx) => (
            <button
              key={sec.id}
              type="button"
              onClick={() => setSectionIdx(idx)}
              className={`px-5 py-2.5 rounded-full text-sm font-semibold border transition min-h-[44px] ${
                sectionIdx === idx
                  ? "bg-[var(--q-primary)] text-[var(--q-on-primary)] border-[var(--q-primary)]"
                  : "bg-[var(--q-surface)] text-[var(--q-on-surface)] border-[var(--q-outline)]"
              }`}
            >
              {sec.title}
            </button>
          ))}
        </div>
        <p className="text-center text-xs text-[var(--q-on-surface-variant)]">{activeSection.caption}</p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {activeSection.plans.map((plan) => {
            const isCurrent = selectedPlanName === plan.name;
            return (
              <div
                key={plan.id}
                className={`rounded-3xl bg-[var(--q-surface)] p-6 flex flex-col justify-between space-y-5 border-2 ${
                  plan.popular ? "border-[var(--q-gold)] shadow-lg" : "border-[var(--q-outline)]"
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="font-serif-display text-2xl font-bold text-[var(--q-primary)]">{plan.shortName}</h2>
                    {plan.popular && (
                      <span className="px-2.5 py-1 rounded-full bg-[var(--q-secondary-container)] text-[var(--q-on-secondary-container)] text-[11px] font-bold">
                        Most Loved
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[var(--q-on-surface-variant)]">{plan.duration}</p>
                  <p className="font-serif-display text-3xl font-bold tabular-nums text-[var(--q-on-surface)]">
                    {formatInr(plan.priceInr)}
                  </p>
                  <p className="text-xs text-[var(--q-on-surface-variant)]">{plan.tagline}</p>
                  <ul className="space-y-2 pt-2 border-t border-[var(--q-outline)]/60 text-xs">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-[var(--q-primary)] shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    trackUnlimitedPlanInterest(plan);
                    setPendingPlan(plan);
                  }}
                  className="w-full py-3 rounded-xl bg-[var(--q-primary)] text-[var(--q-on-primary)] font-semibold text-sm min-h-[44px]"
                >
                  {isCurrent ? "Current Active Plan" : `Choose ${plan.shortName}`}
                </button>
              </div>
            );
          })}
        </div>

        <div className="rounded-2xl border border-[var(--q-gold)]/50 bg-[var(--q-surface)] p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <p className="text-sm font-bold text-[var(--q-on-surface)]">Need help choosing a Qabiltoo plan for your family?</p>
            <p className="text-xs text-[var(--q-on-surface-variant)]">
              Speak directly with our halal matchmaking &amp; Unlimited plan advisors.
            </p>
          </div>
          <button
            type="button"
            onClick={handleRequestCallback}
            disabled={callbackSent}
            className="px-5 py-2.5 rounded-xl bg-[#D4AF37] text-[#332500] text-xs font-bold whitespace-nowrap min-h-[44px]"
          >
            {callbackSent ? "Call Back Requested ✓" : "Request Call Back"}
          </button>
        </div>

        <section className="space-y-2.5 max-w-3xl mx-auto pt-4">
          <h3 className="font-serif-display text-xl font-bold text-center">Billing Questions</h3>
          {BILLING_FAQS.map((item, idx) => (
            <div key={item.question} className="rounded-2xl border border-[var(--q-outline)] bg-[var(--q-surface)]">
              <button
                type="button"
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="w-full px-5 py-3.5 flex items-center justify-between text-left text-sm font-semibold min-h-[44px]"
              >
                <span>{item.question}</span>
                <ChevronDown className={`w-4 h-4 transition ${openFaq === idx ? "rotate-180" : ""}`} />
              </button>
              {openFaq === idx && (
                <p className="px-5 pb-4 text-xs text-[var(--q-on-surface-variant)]">{item.answer}</p>
              )}
            </div>
          ))}
        </section>

        {pendingPlan && (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
          >
            <div className="w-full max-w-md rounded-3xl bg-[var(--q-surface)] border border-[var(--q-outline)] p-6 space-y-4">
              <h3 className="font-serif-display text-xl font-bold">{pendingPlan.name}</h3>
              <p className="text-base font-bold text-[var(--q-primary)] tabular-nums">
                {formatInr(pendingPlan.priceInr)} · {pendingPlan.duration}
              </p>
              <p className="text-xs text-[var(--q-on-surface-variant)]">
                {user
                  ? "Confirming activates your chosen Unlimited Membership tier so you can unlock direct contact details and full benefits."
                  : "Sign in or create your free Qabiltoo profile first to activate this Unlimited Membership plan."}
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={async () => {
                    const chosen = pendingPlan;
                    setPendingPlan(null);
                    if (user) {
                      await selectMembershipPlan(chosen);
                    } else {
                      navigate("/signin");
                    }
                  }}
                  className="flex-1 py-2.5 rounded-xl bg-[var(--q-primary)] text-[var(--q-on-primary)] text-sm font-semibold min-h-[44px]"
                >
                  {user ? "Activate Plan" : "Sign In to Continue"}
                </button>
                <button
                  type="button"
                  onClick={() => setPendingPlan(null)}
                  className="px-4 py-2.5 rounded-xl border border-[var(--q-outline)] text-sm font-semibold min-h-[44px]"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
      <QabiltooFooter />
    </div>
  );
}

export function AboutPage() {
  useDocumentMeta({
    title: "About Qabiltoo — Dignified Muslim Matrimony",
    description:
      "Meet the values and leadership behind Qabiltoo: family-first matchmaking, manual trust verification, and halal design.",
    noindex: false,
  });

  return (
    <div className="min-h-screen flex flex-col bg-[var(--q-bg)] text-[var(--q-on-bg)]">
      <PublicNavbar activePath="/about" />
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="rounded-3xl bg-[#073B31] text-white p-6 sm:p-8 space-y-2 border border-[#D4AF37]/40">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#F5C518]">About Qabiltoo</p>
          <h1 className="font-serif-display text-3xl font-bold">“Qabil” Means Worthy — “Too” Means You</h1>
          <p className="text-sm text-[#E5EAE8] max-w-2xl">
            Built in Mumbai for Muslim families worldwide who refused to choose between modern technology and Islamic haya.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {ABOUT_VALUES.map((v) => (
            <div key={v.title} className="rounded-2xl border border-[var(--q-outline)] bg-[var(--q-surface)] p-5 space-y-1.5">
              <HeartHandshake className="w-5 h-5 text-[var(--q-primary)]" />
              <h2 className="font-serif-display text-lg font-bold">{v.title}</h2>
              <p className="text-xs text-[var(--q-on-surface-variant)] leading-relaxed">{v.body}</p>
            </div>
          ))}
        </div>

        <section className="rounded-2xl border border-[var(--q-outline)] bg-[var(--q-surface)] p-6 space-y-4">
          <h2 className="font-serif-display text-2xl font-bold">Leadership & Stewards</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {ABOUT_TEAM.map((t) => (
              <div key={t.role} className="rounded-xl bg-[var(--q-surface-variant)]/50 p-4 text-center space-y-1.5">
                <div className="mx-auto w-11 h-11 rounded-full bg-[var(--q-primary)] text-[var(--q-on-primary)] font-serif-display font-bold flex items-center justify-center">
                  {t.initials}
                </div>
                <p className="text-sm font-bold">{t.role}</p>
                <p className="text-xs text-[var(--q-on-surface-variant)]">{t.note}</p>
              </div>
            ))}
          </div>
        </section>

        <CallForGuidanceCard />
      </main>
      <QabiltooFooter />
    </div>
  );
}

export function FaqPage() {
  useDocumentMeta({
    title: "Help Centre & FAQ — Qabiltoo",
    description:
      "Answers to common questions about Qabiltoo free profiles, photo blur privacy, verification tiers, family/wali involvement, and support.",
    noindex: false,
  });
  const [query, setQuery] = useState("");
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const filtered = HELP_CENTRE_FAQS.filter(
    (f) =>
      f.question.toLowerCase().includes(query.toLowerCase()) ||
      f.answer.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <div className="min-h-screen flex flex-col bg-[var(--q-bg)] text-[var(--q-on-bg)]">
      <PublicNavbar activePath="/faq" />
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="text-center space-y-2">
          <h1 className="font-serif-display text-3xl font-bold">Help Centre & FAQ</h1>
          <p className="text-sm text-[var(--q-on-surface-variant)]">Clear answers for seekers, parents, and guardians.</p>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search questions (privacy, wali, pricing, reports)..."
            className="w-full max-w-md mx-auto rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] px-4 py-2.5 text-sm min-h-[44px]"
          />
        </div>

        <div className="space-y-2.5">
          {filtered.map((item, idx) => (
            <div key={item.question} className="rounded-2xl border border-[var(--q-outline)] bg-[var(--q-surface)]">
              <button
                type="button"
                onClick={() => setOpenIdx(openIdx === idx ? null : idx)}
                className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left min-h-[48px]"
              >
                <span className="font-semibold text-sm">{item.question}</span>
                <ChevronDown className={`w-4 h-4 shrink-0 transition ${openIdx === idx ? "rotate-180" : ""}`} />
              </button>
              {openIdx === idx && (
                <p className="px-5 pb-4 text-sm text-[var(--q-on-surface-variant)] leading-relaxed">{item.answer}</p>
              )}
            </div>
          ))}
        </div>

        <CallForGuidanceCard />
      </main>
      <QabiltooFooter />
    </div>
  );
}

export function ContactPage() {
  useDocumentMeta({
    title: "Contact Qabiltoo — Family Guidance & Support",
    description:
      "Reach Qabiltoo customer support by phone, email (care@qabiltoo.in), or our Bandra West Mumbai desk for verification, billing, or family assistance.",
    noindex: false,
  });
  const { user, submitSupportForm } = useQabiltoo();
  const [name, setName] = useState("");
  const [email, setEmail] = useState(user?.email || "");
  const [topic, setTopic] = useState(CONTACT_TOPICS[0]);
  const [message, setMessage] = useState("");
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setResult(null);
    setBusy(true);
    try {
      const msg = await submitSupportForm({ name, email, topic, message });
      setResult(msg);
      setMessage("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not submit message.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--q-bg)] text-[var(--q-on-bg)]">
      <PublicNavbar activePath="/contact" />
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="text-center space-y-2">
          <h1 className="font-serif-display text-3xl font-bold">Contact & Family Guidance</h1>
          <p className="text-sm text-[var(--q-on-surface-variant)]">
            Every question from a seeker or elder receives a thoughtful human reply.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {CONTACT_CARDS.map((card, i) => (
            <div key={card.title} className="rounded-2xl border border-[var(--q-outline)] bg-[var(--q-surface)] p-5 space-y-1.5">
              {i === 0 ? (
                <Mail className="w-5 h-5 text-[var(--q-primary)]" />
              ) : i === 1 ? (
                <MapPin className="w-5 h-5 text-[var(--q-primary)]" />
              ) : (
                <Phone className="w-5 h-5 text-[var(--q-primary)]" />
              )}
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--q-secondary)]">{card.title}</p>
              <p className="text-sm font-bold">{card.primary}</p>
              <p className="text-xs text-[var(--q-on-surface-variant)]">{card.secondary}</p>
            </div>
          ))}
        </div>

        <CallForGuidanceCard />

        <form
          onSubmit={handleSubmit}
          className="rounded-3xl border border-[var(--q-outline)] bg-[var(--q-surface)] p-6 space-y-4"
        >
          <h2 className="font-serif-display text-xl font-bold">Send a Message to Qabiltoo Care</h2>
          {result && (
            <div className="rounded-xl bg-[var(--q-primary-container)] text-[var(--q-on-primary-container)] px-4 py-3 text-xs font-semibold">
              {result}
            </div>
          )}
          {error && (
            <div className="rounded-xl bg-[var(--q-error-container)] text-[var(--q-on-error-container)] px-4 py-3 text-xs font-semibold">
              {error}
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[var(--q-on-surface-variant)] mb-1">Your Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] px-3.5 py-2.5 text-sm min-h-[44px]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--q-on-surface-variant)] mb-1">Email *</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] px-3.5 py-2.5 text-sm min-h-[44px]"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--q-on-surface-variant)] mb-1">Topic</label>
            <select
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="w-full rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] px-3.5 py-2.5 text-sm min-h-[44px]"
            >
              {CONTACT_TOPICS.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--q-on-surface-variant)] mb-1">Message *</label>
            <textarea
              required
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="How can our team help you or your family?"
              className="w-full rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] px-3.5 py-2.5 text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={busy}
            className="px-6 py-3 rounded-xl bg-[var(--q-primary)] text-[var(--q-on-primary)] font-semibold text-sm disabled:opacity-60 min-h-[44px]"
          >
            {busy ? "Sending..." : "Send Message"}
          </button>
        </form>
      </main>
      <QabiltooFooter />
    </div>
  );
}
