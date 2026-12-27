import React, { useCallback, useEffect, useState } from "react";
import {
  Activity,
  BarChart3,
  Bot,
  CheckCircle2,
  Clock,
  CreditCard,
  FileText,
  Heart,
  Lock,
  MessageSquareText,
  PhoneIncoming,
  Plus,
  ShieldAlert,
  Sparkles,
  Trash2,
  Users,
} from "lucide-react";
import {
  adminFetch,
  buildTableQueryString,
  formatAdminDateTime,
  type AdminSectionId,
  type AdminSettingsState,
  type AdminStaffUser,
  type DashboardSummary,
  type PaginatedResponse,
  type TableQuery,
} from "./adminTypes";
import { AdminDataTable } from "./AdminLayoutShell";

interface StoryRow {
  id: string;
  coupleNames: string;
  title: string;
  quote: string;
  story: string;
  city: string;
  country: string;
  marriedAt: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  createdAt: number;
}

interface SocialCommentRow {
  id: string;
  author: string;
  city: string;
  body: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  createdAt: number;
}

interface CouponRow {
  id: string;
  code: string;
  discountPercent: number;
  currency: "ALL" | "INR" | "SAR";
  active: boolean;
  createdAt: number;
}

export function AdminDashboardView({
  onNavigate,
}: {
  onNavigate: (section: AdminSectionId) => void;
}) {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    adminFetch<DashboardSummary>("/api/admin/dashboard")
      .then(setSummary)
      .catch((e) => setError(e instanceof Error ? e.message : "Could not load dashboard."));
  }, []);

  if (error) {
    return <div className="bg-white rounded-xl border border-red-200 p-5 text-xs font-semibold text-red-700">{error}</div>;
  }
  if (!summary) {
    return <div className="bg-white rounded-xl border border-slate-200 p-6 text-xs text-slate-500">Loading dashboard metrics...</div>;
  }

  const memberCards: Array<{ label: string; count: number; target: AdminSectionId; Icon: React.ComponentType<{ className?: string }>; accent: string }> = [
    { label: "Total Members", count: summary.membersInfo.totalMembers, target: "members_all", Icon: Users, accent: "border-l-[#1E2647] text-[#1E2647]" },
    { label: "Unlimited Members", count: summary.membersInfo.unlimitedMembers, target: "members_unlimited", Icon: Sparkles, accent: "border-l-[#D4AF37] text-[#B45309]" },
    { label: "Free Members", count: summary.membersInfo.freeMembers, target: "members_free", Icon: Users, accent: "border-l-[#2563EB] text-[#2563EB]" },
    { label: "Pending Members", count: summary.membersInfo.pendingMembers, target: "pending_all", Icon: Clock, accent: "border-l-[#F59E0B] text-[#D97706]" },
    { label: "Blocked Members", count: summary.membersInfo.blockedMembers, target: "members_blocked", Icon: ShieldAlert, accent: "border-l-[#DC2626] text-[#DC2626]" },
  ];

  const storyCards: Array<{ label: string; count: number; target: AdminSectionId; accent: string }> = [
    { label: "Total Stories", count: summary.storiesInfo.totalStories, target: "stories", accent: "border-l-[#1E2647]" },
    { label: "Approved Stories", count: summary.storiesInfo.approvedStories, target: "stories", accent: "border-l-[#16A34A]" },
    { label: "Pending Stories", count: summary.storiesInfo.pendingStories, target: "stories", accent: "border-l-[#DC2626]" },
  ];

  const informativeTiles: Array<{ label: string; desc: string; target: AdminSectionId; Icon: React.ComponentType<{ className?: string }> }> = [
    { label: "Frontend Pages Settings", desc: "About, FAQ, Contact, Privacy, Terms & Banners", target: "settings_frontend", Icon: FileText },
    { label: "Payments Settings", desc: "INR/SAR Plans, Coupons & Gateway Status", target: "settings_payments", Icon: CreditCard },
    { label: "Social Comments Settings", desc: "Moderate community testimonials & comments", target: "settings_social", Icon: MessageSquareText },
    { label: "Inbound Duration", desc: "Call-duration report by staff & outcome", target: "inbound_duration", Icon: PhoneIncoming },
    { label: "Model", desc: "AI Approval & AI Rishta toggles & thresholds", target: "settings_model", Icon: Bot },
    { label: "Access Logs", desc: "Immutable staff login, PII reveal & edits", target: "access_logs", Icon: Lock },
    { label: "Daily Stats", desc: "Daily signups, approvals, payments & callbacks", target: "daily_stats", Icon: BarChart3 },
  ];

  return (
    <div className="space-y-6">
      {/* Member Informations */}
      <section className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">
        <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wide">Member Informations</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          {memberCards.map((c) => {
            const Icon = c.Icon;
            return (
              <button
                key={c.label}
                type="button"
                onClick={() => onNavigate(c.target)}
                className={`text-left rounded-xl border border-slate-200 border-l-4 ${c.accent} bg-white hover:bg-slate-50 p-4 transition flex items-center justify-between gap-3`}
              >
                <div>
                  <p className="text-xs font-semibold text-slate-500">{c.label}</p>
                  <p className="text-2xl font-extrabold text-slate-900 tabular-nums mt-1">{c.count}</p>
                </div>
                <Icon className="w-7 h-7 opacity-80 shrink-0" />
              </button>
            );
          })}
        </div>
      </section>

      {/* Stories Informations */}
      <section className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">
        <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wide">Stories Informations</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          {storyCards.map((c) => (
            <button
              key={c.label}
              type="button"
              onClick={() => onNavigate(c.target)}
              className={`text-left rounded-xl border border-slate-200 border-l-4 ${c.accent} bg-white hover:bg-slate-50 p-4 transition flex items-center justify-between`}
            >
              <div>
                <p className="text-xs font-semibold text-slate-500">{c.label}</p>
                <p className="text-2xl font-extrabold text-slate-900 tabular-nums mt-1">{c.count}</p>
              </div>
              <Heart className="w-6 h-6 text-[#0B5345]" />
            </button>
          ))}
        </div>
      </section>

      {/* Informatives */}
      <section className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">
        <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wide">Informatives</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {informativeTiles.map((tile) => {
            const Icon = tile.Icon;
            return (
              <button
                key={tile.label}
                type="button"
                onClick={() => onNavigate(tile.target)}
                className="text-left rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-white hover:border-[#2563EB] p-4 transition space-y-2"
              >
                <div className="flex items-center gap-2 text-[#1E2647]">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="text-xs font-bold">{tile.label}</span>
                </div>
                <p className="text-[11px] text-slate-500">{tile.desc}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Quick Daily Snapshot */}
      <section className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Activity className="w-4 h-4 text-[#16A34A]" /> 7-Day Activity Snapshot
          </h2>
          <button
            type="button"
            onClick={() => onNavigate("daily_stats")}
            className="text-xs font-semibold text-[#2563EB] hover:underline"
          >
            Open Full Daily Stats →
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead className="bg-slate-50 text-slate-500 uppercase text-[11px] border-b border-slate-200">
              <tr>
                <th className="py-2 px-3">Date</th>
                <th className="py-2 px-3">Signups</th>
                <th className="py-2 px-3">Approvals</th>
                <th className="py-2 px-3">Payments</th>
                <th className="py-2 px-3">Messages</th>
                <th className="py-2 px-3">Callbacks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {summary.dailyStats.map((d) => (
                <tr key={d.date}>
                  <td className="py-2 px-3 font-semibold">{d.date}</td>
                  <td className="py-2 px-3 tabular-nums">{d.signups}</td>
                  <td className="py-2 px-3 tabular-nums">{d.approvals}</td>
                  <td className="py-2 px-3 tabular-nums">{d.payments}</td>
                  <td className="py-2 px-3 tabular-nums">{d.messages}</td>
                  <td className="py-2 px-3 tabular-nums">{d.callbacks}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export function StoriesModerationPage({ staff }: { staff: AdminStaffUser }) {
  const [query, setQuery] = useState<TableQuery>({ page: 1, limit: 10, search: "", sortBy: "createdAt", sortDir: "desc" });
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [data, setData] = useState<PaginatedResponse<StoryRow>>({ items: [], total: 0, page: 1, limit: 10, totalPages: 1 });
  const [editing, setEditing] = useState<StoryRow | null>(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ coupleNames: "", title: "", quote: "", story: "", city: "Mumbai", country: "India", marriedAt: "June 2026" });
  const [err, setErr] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const qs = buildTableQueryString(query, { status: statusFilter });
      const res = await adminFetch<PaginatedResponse<StoryRow>>(`/api/admin/stories?${qs}`);
      setData(res);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Failed to load stories.");
    }
  }, [query, statusFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const readOnly = staff.isDemo || staff.role === "VIEWER";

  const handleStatus = async (id: string, status: "APPROVED" | "REJECTED") => {
    setErr(null);
    try {
      await adminFetch(`/api/admin/stories/${id}`, { method: "PATCH", body: JSON.stringify({ status }) });
      await load();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Action blocked.");
    }
  };

  const handleDelete = async (id: string) => {
    setErr(null);
    try {
      await adminFetch(`/api/admin/stories/${id}`, { method: "DELETE" });
      await load();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Delete failed.");
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-bold text-slate-900">Success Story Moderation</h2>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded border border-slate-300 px-2.5 py-1 text-xs"
          >
            <option value="ALL">All Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </div>
        <button
          type="button"
          disabled={readOnly}
          onClick={() => setCreating(true)}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#16A34A] text-white text-xs font-bold disabled:opacity-40"
        >
          <Plus className="w-3.5 h-3.5" /> Add Story
        </button>
      </div>

      {err && <p className="text-xs text-red-700 bg-red-50 p-2.5 rounded">{err}</p>}

      <AdminDataTable
        query={query}
        onQueryChange={setQuery}
        data={data}
        columns={[
          { key: "coupleNames", label: "Couple", render: (r) => <span className="font-bold">{r.coupleNames}</span> },
          { key: "title", label: "Title", sortable: true, render: (r) => r.title },
          { key: "city", label: "Location", render: (r) => `${r.city}, ${r.country}` },
          {
            key: "status",
            label: "Status",
            sortable: true,
            render: (r) => (
              <span
                className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                  r.status === "APPROVED"
                    ? "bg-green-100 text-green-800"
                    : r.status === "REJECTED"
                      ? "bg-red-100 text-red-800"
                      : "bg-amber-100 text-amber-800"
                }`}
              >
                {r.status}
              </span>
            ),
          },
          {
            key: "actions",
            label: "Actions",
            render: (r) => (
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  disabled={readOnly}
                  onClick={() => handleStatus(r.id, "APPROVED")}
                  className="px-2 py-1 rounded bg-[#16A34A] text-white text-[11px] font-bold disabled:opacity-40"
                >
                  Approve
                </button>
                <button
                  type="button"
                  disabled={readOnly}
                  onClick={() => handleStatus(r.id, "REJECTED")}
                  className="px-2 py-1 rounded bg-[#DC2626] text-white text-[11px] font-bold disabled:opacity-40"
                >
                  Reject
                </button>
                <button
                  type="button"
                  disabled={readOnly}
                  onClick={() => setEditing(r)}
                  className="px-2 py-1 rounded bg-[#2563EB] text-white text-[11px] font-bold disabled:opacity-40"
                >
                  Edit
                </button>
                <button
                  type="button"
                  disabled={readOnly}
                  onClick={() => handleDelete(r.id)}
                  className="px-2 py-1 rounded border border-red-300 text-red-700 text-[11px] font-bold disabled:opacity-40"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ),
          },
        ]}
      />

      {editing && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl p-5 w-full max-w-md space-y-3">
            <h3 className="text-sm font-bold">Edit Success Story</h3>
            <input
              type="text"
              value={editing.title}
              onChange={(e) => setEditing({ ...editing, title: e.target.value })}
              className="w-full rounded border border-slate-300 px-3 py-2 text-xs"
            />
            <input
              type="text"
              value={editing.quote}
              onChange={(e) => setEditing({ ...editing, quote: e.target.value })}
              className="w-full rounded border border-slate-300 px-3 py-2 text-xs"
            />
            <textarea
              rows={4}
              value={editing.story}
              onChange={(e) => setEditing({ ...editing, story: e.target.value })}
              className="w-full rounded border border-slate-300 px-3 py-2 text-xs"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={async () => {
                  await adminFetch(`/api/admin/stories/${editing.id}`, {
                    method: "PATCH",
                    body: JSON.stringify({ title: editing.title, quote: editing.quote, story: editing.story }),
                  });
                  setEditing(null);
                  await load();
                }}
                className="flex-1 py-2 rounded bg-[#2563EB] text-white text-xs font-bold"
              >
                Save Changes
              </button>
              <button type="button" onClick={() => setEditing(null)} className="px-3 py-2 rounded border text-xs">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {creating && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl p-5 w-full max-w-md space-y-3">
            <h3 className="text-sm font-bold">Publish New Nikah Story</h3>
            <input placeholder="Couple Names" value={form.coupleNames} onChange={(e) => setForm({ ...form, coupleNames: e.target.value })} className="w-full rounded border border-slate-300 px-3 py-2 text-xs" />
            <input placeholder="Story Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full rounded border border-slate-300 px-3 py-2 text-xs" />
            <input placeholder="Quote" value={form.quote} onChange={(e) => setForm({ ...form, quote: e.target.value })} className="w-full rounded border border-slate-300 px-3 py-2 text-xs" />
            <textarea rows={3} placeholder="Story details..." value={form.story} onChange={(e) => setForm({ ...form, story: e.target.value })} className="w-full rounded border border-slate-300 px-3 py-2 text-xs" />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={async () => {
                  await adminFetch("/api/admin/stories", { method: "POST", body: JSON.stringify(form) });
                  setCreating(false);
                  await load();
                }}
                className="flex-1 py-2 rounded bg-[#16A34A] text-white text-xs font-bold"
              >
                Publish Story
              </button>
              <button type="button" onClick={() => setCreating(false)} className="px-3 py-2 rounded border text-xs">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function AdminInformativeSubPages({
  section,
  staff,
}: {
  section: "settings_frontend" | "settings_payments" | "settings_social" | "settings_model" | "daily_stats";
  staff: AdminStaffUser;
}) {
  const [settings, setSettings] = useState<AdminSettingsState | null>(null);
  const [coupons, setCoupons] = useState<CouponRow[]>([]);
  const [gatewayStatus, setGatewayStatus] = useState<{ razorpayConfigured: boolean; razorpayWebhookConfigured: boolean; watiConfigured: boolean; geminiConfigured: boolean } | null>(null);
  const [newCoupon, setNewCoupon] = useState({ code: "", discountPercent: 15, currency: "ALL" as "ALL" | "INR" | "SAR" });
  const [socialQuery, setSocialQuery] = useState<TableQuery>({ page: 1, limit: 10, search: "", sortBy: "createdAt", sortDir: "desc" });
  const [socialData, setSocialData] = useState<PaginatedResponse<SocialCommentRow>>({ items: [], total: 0, page: 1, limit: 10, totalPages: 1 });
  const [dailyStats, setDailyStats] = useState<DashboardSummary["dailyStats"]>([]);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const readOnly = staff.isDemo || staff.role === "VIEWER";

  const loadSettings = useCallback(async () => {
    try {
      const res = await adminFetch<{
        settings: AdminSettingsState;
        coupons: CouponRow[];
        gatewayStatus: { razorpayConfigured: boolean; razorpayWebhookConfigured: boolean; watiConfigured: boolean; geminiConfigured: boolean };
      }>("/api/admin/settings");
      setSettings(res.settings);
      setCoupons(res.coupons);
      setGatewayStatus(res.gatewayStatus);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not load settings.");
    }
  }, []);

  const loadSocial = useCallback(async () => {
    try {
      const qs = buildTableQueryString(socialQuery);
      const res = await adminFetch<PaginatedResponse<SocialCommentRow>>(`/api/admin/social-comments?${qs}`);
      setSocialData(res);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not load comments.");
    }
  }, [socialQuery]);

  useEffect(() => {
    if (section === "settings_frontend" || section === "settings_payments" || section === "settings_model") {
      loadSettings();
    } else if (section === "settings_social") {
      loadSocial();
    } else if (section === "daily_stats") {
      adminFetch<DashboardSummary>("/api/admin/dashboard")
        .then((d) => setDailyStats(d.dailyStats))
        .catch((e) => setErr(e instanceof Error ? e.message : "Could not load stats."));
    }
  }, [section, loadSettings, loadSocial]);

  const saveSection = async (secName: keyof AdminSettingsState, payload: unknown) => {
    setErr(null);
    setMsg(null);
    try {
      await adminFetch("/api/admin/settings", {
        method: "PATCH",
        body: JSON.stringify({ section: secName, payload }),
      });
      setMsg("Settings saved and audited.");
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Save failed.");
    }
  };

  if (section === "daily_stats") {
    const maxVal = Math.max(10, ...dailyStats.map((d) => d.signups + d.messages));
    return (
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-5">
        <h2 className="text-sm font-bold text-slate-900">Daily Signups, Approvals, Payments, Messages &amp; Callbacks</h2>
        <div className="grid grid-cols-7 gap-2 items-end h-36 border border-slate-100 rounded-lg p-3 bg-slate-50">
          {dailyStats.map((d) => (
            <div key={d.date} className="flex flex-col items-center gap-1 h-full justify-end">
              <div className="w-full flex items-end justify-center gap-1 h-24">
                <div
                  title={`Signups: ${d.signups}`}
                  style={{ height: `${Math.max(8, (d.signups / maxVal) * 100)}%` }}
                  className="w-3 bg-[#1E2647] rounded-t"
                />
                <div
                  title={`Payments: ${d.payments}`}
                  style={{ height: `${Math.max(8, (d.payments / maxVal) * 100)}%` }}
                  className="w-3 bg-[#16A34A] rounded-t"
                />
                <div
                  title={`Messages: ${d.messages}`}
                  style={{ height: `${Math.max(8, (d.messages / maxVal) * 100)}%` }}
                  className="w-3 bg-[#2563EB] rounded-t"
                />
              </div>
              <span className="text-[10px] font-semibold text-slate-500">{d.date.slice(5)}</span>
            </div>
          ))}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead className="bg-slate-50 border-b text-slate-600 uppercase text-[11px]">
              <tr>
                <th className="py-2 px-3">Date</th>
                <th className="py-2 px-3">Signups</th>
                <th className="py-2 px-3">Approvals</th>
                <th className="py-2 px-3">Payments</th>
                <th className="py-2 px-3">Messages</th>
                <th className="py-2 px-3">Callbacks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {dailyStats.map((d) => (
                <tr key={d.date}>
                  <td className="py-2 px-3 font-bold">{d.date}</td>
                  <td className="py-2 px-3 tabular-nums">{d.signups}</td>
                  <td className="py-2 px-3 tabular-nums">{d.approvals}</td>
                  <td className="py-2 px-3 tabular-nums">{d.payments}</td>
                  <td className="py-2 px-3 tabular-nums">{d.messages}</td>
                  <td className="py-2 px-3 tabular-nums">{d.callbacks}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (section === "settings_social") {
    return (
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">
        <h2 className="text-sm font-bold text-slate-900">Social Comments &amp; Family Testimonials</h2>
        {err && <p className="text-xs text-red-700 bg-red-50 p-2 rounded">{err}</p>}
        <AdminDataTable
          query={socialQuery}
          onQueryChange={setSocialQuery}
          data={socialData}
          columns={[
            { key: "author", label: "Author", render: (r) => <span className="font-bold">{r.author} ({r.city})</span> },
            { key: "body", label: "Comment", render: (r) => <span className="text-slate-700">{r.body}</span> },
            { key: "createdAt", label: "Date", render: (r) => formatAdminDateTime(r.createdAt) },
            {
              key: "status",
              label: "Status",
              sortable: true,
              render: (r) => (
                <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${r.status === "APPROVED" ? "bg-green-100 text-green-800" : r.status === "REJECTED" ? "bg-red-100 text-red-800" : "bg-amber-100 text-amber-800"}`}>
                  {r.status}
                </span>
              ),
            },
            {
              key: "actions",
              label: "Moderate",
              render: (r) => (
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    disabled={readOnly}
                    onClick={async () => {
                      await adminFetch(`/api/admin/social-comments/${r.id}`, { method: "PATCH", body: JSON.stringify({ status: "APPROVED" }) });
                      await loadSocial();
                    }}
                    className="px-2.5 py-1 rounded bg-[#16A34A] text-white text-[11px] font-bold disabled:opacity-40"
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    disabled={readOnly}
                    onClick={async () => {
                      await adminFetch(`/api/admin/social-comments/${r.id}`, { method: "PATCH", body: JSON.stringify({ status: "REJECTED" }) });
                      await loadSocial();
                    }}
                    className="px-2.5 py-1 rounded bg-[#DC2626] text-white text-[11px] font-bold disabled:opacity-40"
                  >
                    Reject
                  </button>
                </div>
              ),
            },
          ]}
        />
      </div>
    );
  }

  if (!settings) {
    return <div className="bg-white rounded-xl border p-5 text-xs text-slate-500">Loading settings...</div>;
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-5">
      {err && <div className="rounded bg-red-50 border border-red-200 p-2.5 text-xs font-semibold text-red-700">{err}</div>}
      {msg && <div className="rounded bg-green-50 border border-green-200 p-2.5 text-xs font-semibold text-green-700">{msg}</div>}

      {section === "settings_frontend" && (
        <div className="space-y-3">
          <h2 className="text-sm font-bold text-slate-900">Frontend Pages Content &amp; Top Banner</h2>
          {(
            [
              ["announcementBanner", "Top Announcement Banner"],
              ["aboutHero", "About Page Headline"],
              ["faqIntro", "FAQ Intro Summary"],
              ["contactHeadline", "Contact Support Headline"],
              ["privacySummary", "Privacy Summary"],
              ["termsSummary", "Terms Summary"],
            ] as Array<[keyof AdminSettingsState["frontendPages"], string]>
          ).map(([field, label]) => (
            <div key={field}>
              <label className="block text-xs font-semibold text-slate-700 mb-1">{label}</label>
              <textarea
                rows={2}
                value={settings.frontendPages[field]}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    frontendPages: { ...settings.frontendPages, [field]: e.target.value },
                  })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
          ))}
          <button
            type="button"
            disabled={readOnly}
            onClick={() => saveSection("frontendPages", settings.frontendPages)}
            className="px-4 py-2 rounded-lg bg-[#2563EB] text-white text-xs font-bold disabled:opacity-40"
          >
            Save Frontend Settings
          </button>
        </div>
      )}

      {section === "settings_payments" && (
        <div className="space-y-5">
          <div className="flex flex-wrap gap-2 text-xs">
            <span className={`px-2.5 py-1 rounded font-bold ${gatewayStatus?.razorpayConfigured ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-800"}`}>
              Razorpay Keys: {gatewayStatus?.razorpayConfigured ? "Configured (env)" : "Env Test Mode"}
            </span>
            <span className={`px-2.5 py-1 rounded font-bold ${gatewayStatus?.razorpayWebhookConfigured ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-800"}`}>
              Webhook Secret: {gatewayStatus?.razorpayWebhookConfigured ? "Verified" : "Unset in env"}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {(
              [
                ["unlimited3mInr", "Unlimited 3 Months (INR)"],
                ["unlimited6mInr", "Unlimited 6 Months (INR)"],
                ["unlimitedUntilMarryInr", "Unlimited Until You Marry (INR)"],
                ["unlimited3mSar", "Unlimited 3 Months (SAR)"],
                ["unlimited6mSar", "Unlimited 6 Months (SAR)"],
                ["unlimitedUntilMarrySar", "Unlimited Until You Marry (SAR)"],
                ["assistedPriceInr", "Assisted Nikah (INR)"],
                ["assistedPriceSar", "Assisted Nikah (SAR)"],
              ] as Array<[keyof AdminSettingsState["payments"], string]>
            ).map(([field, label]) => (
              <div key={field}>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">{label}</label>
                <input
                  type="number"
                  value={Number(settings.payments[field])}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      payments: { ...settings.payments, [field]: Number(e.target.value) },
                    })
                  }
                  className="w-full rounded border border-slate-300 px-3 py-1.5 text-xs tabular-nums"
                />
              </div>
            ))}
          </div>
          <button
            type="button"
            disabled={readOnly}
            onClick={() => saveSection("payments", settings.payments)}
            className="px-4 py-2 rounded-lg bg-[#2563EB] text-white text-xs font-bold disabled:opacity-40"
          >
            Save Pricing Settings
          </button>

          <div className="border-t pt-4 space-y-3">
            <h3 className="text-xs font-bold uppercase text-slate-700">Discount Codes</h3>
            <div className="flex flex-wrap gap-2">
              <input
                placeholder="CODE15"
                value={newCoupon.code}
                onChange={(e) => setNewCoupon({ ...newCoupon, code: e.target.value.toUpperCase() })}
                className="rounded border border-slate-300 px-2.5 py-1.5 text-xs"
              />
              <input
                type="number"
                value={newCoupon.discountPercent}
                onChange={(e) => setNewCoupon({ ...newCoupon, discountPercent: Number(e.target.value) })}
                className="w-20 rounded border border-slate-300 px-2.5 py-1.5 text-xs"
              />
              <select
                value={newCoupon.currency}
                onChange={(e) => setNewCoupon({ ...newCoupon, currency: e.target.value as "ALL" | "INR" | "SAR" })}
                className="rounded border border-slate-300 px-2.5 py-1.5 text-xs"
              >
                <option value="ALL">INR &amp; SAR</option>
                <option value="INR">INR Only</option>
                <option value="SAR">SAR Only</option>
              </select>
              <button
                type="button"
                disabled={readOnly}
                onClick={async () => {
                  await adminFetch("/api/admin/coupons", { method: "POST", body: JSON.stringify(newCoupon) });
                  setNewCoupon({ code: "", discountPercent: 15, currency: "ALL" });
                  await loadSettings();
                }}
                className="px-3 py-1.5 rounded bg-[#16A34A] text-white text-xs font-bold disabled:opacity-40"
              >
                Add Coupon
              </button>
            </div>
            <div className="space-y-1.5">
              {coupons.map((c) => (
                <div key={c.id} className="flex items-center justify-between text-xs border border-slate-200 rounded px-3 py-2">
                  <span>
                    <strong className="font-mono">{c.code}</strong> · {c.discountPercent}% OFF ({c.currency})
                  </span>
                  <button
                    type="button"
                    disabled={readOnly}
                    onClick={async () => {
                      await adminFetch(`/api/admin/coupons/${c.id}`, { method: "PATCH", body: JSON.stringify({ active: !c.active }) });
                      await loadSettings();
                    }}
                    className={`px-2 py-0.5 rounded font-bold text-white ${c.active ? "bg-[#16A34A]" : "bg-[#DC2626]"} disabled:opacity-40`}
                  >
                    {c.active ? "Active" : "Paused"}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {section === "settings_model" && (
        <div className="space-y-4 max-w-xl">
          <h2 className="text-sm font-bold text-slate-900">AI Model, Thresholds &amp; Safety Fallback</h2>
          <p className="text-xs text-slate-500">
            Free-tier Gemini model with automatic deterministic rules fallback when quota or API is unavailable.
          </p>
          <div className="flex items-center justify-between border rounded-lg p-3">
            <span className="text-xs font-semibold">AI Approval Screening</span>
            <input
              type="checkbox"
              checked={settings.aiModel.aiApprovalEnabled}
              onChange={(e) =>
                setSettings({ ...settings, aiModel: { ...settings.aiModel, aiApprovalEnabled: e.target.checked } })
              }
            />
          </div>
          <div className="flex items-center justify-between border rounded-lg p-3">
            <span className="text-xs font-semibold">AI Rishta Matchmaker</span>
            <input
              type="checkbox"
              checked={settings.aiModel.aiRishtaEnabled}
              onChange={(e) =>
                setSettings({ ...settings, aiModel: { ...settings.aiModel, aiRishtaEnabled: e.target.checked } })
              }
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Active Model ID</label>
            <input
              type="text"
              value={settings.aiModel.modelName}
              onChange={(e) =>
                setSettings({ ...settings, aiModel: { ...settings.aiModel, modelName: e.target.value } })
              }
              className="w-full rounded border border-slate-300 px-3 py-2 text-xs font-mono"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Auto-Accept Min Score (%)</label>
              <input
                type="number"
                value={settings.aiModel.autoAcceptMinScore}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    aiModel: { ...settings.aiModel, autoAcceptMinScore: Number(e.target.value) },
                  })
                }
                className="w-full rounded border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Duplicate Confidence Threshold (%)</label>
              <input
                type="number"
                value={settings.aiModel.flagDuplicateThreshold}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    aiModel: { ...settings.aiModel, flagDuplicateThreshold: Number(e.target.value) },
                  })
                }
                className="w-full rounded border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
          </div>
          <button
            type="button"
            disabled={readOnly}
            onClick={() => saveSection("aiModel", settings.aiModel)}
            className="px-4 py-2 rounded-lg bg-[#2563EB] text-white text-xs font-bold disabled:opacity-40"
          >
            Save AI Model Settings
          </button>
        </div>
      )}
    </div>
  );
}
