import React, { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Bot,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  CreditCard,
  Eye,
  HeartHandshake,
  Headphones,
  LayoutDashboard,
  Lock,
  LogOut,
  Menu,
  MessageSquare,
  PhoneCall,
  PhoneIncoming,
  PowerOff,
  Search,
  Send,
  Shield,
  ShoppingBag,
  Sparkles,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import {
  resolveMemberAvatarUrl,
  type AdminSectionId,
  type AdminStaffUser,
  type PaginatedResponse,
  type TableQuery,
  type TopBarCounts,
} from "./adminTypes";

interface NavChild {
  id: AdminSectionId;
  label: string;
}

interface NavGroup {
  key: string;
  label: string;
  Icon: React.ComponentType<{ className?: string }>;
  id?: AdminSectionId;
  children?: NavChild[];
}

export const SIDEBAR_MENU: NavGroup[] = [
  {
    key: "dashboard",
    label: "Dashboard",
    Icon: LayoutDashboard,
    id: "dashboard",
  },
  {
    key: "members",
    label: "Members",
    Icon: Users,
    children: [
      { id: "members_all", label: "All Members" },
      { id: "members_free", label: "Free Members" },
      { id: "members_unlimited", label: "Unlimited Members" },
      { id: "members_pending_otp", label: "Pending With OTP Verify" },
      { id: "members_blocked", label: "Profile Blocked (contact)" },
      { id: "members_deleted", label: "Deleted Members" },
      { id: "members_assisted_prediction", label: "Assisted prediction members" },
      { id: "members_rejected", label: "Rejected members" },
    ],
  },
  {
    key: "ai_approval",
    label: "AI Approval",
    Icon: Bot,
    children: [
      { id: "ai_free", label: "AI Free Members" },
      { id: "ai_accepted", label: "Accepted By AI" },
      { id: "ai_pending", label: "AI Pending" },
    ],
  },
  {
    key: "pending_members",
    label: "Pending Members",
    Icon: Clock,
    children: [
      { id: "pending_all", label: "All Pending Members" },
      { id: "pending_otp_yes", label: "OTP Yes Pending Members" },
      { id: "pending_otp_no", label: "OTP No Pending Members" },
      { id: "pending_discard", label: "Discard Pending Members" },
    ],
  },
  {
    key: "approved",
    label: "Approved By Approval",
    Icon: CheckCircle2,
    children: [{ id: "approved_all", label: "All Approved" }],
  },
  {
    key: "auto_closed",
    label: "Auto Closed/delete Members",
    Icon: PowerOff,
    id: "auto_closed",
  },
  {
    key: "assisted",
    label: "Assisted Members List",
    Icon: Sparkles,
    children: [
      { id: "assisted_all", label: "All Assisted Members" },
      { id: "assisted_expired", label: "Expire Assisted Members" },
      { id: "assisted_empty", label: "Empty Pre Scheduled" },
      { id: "assisted_logs", label: "Assisted Logs" },
    ],
  },
  {
    key: "wati",
    label: "Send Profile On Wati",
    Icon: Send,
    id: "wati",
  },
  {
    key: "callbacks",
    label: "Request Call Back",
    Icon: PhoneIncoming,
    id: "callbacks",
  },
  {
    key: "payments",
    label: "Payment Information",
    Icon: CreditCard,
    id: "payments",
  },
  {
    key: "sales_orders",
    label: "Sales Order",
    Icon: ShoppingBag,
    id: "sales_orders",
  },
  {
    key: "visited_plans",
    label: "Users Visited Plans",
    Icon: Eye,
    id: "visited_plans",
  },
  {
    key: "interests",
    label: "Users Interest",
    Icon: HeartHandshake,
    id: "interests",
  },
  {
    key: "call_quality",
    label: "Sales Call Quality",
    Icon: Headphones,
    id: "call_quality",
  },
  {
    key: "web_dialer",
    label: "Web Dialer",
    Icon: PhoneCall,
    id: "web_dialer",
  },
];

export const SECTION_TITLES: Record<AdminSectionId, { title: string; breadcrumb: string; cardTitle: string }> = {
  dashboard: { title: "DASHBOARD", breadcrumb: "HOME > DASHBOARD", cardTitle: "Operations Overview" },
  members_all: { title: "ALL MEMBERS", breadcrumb: "HOME > MEMBERS > ALL MEMBERS", cardTitle: "All Members" },
  members_free: { title: "FREE MEMBERS", breadcrumb: "HOME > MEMBERS > FREE MEMBERS", cardTitle: "Free Members" },
  members_unlimited: { title: "UNLIMITED MEMBERS", breadcrumb: "HOME > MEMBERS > UNLIMITED MEMBERS", cardTitle: "Unlimited Members" },
  members_pending_otp: { title: "PENDING WITH OTP VERIFY", breadcrumb: "HOME > MEMBERS > OTP VERIFY", cardTitle: "Pending With OTP Verify" },
  members_blocked: { title: "PROFILE BLOCKED (CONTACT)", breadcrumb: "HOME > MEMBERS > BLOCKED", cardTitle: "Profile Blocked (contact)" },
  members_deleted: { title: "DELETED MEMBERS", breadcrumb: "HOME > MEMBERS > DELETED", cardTitle: "Deleted Members" },
  members_assisted_prediction: { title: "ASSISTED PREDICTION MEMBERS", breadcrumb: "HOME > MEMBERS > ASSISTED PREDICTION", cardTitle: "Assisted Prediction Members" },
  members_rejected: { title: "REJECTED MEMBERS", breadcrumb: "HOME > MEMBERS > REJECTED", cardTitle: "Rejected Members" },
  ai_free: { title: "AI FREE MEMBERS", breadcrumb: "HOME > AI APPROVAL > AI FREE MEMBERS", cardTitle: "AI Free Members" },
  ai_accepted: { title: "ACCEPTED BY AI", breadcrumb: "HOME > AI APPROVAL > ACCEPTED BY AI", cardTitle: "Accepted By AI" },
  ai_pending: { title: "AI PENDING", breadcrumb: "HOME > AI APPROVAL > AI PENDING", cardTitle: "AI Pending Review" },
  pending_all: { title: "ALL PENDING MEMBERS", breadcrumb: "HOME > PENDING MEMBERS > ALL", cardTitle: "All Pending Members" },
  pending_otp_yes: { title: "OTP YES PENDING MEMBERS", breadcrumb: "HOME > PENDING MEMBERS > OTP YES", cardTitle: "OTP Yes Pending Members" },
  pending_otp_no: { title: "OTP NO PENDING MEMBERS", breadcrumb: "HOME > PENDING MEMBERS > OTP NO", cardTitle: "OTP No Pending Members" },
  pending_discard: { title: "DISCARD PENDING MEMBERS", breadcrumb: "HOME > PENDING MEMBERS > DISCARD", cardTitle: "Discard Pending Members" },
  approved_all: { title: "ALL APPROVED MEMBERS", breadcrumb: "HOME > APPROVED BY APPROVAL > ALL", cardTitle: "All Approved" },
  auto_closed: { title: "AUTO CLOSED / DELETE MEMBERS", breadcrumb: "HOME > AUTO CLOSED", cardTitle: "Auto Closed & Restorable Profiles" },
  assisted_all: { title: "ALL ASSISTED MEMBERS", breadcrumb: "HOME > ASSISTED MEMBERS > ALL", cardTitle: "All Assisted Members" },
  assisted_expired: { title: "EXPIRE ASSISTED MEMBERS", breadcrumb: "HOME > ASSISTED MEMBERS > EXPIRED", cardTitle: "Expire Assisted Members" },
  assisted_empty: { title: "EMPTY PRE SCHEDULED", breadcrumb: "HOME > ASSISTED MEMBERS > EMPTY SCHEDULE", cardTitle: "Empty Pre Scheduled" },
  assisted_logs: { title: "ASSISTED LOGS", breadcrumb: "HOME > ASSISTED MEMBERS > LOGS", cardTitle: "Assisted Logs" },
  wati: { title: "SEND PROFILE ON WATI", breadcrumb: "HOME > SEND PROFILE ON WATI", cardTitle: "WhatsApp / Wati Profile Dispatch" },
  callbacks: { title: "MEMBER REQUEST FOR CALL", breadcrumb: "HOME > REQUEST CALL BACK", cardTitle: "Request Call Back" },
  payments: { title: "PAYMENT INFORMATION", breadcrumb: "HOME > PAYMENT INFORMATION", cardTitle: "Payment Information" },
  sales_orders: { title: "SALES ORDER", breadcrumb: "HOME > SALES ORDER", cardTitle: "Sales Orders" },
  visited_plans: { title: "MEMBER VISITED PLANS PAGE", breadcrumb: "HOME > USERS VISITED PLANS", cardTitle: "Users Visiting Plans Page" },
  interests: { title: "USERS INTEREST", breadcrumb: "HOME > USERS INTEREST", cardTitle: "Member Proposals & Interests (Read-Only)" },
  call_quality: { title: "SALES CALL QUALITY", breadcrumb: "HOME > SALES CALL QUALITY", cardTitle: "Call Quality Assurance" },
  web_dialer: { title: "WEB DIALER", breadcrumb: "HOME > WEB DIALER", cardTitle: "Counselor Web Dialer & Call Logs" },
  inbound_calls: { title: "INBOUND CALLS", breadcrumb: "HOME > INBOUND CALLS", cardTitle: "Inbound Call Queue & Log" },
  duplicates: { title: "DUPLICATE PROFILES", breadcrumb: "HOME > DUPLICATE PROFILES", cardTitle: "Duplicate Profile Detection" },
  messages_unseen: { title: "UNSEEN MESSAGES", breadcrumb: "HOME > MESSAGES > UNSEEN", cardTitle: "Unseen Messages" },
  messages_starred: { title: "STARRED MESSAGES", breadcrumb: "HOME > MESSAGES > STARRED", cardTitle: "Starred & Important Messages" },
  messages_help: { title: "HELP MESSAGES", breadcrumb: "HOME > MESSAGES > HELP MSG", cardTitle: "Member Help Desk Messages" },
  reports: { title: "MODERATION REPORTS", breadcrumb: "HOME > REPORT", cardTitle: "Safety & Etiquette Reports" },
  stories: { title: "STORIES INFORMATIONS", breadcrumb: "HOME > STORIES", cardTitle: "Success Story Moderation" },
  settings_frontend: { title: "FRONTEND PAGES SETTINGS", breadcrumb: "HOME > INFORMATIVES > FRONTEND PAGES", cardTitle: "Frontend Pages & Banners" },
  settings_payments: { title: "PAYMENTS SETTINGS", breadcrumb: "HOME > INFORMATIVES > PAYMENTS SETTINGS", cardTitle: "Plans, INR/SAR Pricing & Coupons" },
  settings_social: { title: "SOCIAL COMMENTS SETTINGS", breadcrumb: "HOME > INFORMATIVES > SOCIAL COMMENTS", cardTitle: "Testimonials & Comments Moderation" },
  inbound_duration: { title: "INBOUND DURATION", breadcrumb: "HOME > INFORMATIVES > INBOUND DURATION", cardTitle: "Inbound Call Duration Report" },
  settings_model: { title: "AI MODEL SETTINGS", breadcrumb: "HOME > INFORMATIVES > MODEL", cardTitle: "AI Approval & AI Rishta Model Settings" },
  access_logs: { title: "ACCESS LOGS", breadcrumb: "HOME > INFORMATIVES > ACCESS LOGS", cardTitle: "Immutable Staff Audit & Access Logs" },
  daily_stats: { title: "DAILY STATS", breadcrumb: "HOME > INFORMATIVES > DAILY STATS", cardTitle: "Daily Signups, Approvals, Payments & Callbacks" },
  staff_manage: { title: "STAFF MANAGEMENT", breadcrumb: "HOME > STAFF MANAGEMENT", cardTitle: "Staff Accounts & Roles" },
  member_detail: { title: "MEMBER PROFILE VIEW", breadcrumb: "HOME > MEMBERS > PROFILE", cardTitle: "Full Member Record" },
};

export function MemberAvatarCell({
  name,
  photoKey,
  subtitle,
}: {
  name: string;
  photoKey?: string | null;
  subtitle?: string;
}) {
  const url = resolveMemberAvatarUrl(photoKey);
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((x) => x[0]?.toUpperCase() || "")
    .join("");
  return (
    <div className="flex items-center gap-2.5 min-w-[150px]">
      {url ? (
        <img
          src={url}
          alt={name}
          className="w-9 h-9 rounded-full object-cover border border-slate-200 shrink-0"
        />
      ) : (
        <div className="w-9 h-9 rounded-full bg-[#1E2647] text-white text-xs font-bold flex items-center justify-center shrink-0">
          {initials || "Q"}
        </div>
      )}
      <div className="min-w-0">
        <p className="text-xs font-bold text-slate-900 truncate">{name}</p>
        {subtitle && <p className="text-[11px] text-slate-500 truncate">{subtitle}</p>}
      </div>
    </div>
  );
}

export interface DataTableColumn<T> {
  key: string;
  label: string;
  sortable?: boolean;
  render: (row: T) => React.ReactNode;
}

export function AdminDataTable<T extends { id?: string; memberId?: string }>({
  columns,
  data,
  query,
  onQueryChange,
  loading,
  emptyLabel = "No matching records found.",
  selectable,
  selectedIds,
  onToggleSelect,
  onToggleSelectAll,
}: {
  columns: DataTableColumn<T>[];
  data: PaginatedResponse<T>;
  query: TableQuery;
  onQueryChange: (next: TableQuery) => void;
  loading?: boolean;
  emptyLabel?: string;
  selectable?: boolean;
  selectedIds?: string[];
  onToggleSelect?: (id: string) => void;
  onToggleSelectAll?: (ids: string[]) => void;
}) {
  const start = data.total === 0 ? 0 : (data.page - 1) * data.limit + 1;
  const end = Math.min(data.total, data.page * data.limit);
  const pageIds = data.items.map((row) => String(row.id || row.memberId || ""));

  const handleSort = (key: string) => {
    if (query.sortBy === key) {
      onQueryChange({ ...query, page: 1, sortDir: query.sortDir === "asc" ? "desc" : "asc" });
    } else {
      onQueryChange({ ...query, page: 1, sortBy: key, sortDir: "desc" });
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 text-xs text-slate-600">
        <div className="flex items-center gap-2">
          <span>Show</span>
          <select
            aria-label="Show entries"
            value={query.limit}
            onChange={(e) =>
              onQueryChange({ ...query, page: 1, limit: Number(e.target.value) as 10 | 25 | 50 | 100 })
            }
            className="rounded border border-slate-300 bg-white px-2 py-1 text-xs font-semibold text-slate-800"
          >
            <option value={10}>10</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
            <option value={100}>100</option>
          </select>
          <span>entries</span>
        </div>

        <div className="flex items-center gap-2">
          <span>Search:</span>
          <input
            type="search"
            value={query.search}
            onChange={(e) => onQueryChange({ ...query, page: 1, search: e.target.value })}
            placeholder="Filter table..."
            className="rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-800 w-48 sm:w-56"
          />
        </div>
      </div>

      <div className="overflow-x-auto border border-slate-200 rounded-lg">
        <table className="w-full text-xs text-left border-collapse">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase text-[11px]">
            <tr>
              {selectable && (
                <th className="py-2.5 px-3 w-8">
                  <input
                    type="checkbox"
                    aria-label="Select all rows"
                    checked={pageIds.length > 0 && pageIds.every((id) => selectedIds?.includes(id))}
                    onChange={() => onToggleSelectAll?.(pageIds)}
                  />
                </th>
              )}
              {columns.map((col) => (
                <th key={col.key} className="py-2.5 px-3 font-bold whitespace-nowrap">
                  {col.sortable ? (
                    <button
                      type="button"
                      onClick={() => handleSort(col.key)}
                      className="inline-flex items-center gap-1 hover:text-slate-900"
                    >
                      <span>{col.label}</span>
                      {query.sortBy === col.key ? (
                        query.sortDir === "asc" ? (
                          <ArrowUp className="w-3 h-3 text-[#2563EB]" />
                        ) : (
                          <ArrowDown className="w-3 h-3 text-[#2563EB]" />
                        )
                      ) : (
                        <ArrowUpDown className="w-3 h-3 text-slate-400" />
                      )}
                    </button>
                  ) : (
                    col.label
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {loading && data.items.length === 0 ? (
              <tr>
                <td colSpan={columns.length + (selectable ? 1 : 0)} className="py-8 text-center text-slate-400">
                  Loading records...
                </td>
              </tr>
            ) : data.items.length === 0 ? (
              <tr>
                <td colSpan={columns.length + (selectable ? 1 : 0)} className="py-8 text-center text-slate-500">
                  {emptyLabel}
                </td>
              </tr>
            ) : (
              data.items.map((row, idx) => {
                const rowId = String(row.id || row.memberId || idx);
                return (
                  <tr key={rowId} className="hover:bg-slate-50/80">
                    {selectable && (
                      <td className="py-2.5 px-3">
                        <input
                          type="checkbox"
                          aria-label={`Select row ${rowId}`}
                          checked={Boolean(selectedIds?.includes(rowId))}
                          onChange={() => onToggleSelect?.(rowId)}
                        />
                      </td>
                    )}
                    {columns.map((col) => (
                      <td key={col.key} className="py-2.5 px-3 align-middle">
                        {col.render(row)}
                      </td>
                    ))}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-slate-600">
        <p>
          Showing {start} to {end} of {data.total} entries
        </p>
        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={data.page <= 1}
            onClick={() => onQueryChange({ ...query, page: Math.max(1, data.page - 1) })}
            className="px-2.5 py-1 rounded border border-slate-300 bg-white disabled:opacity-40"
          >
            Previous
          </button>
          <span className="px-3 py-1 rounded bg-[#1E2647] text-white font-bold tabular-nums">
            {data.page} / {data.totalPages}
          </span>
          <button
            type="button"
            disabled={data.page >= data.totalPages}
            onClick={() => onQueryChange({ ...query, page: Math.min(data.totalPages, data.page + 1) })}
            className="px-2.5 py-1 rounded border border-slate-300 bg-white disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}

export function AdminLayoutShell({
  staff,
  counts,
  activeSection,
  onNavigate,
  onJumpSearch,
  onLogout,
  onOpenChangePassword,
  onOpen2FA,
  headerActions,
  children,
}: {
  staff: AdminStaffUser;
  counts: TopBarCounts;
  activeSection: AdminSectionId;
  onNavigate: (section: AdminSectionId) => void;
  onJumpSearch: (query: string) => void;
  onLogout: () => void;
  onOpenChangePassword: () => void;
  onOpen2FA: () => void;
  headerActions?: React.ReactNode;
  children: React.ReactNode;
}) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [jumpInput, setJumpInput] = useState("");
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    members: true,
    ai_approval: true,
    pending_members: false,
    approved: false,
    assisted: false,
  });

  const activeParentKey = SIDEBAR_MENU.find((g) => g.children?.some((c) => c.id === activeSection))?.key;

  const toggleGroup = (key: string) => {
    setOpenGroups((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleJump = (e: React.FormEvent) => {
    e.preventDefault();
    if (jumpInput.trim()) onJumpSearch(jumpInput.trim());
  };

  const topPills: Array<{ label: string; count: number; target: AdminSectionId }> = [
    { label: "Star Message", count: counts.starMessage, target: "messages_starred" },
    { label: "Unread Message", count: counts.unreadMessage, target: "messages_unseen" },
    { label: "Payment", count: counts.payment, target: "payments" },
    { label: "Visited Plan", count: counts.visitedPlan, target: "visited_plans" },
    { label: "Pending AI", count: counts.pendingAi, target: "ai_pending" },
    { label: "Duplicate Profiles", count: counts.duplicateProfiles, target: "duplicates" },
    { label: "Request Call Back", count: counts.requestCallBack, target: "callbacks" },
    { label: "Inbound Calls", count: counts.inboundCalls, target: "inbound_calls" },
    { label: "Report", count: counts.report, target: "reports" },
    { label: "Help Msg", count: counts.helpMsg, target: "messages_help" },
    { label: "Approved", count: counts.approved, target: "approved_all" },
  ];

  const meta = SECTION_TITLES[activeSection] || SECTION_TITLES.dashboard;

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full bg-[#161B33] text-slate-200 select-none">
      {/* Brand top */}
      <div className="h-14 px-4 flex items-center justify-between border-b border-white/10 shrink-0">
        <div className="flex items-center gap-2.5">
          <img
            src="/assets/aistudio/WhatsApp_Image_2026-12-22_at_5.45.22_PM_f68b000a.jpeg"
            alt="Qabiltoo"
            className="w-8 h-8 rounded-lg object-cover bg-white border border-amber-400/50"
          />
          {!sidebarCollapsed && (
            <span className="font-bold text-base tracking-tight text-white">Qabiltoo</span>
          )}
        </div>
        <button
          type="button"
          onClick={() => setMobileDrawerOpen(false)}
          className="lg:hidden text-slate-300"
          aria-label="Close sidebar"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Member Jump Search ("Enter Member Id") */}
      {!sidebarCollapsed && (
        <form onSubmit={handleJump} className="p-3 border-b border-white/10">
          <div className="flex rounded-md overflow-hidden bg-[#1E2647] border border-white/15">
            <input
              type="text"
              value={jumpInput}
              onChange={(e) => setJumpInput(e.target.value)}
              placeholder="Enter Member Id"
              aria-label="Enter Member Id"
              className="flex-1 min-w-0 bg-transparent px-2.5 py-2 text-xs text-white placeholder:text-slate-400 focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Jump to member"
              className="px-2.5 bg-[#DC2626] hover:bg-[#B91C1C] text-white flex items-center justify-center"
            >
              <Search className="w-3.5 h-3.5" />
            </button>
          </div>
        </form>
      )}

      {/* Navigation items */}
      <nav aria-label="Admin Sidebar" className="flex-1 overflow-y-auto py-2 px-2 space-y-0.5 text-xs">
        {SIDEBAR_MENU.map((group) => {
          const Icon = group.Icon;
          const isGroupOpen = openGroups[group.key] || activeParentKey === group.key;
          const isDirectActive = group.id === activeSection;

          if (group.id) {
            return (
              <button
                key={group.key}
                type="button"
                onClick={() => {
                  onNavigate(group.id!);
                  setMobileDrawerOpen(false);
                }}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg font-medium transition text-left ${
                  isDirectActive
                    ? "bg-[#27325C] text-white border-l-4 border-[#DC2626]"
                    : "text-slate-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {!sidebarCollapsed && <span className="truncate">{group.label}</span>}
              </button>
            );
          }

          return (
            <div key={group.key} className="space-y-0.5">
              <button
                type="button"
                onClick={() => (sidebarCollapsed ? setSidebarCollapsed(false) : toggleGroup(group.key))}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg font-medium transition text-left ${
                  activeParentKey === group.key
                    ? "bg-[#27325C] text-white"
                    : "text-slate-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" />
                  {!sidebarCollapsed && <span className="truncate">{group.label}</span>}
                </span>
                {!sidebarCollapsed &&
                  (isGroupOpen ? <ChevronDown className="w-3.5 h-3.5 shrink-0" /> : <ChevronRight className="w-3.5 h-3.5 shrink-0" />)}
              </button>

              {!sidebarCollapsed && isGroupOpen && group.children && (
                <div className="pl-7 pr-1 space-y-0.5">
                  {group.children.map((child) => {
                    const childActive = child.id === activeSection;
                    return (
                      <button
                        key={child.id}
                        type="button"
                        onClick={() => {
                          onNavigate(child.id);
                          setMobileDrawerOpen(false);
                        }}
                        className={`w-full text-left px-2.5 py-2 rounded-md text-[11px] font-medium transition ${
                          childActive
                            ? "bg-[#314073] text-white font-bold"
                            : "text-slate-300 hover:bg-white/10 hover:text-white"
                        }`}
                      >
                        {child.label}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}

        <div className="pt-2 mt-2 border-t border-white/10 space-y-0.5">
          <button
            type="button"
            onClick={() => {
              onNavigate("messages_unseen");
              setMobileDrawerOpen(false);
            }}
            className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg font-medium text-left ${
              activeSection.startsWith("messages_")
                ? "bg-[#27325C] text-white border-l-4 border-[#DC2626]"
                : "text-slate-300 hover:bg-white/10"
            }`}
          >
            <MessageSquare className="w-4 h-4 shrink-0" />
            {!sidebarCollapsed && <span>Unseen Messages</span>}
          </button>

          {staff.role === "SUPER_ADMIN" && (
            <button
              type="button"
              onClick={() => {
                onNavigate("staff_manage");
                setMobileDrawerOpen(false);
              }}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg font-medium text-left ${
                activeSection === "staff_manage"
                  ? "bg-[#27325C] text-white border-l-4 border-[#DC2626]"
                  : "text-slate-300 hover:bg-white/10"
              }`}
            >
              <Shield className="w-4 h-4 shrink-0" />
              {!sidebarCollapsed && <span>Staff Management</span>}
            </button>
          )}
        </div>
      </nav>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F1F5F9] text-slate-900">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 transition-all duration-200 ${
          sidebarCollapsed ? "w-16" : "w-64"
        }`}
      >
        <div className="sticky top-0 h-screen">{renderSidebarContent()}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileDrawerOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="w-72 max-w-[85vw] h-full shadow-2xl">{renderSidebarContent()}</div>
          <div className="flex-1 bg-black/50" onClick={() => setMobileDrawerOpen(false)} />
        </div>
      )}

      {/* Right Main Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-3 sm:px-4 py-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <button
              type="button"
              aria-label="Toggle navigation menu"
              onClick={() => {
                if (window.innerWidth < 1024) setMobileDrawerOpen((v) => !v);
                else setSidebarCollapsed((v) => !v);
              }}
              className="p-2 rounded-lg border border-slate-200 hover:bg-slate-100 shrink-0"
            >
              <Menu className="w-4 h-4 text-slate-700" />
            </button>

            {/* Row of 11 Red Pill Quick-Links */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
              {topPills.map((pill) => (
                <button
                  key={pill.label}
                  type="button"
                  onClick={() => onNavigate(pill.target)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#DC2626] hover:bg-[#B91C1C] text-white text-[11px] font-semibold whitespace-nowrap shrink-0 shadow-xs"
                >
                  <span>{pill.label}</span>
                  <span className="px-1.5 py-0.2 rounded-full bg-white text-[#DC2626] text-[10px] font-extrabold tabular-nums">
                    {pill.count}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Right Staff Profile Menu */}
          <div className="relative shrink-0 flex items-center gap-2">
            {staff.isDemo && (
              <span className="hidden sm:inline-flex items-center gap-1 px-2 py-1 rounded bg-amber-100 text-amber-900 text-[10px] font-bold">
                <Lock className="w-3 h-3" /> DEMO READ-ONLY
              </span>
            )}
            <button
              type="button"
              onClick={() => setProfileMenuOpen((v) => !v)}
              className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold"
            >
              <UserCheck className="w-4 h-4 text-[#1E2647]" />
              <span className="hidden sm:inline">{staff.employeeName}</span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>

            {profileMenuOpen && (
              <div className="absolute right-0 top-11 w-52 rounded-xl bg-white border border-slate-200 shadow-lg py-1.5 z-50 text-xs">
                <div className="px-3 py-2 border-b border-slate-100">
                  <p className="font-bold text-slate-900">{staff.employeeName}</p>
                  <p className="text-[11px] text-slate-500">{staff.role}</p>
                </div>
                {!staff.isDemo && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileMenuOpen(false);
                        onOpenChangePassword();
                      }}
                      className="w-full text-left px-3 py-2 hover:bg-slate-50 font-medium"
                    >
                      Change Password
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileMenuOpen(false);
                        onOpen2FA();
                      }}
                      className="w-full text-left px-3 py-2 hover:bg-slate-50 font-medium"
                    >
                      2FA Authenticator
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setProfileMenuOpen(false);
                    onLogout();
                  }}
                  className="w-full text-left px-3 py-2 hover:bg-red-50 text-red-700 font-bold flex items-center gap-1.5"
                >
                  <LogOut className="w-3.5 h-3.5" /> Logout
                </button>
              </div>
            )}
          </div>
        </header>

        {/* Page Title + Breadcrumb */}
        <main className="flex-1 p-4 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <h1 className="text-lg sm:text-xl font-extrabold tracking-wide text-slate-900 uppercase">
                {meta.title}
              </h1>
              <p className="text-[11px] font-semibold text-slate-500 tracking-wide">{meta.breadcrumb}</p>
            </div>
            {headerActions && <div className="flex flex-wrap items-center gap-2">{headerActions}</div>}
          </div>

          {children}
        </main>
      </div>
    </div>
  );
}
