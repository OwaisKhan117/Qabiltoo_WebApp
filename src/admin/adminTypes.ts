export type StaffRole = "SUPER_ADMIN" | "ADMIN" | "SUPPORT" | "SALES" | "VIEWER";

export interface AdminStaffUser {
  id: string;
  staffId: string;
  email: string;
  employeeName: string;
  role: StaffRole;
  active: boolean;
  isDemo: boolean;
  twoFactorEnabled: boolean;
  lastLoginAt: number | null;
  createdAt: number;
}

export interface AdminAuthMeta {
  adminPath: string;
  demoMode: boolean;
  needsBootstrap: boolean;
}

export interface TopBarCounts {
  starMessage: number;
  unreadMessage: number;
  payment: number;
  visitedPlan: number;
  pendingAi: number;
  duplicateProfiles: number;
  requestCallBack: number;
  inboundCalls: number;
  report: number;
  helpMsg: number;
  approved: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface TableQuery {
  page: number;
  limit: 10 | 25 | 50 | 100;
  search: string;
  sortBy: string;
  sortDir: "asc" | "desc";
}

export type AdminSectionId =
  | "dashboard"
  | "members_all"
  | "members_free"
  | "members_unlimited"
  | "members_pending_otp"
  | "members_blocked"
  | "members_deleted"
  | "members_assisted_prediction"
  | "members_rejected"
  | "ai_free"
  | "ai_accepted"
  | "ai_pending"
  | "pending_all"
  | "pending_otp_yes"
  | "pending_otp_no"
  | "pending_discard"
  | "approved_all"
  | "auto_closed"
  | "assisted_all"
  | "assisted_expired"
  | "assisted_empty"
  | "assisted_logs"
  | "wati"
  | "callbacks"
  | "payments"
  | "sales_orders"
  | "visited_plans"
  | "interests"
  | "call_quality"
  | "web_dialer"
  | "inbound_calls"
  | "duplicates"
  | "messages_unseen"
  | "messages_starred"
  | "messages_help"
  | "reports"
  | "stories"
  | "settings_frontend"
  | "settings_payments"
  | "settings_social"
  | "inbound_duration"
  | "settings_model"
  | "access_logs"
  | "daily_stats"
  | "staff_manage"
  | "member_detail";

export interface MemberRow {
  id: string;
  memberCode: string;
  fullName: string;
  displayName: string;
  initials: string;
  gender: string;
  age: number;
  city: string;
  state: string;
  country: string;
  motherTongue: string;
  membershipTier: string;
  tier: string;
  completionPercent: number;
  createdBy: string;
  approvalStatus: string;
  otpVerified: boolean;
  blockedContact: boolean;
  assistedOptIn: boolean;
  assistedPredictionScore: number;
  rejectedReason: string;
  autoCloseReason: string;
  deletedAt: number | null;
  autoClosedAt: number | null;
  approvedByName: string | null;
  approvedAt: number | null;
  photoKey: string | null;
  photoPrivacy: string;
  contactEmail: string;
  contactPhone: string;
  education: string;
  profession: string;
  sect: string;
  bio: string;
  partnerPreference: string;
  waliName: string;
  waliRelation: string;
  idStatus: string;
  createdAt: number;
}

export interface CallBackRow {
  id: string;
  memberId: string;
  memberName: string;
  memberCode: string;
  photoKey: string | null;
  email: string;
  type: "Plan Page" | "suspicious" | "Support";
  status: "OPEN" | "IN_PROGRESS" | "DONE";
  assignedStaffId: string | null;
  eName: string;
  notes: string;
  seen: boolean;
  createdAt: number;
}

export interface PaymentOrderRow {
  id: string;
  orderCode: string;
  memberId: string;
  memberName: string;
  memberCode: string;
  photoKey: string | null;
  plan: string;
  amount: number;
  currency: "INR" | "SAR";
  gateway: string;
  gatewayOrderId: string | null;
  gatewayPaymentId: string | null;
  status: string;
  type: "Direct" | "Live Discount" | "QR Code" | "Admin";
  couponCode: string | null;
  eName: string;
  notes: string;
  seen: boolean;
  percent: number;
  createdAt: number;
}

export interface VisitedPlanRow {
  id: string;
  memberId: string;
  memberName: string;
  memberCode: string;
  photoKey: string | null;
  email: string;
  percent: number;
  device: "Android" | "iOS" | "Web";
  eName: string;
  seen: boolean;
  visitedAt: number;
}

export interface SupportThread {
  memberId: string;
  memberCode: string;
  memberName: string;
  photoKey: string | null;
  staffName: string;
  lastBody: string;
  lastAt: number;
  unreadCount: number;
  hasStarred: boolean;
  hasHelp: boolean;
}

export interface SupportMessageItem {
  id: string;
  memberId: string;
  staffId: string | null;
  eName: string;
  body: string;
  direction: "INBOUND" | "OUTBOUND";
  starred: boolean;
  isHelpMsg: boolean;
  readAt: number | null;
  createdAt: number;
}

export interface AiScreeningRow {
  memberId: string;
  memberCode: string;
  fullName: string;
  photoKey: string | null;
  membershipTier: string;
  completionPercent: number;
  result: "ACCEPTED" | "PENDING";
  score: number;
  reason: string;
  overriddenBy: string | null;
  modelUsed: string;
  createdAt: number;
}

export interface DuplicatePairItem {
  id: string;
  memberAId: string;
  memberBId: string;
  reason: string;
  confidence: number;
  status: "OPEN" | "MERGED" | "KEPT_BOTH" | "BLOCKED";
  memberA: MemberRow | null;
  memberB: MemberRow | null;
  createdAt: number;
}

export interface AssistedPlanRow {
  id: string;
  memberId: string;
  memberName: string;
  memberCode: string;
  city: string;
  planName: string;
  assignedStaffId: string;
  eName: string;
  status: "ACTIVE" | "EXPIRED";
  preScheduledProfileIds: string[];
  expiresAt: number;
  createdAt: number;
}

export interface AssistedLogRow {
  id: string;
  assistedPlanId: string;
  memberId: string;
  memberName: string;
  memberCode: string;
  eName: string;
  action: string;
  notes: string;
  createdAt: number;
}

export interface WatiShareRow {
  id: string;
  memberId: string;
  recipientName: string;
  sharedProfileId: string;
  sharedName: string;
  recipient: string;
  recipientType: string;
  channel: string;
  eName: string;
  templateName: string;
  messagePreview: string;
  status: string;
  createdAt: number;
}

export interface InterestRow {
  id: string;
  senderId: string;
  senderName: string;
  receiverId: string;
  receiverName: string;
  status: string;
  noteSnippet: string;
  createdAt: number;
}

export interface CallLogRow {
  id: string;
  memberId: string;
  memberName: string;
  memberCode: string;
  eName: string;
  direction: "INBOUND" | "OUTBOUND";
  channel: string;
  durationSec: number;
  outcome: string;
  qualityScore: number | null;
  notes: string;
  createdAt: number;
}

export interface ReportRow {
  id: string;
  reporterUid: string;
  reporterName: string;
  reportedProfileId: string;
  reportedMemberName: string;
  reason: string;
  details: string;
  status: "OPEN" | "REVIEWED" | "DISMISSED";
  eName?: string;
  resolution?: string;
  createdAt: number;
}

export interface AccessLogRow {
  id: string;
  staffId: string;
  staffName: string;
  role: string;
  action: string;
  resource: string;
  targetId: string;
  ip: string;
  details: string;
  createdAt: number;
}

export interface DashboardSummary {
  membersInfo: {
    totalMembers: number;
    unlimitedMembers: number;
    freeMembers: number;
    pendingMembers: number;
    blockedMembers: number;
  };
  storiesInfo: {
    totalStories: number;
    approvedStories: number;
    pendingStories: number;
  };
  dailyStats: Array<{
    date: string;
    signups: number;
    approvals: number;
    payments: number;
    messages: number;
    callbacks: number;
  }>;
  counts: TopBarCounts;
}

export interface AdminSettingsState {
  frontendPages: {
    aboutHero: string;
    faqIntro: string;
    contactHeadline: string;
    privacySummary: string;
    termsSummary: string;
    announcementBanner: string;
  };
  payments: {
    unlimited3mInr: number;
    unlimited6mInr: number;
    unlimitedUntilMarryInr: number;
    unlimited3mSar: number;
    unlimited6mSar: number;
    unlimitedUntilMarrySar: number;
    assistedPriceInr: number;
    assistedPriceSar: number;
    activeCurrency: "INR" | "SAR";
  };
  aiModel: {
    aiApprovalEnabled: boolean;
    aiRishtaEnabled: boolean;
    modelName: string;
    autoAcceptMinScore: number;
    flagDuplicateThreshold: number;
  };
  autoCloseRules: {
    inactiveDays: number;
    expiredPlanMinPercent: number;
  };
}

const STAFF_TOKEN_KEY = "qabiltoo_staff_bearer_v1";

export function saveStaffBearerToken(token: string | null): void {
  if (typeof window === "undefined") return;
  if (token) window.sessionStorage.setItem(STAFF_TOKEN_KEY, token);
  else window.sessionStorage.removeItem(STAFF_TOKEN_KEY);
}

export function getStaffBearerToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.sessionStorage.getItem(STAFF_TOKEN_KEY);
}

export async function adminFetch<T>(url: string, init?: RequestInit): Promise<T> {
  const token = getStaffBearerToken();
  const headers = new Headers(init?.headers || {});
  if (init?.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  const res = await fetch(url, {
    ...init,
    headers,
    credentials: "include",
  });
  const text = await res.text();
  let json: Record<string, unknown> = {};
  try {
    json = text ? (JSON.parse(text) as Record<string, unknown>) : {};
  } catch {
    json = {};
  }
  if (!res.ok) {
    throw new Error(typeof json.error === "string" ? json.error : `Request failed (${res.status})`);
  }
  return json as T;
}

export function buildTableQueryString(q: TableQuery, extra?: Record<string, string | boolean | undefined>): string {
  const params = new URLSearchParams();
  params.set("page", String(q.page));
  params.set("limit", String(q.limit));
  if (q.search.trim()) params.set("search", q.search.trim());
  params.set("sortBy", q.sortBy);
  params.set("sortDir", q.sortDir);
  if (extra) {
    for (const [k, v] of Object.entries(extra)) {
      if (v !== undefined && v !== "") params.set(k, String(v));
    }
  }
  return params.toString();
}

export function formatAdminDateTime(ts: number | null | undefined): string {
  if (!ts) return "—";
  return new Date(ts).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function triggerCsvDownload(filename: string, csvText: string): void {
  const blob = new Blob([csvText], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

const PHOTO_URLS: Record<string, string> = {
  profile_f1: "/assets/qabiltoo/profile_f1.webp",
  profile_f2: "/assets/qabiltoo/profile_f2.webp",
  profile_f3: "/assets/qabiltoo/profile_f3.webp",
  profile_f4: "/assets/qabiltoo/profile_f4.webp",
  profile_f5: "/assets/qabiltoo/profile_f5.webp",
  profile_f6: "/assets/qabiltoo/profile_f6.webp",
  profile_f7: "/assets/qabiltoo/profile_f7.webp",
  profile_f8: "/assets/qabiltoo/profile_f8.webp",
  profile_f9: "/assets/qabiltoo/profile_f9.webp",
  profile_f10: "/assets/qabiltoo/profile_f10.webp",
  profile_m1: "/assets/qabiltoo/profile_m1.webp",
  profile_m2: "/assets/qabiltoo/profile_m2.webp",
  profile_m3: "/assets/qabiltoo/profile_m3.webp",
  profile_m4: "/assets/qabiltoo/profile_m4.webp",
  profile_m5: "/assets/qabiltoo/profile_m5.webp",
  profile_m6: "/assets/qabiltoo/profile_m6.webp",
  profile_m7: "/assets/qabiltoo/profile_m7.webp",
  profile_m8: "/assets/qabiltoo/profile_m8.webp",
  profile_m9: "/assets/qabiltoo/profile_m9.webp",
  profile_m10: "/assets/qabiltoo/profile_m10.webp",
};

export function resolveMemberAvatarUrl(photoKey: string | null | undefined): string | null {
  if (!photoKey) return null;
  if (photoKey.startsWith("http") || photoKey.startsWith("/")) return photoKey;
  return PHOTO_URLS[photoKey] || null;
}
