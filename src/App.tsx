import React, { Suspense, useEffect, useState } from "react";
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { Compass, Heart, Home, MessageCircle, ShieldCheck, Sparkles, User, X } from "lucide-react";
import {
  ProposalSent3DCelebrationOverlay,
  QabiltooBrandWordmark,
  UnlimitedUpgradeDialog,
} from "./components/QabiltooComponents";
import { FirebaseErrorBoundary } from "./components/FirebaseErrorBoundary";
import { FirebaseProvider } from "./context/FirebaseContext";
import { QabiltooProvider, useQabiltoo } from "./context/QabiltooContext";
import { AuthScreen, MandatoryPasswordSetupScreen, RegisterWizardScreen } from "./pages/AuthPages";
import { MatchAssistantPage } from "./pages/MatchAssistantAndAdminPages";

const AdminConsoleApp = React.lazy(() => import("./admin/AdminConsoleApp"));
import { DiscoverPage, MemberHomeDashboardPage } from "./pages/MemberDashboardDiscover";
import {
  HalalChatPage,
  MatchesPage,
  MemberProfileTabPage,
  ProfileDetailPage,
  ProfileEditorPage,
} from "./pages/ProfileAndMatchesPages";
import {
  AboutPage,
  ApproachPage,
  ContactPage,
  FaqPage,
  LandingPage,
  PricingPage,
  StoriesPage,
  TrustSafetyPage,
} from "./pages/PublicPages";

function ProtectedMemberShell({ children }: { children: React.ReactNode }) {
  const { isLoading, user, pendingIncomingCount, pendingIncomingPhotoRequests } = useQabiltoo();
  const location = useLocation();
  const navigate = useNavigate();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--q-bg)] text-[var(--q-on-bg)]">
        <div className="text-center space-y-3">
          <QabiltooBrandWordmark size="lg" />
          <p className="text-xs text-[var(--q-on-surface-variant)]">Assalamu Alaikum — loading Qabiltoo...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/signin" state={{ from: location.pathname }} replace />;
  }

  if (!user.hasPasswordHash && location.pathname !== "/set-password") {
    return <Navigate to="/set-password" replace />;
  }

  const badgeCount = pendingIncomingCount + pendingIncomingPhotoRequests.length;
  const navItems = [
    { to: "/app", label: "Home", Icon: Home },
    { to: "/discover", label: "Discover", Icon: Compass },
    { to: "/matches", label: "Matches", Icon: Heart, badge: badgeCount },
    { to: "/chat", label: "Chat", Icon: MessageCircle },
    { to: "/profile", label: "Profile", Icon: User },
  ];

  const isActive = (path: string) =>
    location.pathname === path || (path !== "/app" && location.pathname.startsWith(`${path}/`));

  return (
    <div className="min-h-screen flex flex-col bg-[var(--q-bg)] text-[var(--q-on-bg)] pb-20 lg:pb-0">
      {/* Desktop Member Header */}
      <header className="hidden lg:block sticky top-0 z-30 border-b border-[var(--q-outline)] bg-[var(--q-surface)]/95 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/app">
            <QabiltooBrandWordmark />
          </Link>

          <nav aria-label="Member Navigation" className="flex items-center gap-1.5">
            {navItems.map(({ to, label, Icon, badge }) => (
              <Link
                key={to}
                to={to}
                className={`relative inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition ${
                  isActive(to)
                    ? "bg-[var(--q-primary)] text-white"
                    : "text-[var(--q-on-surface)] hover:bg-[var(--q-surface-variant)]"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{label}</span>
                {badge ? (
                  <span className="px-1.5 py-0.5 rounded-full bg-[#E11D48] text-white text-[10px] font-bold tabular-nums">
                    {badge}
                  </span>
                ) : null}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => navigate("/ai-matchmaker")}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0B5345] border border-[#D4AF37]/70 text-white text-xs font-semibold min-h-[40px]"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>AI Rishta</span>
            </button>
            {user.isAdmin && (
              <button
                type="button"
                onClick={() => navigate("/admin")}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--q-gold)] text-xs font-semibold min-h-[40px]"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-[var(--q-primary)]" />
                <span>Admin</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      {/* Mobile & Tablet Bottom Navigation Bar (5 Tabs) */}
      <nav
        aria-label="Mobile Navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 border-t border-[var(--q-outline)] bg-[var(--q-surface)]/95 backdrop-blur-md grid grid-cols-5 h-16"
      >
        {navItems.map(({ to, label, Icon, badge }) => (
          <Link
            key={to}
            to={to}
            className={`relative flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold ${
              isActive(to) ? "text-[var(--q-primary)]" : "text-[var(--q-on-surface-variant)]"
            }`}
          >
            <Icon className="w-5 h-5" />
            <span>{label}</span>
            {badge ? (
              <span className="absolute top-1.5 right-3 px-1.5 rounded-full bg-[#E11D48] text-white text-[10px] font-bold tabular-nums">
                {badge}
              </span>
            ) : null}
          </Link>
        ))}
      </nav>
    </div>
  );
}

function GlobalOverlays() {
  const navigate = useNavigate();
  const {
    profiles,
    statusBanner,
    clearStatusBanner,
    proposalCelebrationMemberName,
    dismissProposalCelebration,
    showUnlimitedUpgradeDialog,
    pendingUnlockProfileId,
    dismissUnlimitedUpgradeDialog,
    trackUnlimitedPlanInterest,
    selectMembershipPlan,
  } = useQabiltoo();

  const pendingMember = profiles.find((p) => p.id === pendingUnlockProfileId);

  return (
    <>
      {statusBanner && (
        <div
          role="status"
          className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 max-w-md w-[calc(100%-2rem)] rounded-2xl bg-[#04241D] text-white border border-[#D4AF37]/60 px-4 py-3 shadow-xl flex items-center justify-between gap-3 text-xs font-semibold"
        >
          <span>{statusBanner}</span>
          <button type="button" onClick={clearStatusBanner} aria-label="Dismiss notification">
            <X className="w-4 h-4 text-[#D4AF37]" />
          </button>
        </div>
      )}

      {proposalCelebrationMemberName && (
        <ProposalSent3DCelebrationOverlay
          memberDisplayName={proposalCelebrationMemberName}
          onDismiss={dismissProposalCelebration}
        />
      )}

      {showUnlimitedUpgradeDialog && (
        <UnlimitedUpgradeDialog
          memberDisplayName={pendingMember?.displayName || null}
          onDismiss={dismissUnlimitedUpgradeDialog}
          onTrackInterest={trackUnlimitedPlanInterest}
          onPurchasePlan={selectMembershipPlan}
          onViewAllPlans={() => navigate("/pricing")}
        />
      )}
    </>
  );
}

function AppRoutes() {
  const [adminPath, setAdminPath] = useState("/a3b1");

  useEffect(() => {
    fetch("/api/public/config")
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { adminPath?: string } | null) => {
        if (d?.adminPath) setAdminPath(d.adminPath);
      })
      .catch(() => {});
  }, []);

  const adminSuspense = (node: React.ReactNode) => (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#0F172A] text-white flex items-center justify-center text-xs font-semibold">
          Loading Qabiltoo Admin...
        </div>
      }
    >
      {node}
    </Suspense>
  );

  return (
    <>
      <Routes>
        {/* Public SEO Routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/approach" element={<ApproachPage />} />
        <Route path="/trust" element={<TrustSafetyPage />} />
        <Route path="/stories" element={<StoriesPage />} />
        <Route path="/pricing" element={<PricingPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/faq" element={<FaqPage />} />
        <Route path="/contact" element={<ContactPage />} />

        {/* Auth & Onboarding */}
        <Route path="/signin" element={<AuthScreen initialMode="signin" />} />
        <Route path="/signup" element={<AuthScreen initialMode="signup" />} />
        <Route path="/set-password" element={<MandatoryPasswordSetupScreen />} />
        <Route path="/onboarding" element={<RegisterWizardScreen />} />

        {/* Protected Member App */}
        <Route path="/app" element={<ProtectedMemberShell><MemberHomeDashboardPage /></ProtectedMemberShell>} />
        <Route path="/discover" element={<ProtectedMemberShell><DiscoverPage /></ProtectedMemberShell>} />
        <Route path="/matches" element={<ProtectedMemberShell><MatchesPage /></ProtectedMemberShell>} />
        <Route path="/chat" element={<ProtectedMemberShell><HalalChatPage /></ProtectedMemberShell>} />
        <Route path="/chat/:profileId" element={<ProtectedMemberShell><HalalChatPage /></ProtectedMemberShell>} />
        <Route path="/profile" element={<ProtectedMemberShell><MemberProfileTabPage /></ProtectedMemberShell>} />
        <Route path="/profile/edit" element={<ProtectedMemberShell><ProfileEditorPage /></ProtectedMemberShell>} />
        <Route path="/profiles/:id" element={<ProtectedMemberShell><ProfileDetailPage /></ProtectedMemberShell>} />
        <Route path="/ai-matchmaker" element={<ProtectedMemberShell><MatchAssistantPage /></ProtectedMemberShell>} />

        {/* RBAC-Protected Admin Operations Console (Configurable non-obvious ADMIN_PATH + /message/unseen) */}
        <Route path={adminPath} element={adminSuspense(<AdminConsoleApp />)} />
        <Route path={`${adminPath}/*`} element={adminSuspense(<AdminConsoleApp />)} />
        <Route path="/message/unseen" element={adminSuspense(<AdminConsoleApp initialSection="messages_unseen" />)} />

        {/* Legacy /admin routes require real staff login via AdminConsoleApp (no unauthenticated demo bypass) */}
        <Route path="/admin" element={adminSuspense(<AdminConsoleApp />)} />
        <Route path="/admin/demo" element={<Navigate to={adminPath} replace />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <GlobalOverlays />
    </>
  );
}

export default function App() {
  return (
    <FirebaseErrorBoundary>
      <BrowserRouter>
        <FirebaseProvider>
          <QabiltooProvider>
            <AppRoutes />
          </QabiltooProvider>
        </FirebaseProvider>
      </BrowserRouter>
    </FirebaseErrorBoundary>
  );
}
