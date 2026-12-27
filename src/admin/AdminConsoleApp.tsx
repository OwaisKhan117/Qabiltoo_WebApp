import React, { useCallback, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  adminFetch,
  saveStaffBearerToken,
  type AdminSectionId,
  type AdminStaffUser,
  type TopBarCounts,
} from "./adminTypes";
import {
  AdminLoginPage,
  ChangePasswordModal,
  StaffManagementPage,
  TwoFactorSetupModal,
} from "./AdminAuthPages";
import { AdminLayoutShell } from "./AdminLayoutShell";
import {
  AdminDashboardView,
  AdminInformativeSubPages,
  StoriesModerationPage,
} from "./AdminDashboardPages";
import { MemberDetailView, MembersListPage } from "./AdminMembersPages";
import { AiApprovalPage, DuplicateProfilesPage } from "./AdminAiAndDupPages";
import {
  PaymentInformationPage,
  RequestCallBackPage,
  UsersVisitedPlansPage,
} from "./AdminRevenuePages";
import { AdminMessagesPage } from "./AdminMessagesPage";
import {
  AccessLogsPage,
  AssistedMembersPage,
  CallCenterPages,
  ReportsModerationPage,
  SendProfileOnWatiPage,
  UsersInterestPage,
} from "./AdminOpsPages";

const EMPTY_COUNTS: TopBarCounts = {
  starMessage: 0,
  unreadMessage: 0,
  payment: 0,
  visitedPlan: 0,
  pendingAi: 0,
  duplicateProfiles: 0,
  requestCallBack: 0,
  inboundCalls: 0,
  report: 0,
  helpMsg: 0,
  approved: 0,
};

export default function AdminConsoleApp({
  initialSection = "dashboard",
}: {
  initialSection?: AdminSectionId;
}) {
  const location = useLocation();
  const navigate = useNavigate();

  const [checking, setChecking] = useState(true);
  const [staff, setStaff] = useState<AdminStaffUser | null>(null);
  const [counts, setCounts] = useState<TopBarCounts>(EMPTY_COUNTS);
  const [activeSection, setActiveSection] = useState<AdminSectionId>(() =>
    location.pathname === "/message/unseen" ? "messages_unseen" : initialSection,
  );
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null);
  const [jumpError, setJumpError] = useState<string | null>(null);
  const [showPwdModal, setShowPwdModal] = useState(false);
  const [show2FAModal, setShow2FAModal] = useState(false);

  const loadSession = useCallback(async () => {
    try {
      const me = await adminFetch<{ staff: AdminStaffUser; counts: TopBarCounts }>("/api/admin/auth/me");
      setStaff(me.staff);
      setCounts(me.counts);
    } catch {
      setStaff(null);
    } finally {
      setChecking(false);
    }
  }, []);

  useEffect(() => {
    loadSession();
  }, [loadSession]);

  useEffect(() => {
    if (location.pathname === "/message/unseen") {
      setActiveSection("messages_unseen");
    }
  }, [location.pathname]);

  const refreshCounts = useCallback(async () => {
    try {
      const me = await adminFetch<{ staff: AdminStaffUser; counts: TopBarCounts }>("/api/admin/auth/me");
      setCounts(me.counts);
    } catch {
      // Session expired after 30 min idle
      setStaff(null);
      saveStaffBearerToken(null);
    }
  }, []);

  const handleJumpSearch = async (q: string) => {
    setJumpError(null);
    try {
      const res = await adminFetch<{ memberId: string }>(`/api/admin/members/jump?q=${encodeURIComponent(q)}`);
      setSelectedMemberId(res.memberId);
      setActiveSection("member_detail");
    } catch (e) {
      setJumpError(e instanceof Error ? e.message : "Member not found.");
    }
  };

  const handleLogout = async () => {
    await adminFetch("/api/admin/auth/logout", { method: "POST" }).catch(() => {});
    saveStaffBearerToken(null);
    setStaff(null);
    navigate("/");
  };

  if (checking) {
    return (
      <div className="min-h-screen bg-[#0F172A] text-white flex items-center justify-center text-xs font-semibold">
        Loading Qabiltoo Admin...
      </div>
    );
  }

  if (!staff) {
    return (
      <AdminLoginPage
        onAuthenticated={(authenticatedStaff) => {
          setStaff(authenticatedStaff);
          refreshCounts();
        }}
      />
    );
  }

  const openMemberDetail = (memberId: string) => {
    setSelectedMemberId(memberId);
    setActiveSection("member_detail");
  };

  const renderSection = () => {
    if (activeSection === "dashboard") {
      return <AdminDashboardView onNavigate={(s) => setActiveSection(s)} />;
    }
    if (activeSection === "member_detail" && selectedMemberId) {
      return (
        <MemberDetailView
          memberId={selectedMemberId}
          staff={staff}
          onBack={() => setActiveSection("members_all")}
        />
      );
    }
    if (
      activeSection.startsWith("members_") ||
      activeSection.startsWith("pending_") ||
      activeSection === "approved_all" ||
      activeSection === "auto_closed"
    ) {
      return <MembersListPage section={activeSection} staff={staff} onViewMember={openMemberDetail} />;
    }
    if (activeSection === "ai_free" || activeSection === "ai_accepted" || activeSection === "ai_pending") {
      return (
        <AiApprovalPage
          section={activeSection}
          staff={staff}
          onNavigate={setActiveSection}
          onViewMember={openMemberDetail}
        />
      );
    }
    if (activeSection === "duplicates") {
      return <DuplicateProfilesPage staff={staff} onViewMember={openMemberDetail} />;
    }
    if (activeSection === "callbacks") {
      return (
        <RequestCallBackPage
          staff={staff}
          onViewMember={openMemberDetail}
          onRefreshCounts={refreshCounts}
        />
      );
    }
    if (activeSection === "payments" || activeSection === "sales_orders") {
      return (
        <PaymentInformationPage
          staff={staff}
          salesOrderView={activeSection === "sales_orders"}
          onViewMember={openMemberDetail}
          onRefreshCounts={refreshCounts}
        />
      );
    }
    if (activeSection === "visited_plans") {
      return (
        <UsersVisitedPlansPage
          staff={staff}
          onViewMember={openMemberDetail}
          onRefreshCounts={refreshCounts}
        />
      );
    }
    if (
      activeSection === "messages_unseen" ||
      activeSection === "messages_starred" ||
      activeSection === "messages_help"
    ) {
      return (
        <AdminMessagesPage
          section={activeSection}
          staff={staff}
          onNavigate={setActiveSection}
          onViewMember={openMemberDetail}
          onRefreshCounts={refreshCounts}
        />
      );
    }
    if (
      activeSection === "assisted_all" ||
      activeSection === "assisted_expired" ||
      activeSection === "assisted_empty" ||
      activeSection === "assisted_logs"
    ) {
      return (
        <AssistedMembersPage
          section={activeSection}
          staff={staff}
          onNavigate={setActiveSection}
          onViewMember={openMemberDetail}
        />
      );
    }
    if (activeSection === "wati") {
      return <SendProfileOnWatiPage staff={staff} />;
    }
    if (activeSection === "interests") {
      return <UsersInterestPage onViewMember={openMemberDetail} />;
    }
    if (
      activeSection === "web_dialer" ||
      activeSection === "inbound_calls" ||
      activeSection === "call_quality" ||
      activeSection === "inbound_duration"
    ) {
      return <CallCenterPages mode={activeSection} staff={staff} onViewMember={openMemberDetail} />;
    }
    if (activeSection === "reports") {
      return (
        <ReportsModerationPage
          staff={staff}
          onViewMember={openMemberDetail}
          onRefreshCounts={refreshCounts}
        />
      );
    }
    if (activeSection === "stories") {
      return <StoriesModerationPage staff={staff} />;
    }
    if (
      activeSection === "settings_frontend" ||
      activeSection === "settings_payments" ||
      activeSection === "settings_social" ||
      activeSection === "settings_model" ||
      activeSection === "daily_stats"
    ) {
      return <AdminInformativeSubPages section={activeSection} staff={staff} />;
    }
    if (activeSection === "access_logs") {
      return <AccessLogsPage />;
    }
    if (activeSection === "staff_manage") {
      return <StaffManagementPage currentStaff={staff} />;
    }
    return <AdminDashboardView onNavigate={setActiveSection} />;
  };

  return (
    <>
      <AdminLayoutShell
        staff={staff}
        counts={counts}
        activeSection={activeSection}
        onNavigate={(section) => {
          setJumpError(null);
          setActiveSection(section);
        }}
        onJumpSearch={handleJumpSearch}
        onLogout={handleLogout}
        onOpenChangePassword={() => setShowPwdModal(true)}
        onOpen2FA={() => setShow2FAModal(true)}
      >
        {jumpError && (
          <div className="rounded-lg bg-red-50 border border-red-200 px-3.5 py-2 text-xs font-semibold text-red-700">
            {jumpError}
          </div>
        )}
        {renderSection()}
      </AdminLayoutShell>

      {showPwdModal && <ChangePasswordModal onClose={() => setShowPwdModal(false)} />}
      {show2FAModal && <TwoFactorSetupModal onClose={() => setShow2FAModal(false)} />}
    </>
  );
}
