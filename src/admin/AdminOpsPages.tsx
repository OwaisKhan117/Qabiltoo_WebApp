import React, { useCallback, useEffect, useState } from "react";
import { Download, PhoneCall, Send, ShieldAlert } from "lucide-react";
import {
  adminFetch,
  buildTableQueryString,
  formatAdminDateTime,
  triggerCsvDownload,
  type AccessLogRow,
  type AdminSectionId,
  type AdminStaffUser,
  type AssistedLogRow,
  type AssistedPlanRow,
  type CallLogRow,
  type InterestRow,
  type MemberRow,
  type PaginatedResponse,
  type ReportRow,
  type TableQuery,
  type WatiShareRow,
} from "./adminTypes";
import { AdminDataTable } from "./AdminLayoutShell";

export function AssistedMembersPage({
  section,
  staff,
  onNavigate,
  onViewMember,
}: {
  section: "assisted_all" | "assisted_expired" | "assisted_empty" | "assisted_logs";
  staff: AdminStaffUser;
  onNavigate: (s: AdminSectionId) => void;
  onViewMember: (memberId: string) => void;
}) {
  const subtab =
    section === "assisted_expired"
      ? "expired"
      : section === "assisted_empty"
        ? "empty_prescheduled"
        : section === "assisted_logs"
          ? "logs"
          : "all";
  const [query, setQuery] = useState<TableQuery>({ page: 1, limit: 10, search: "", sortBy: "createdAt", sortDir: "desc" });
  const [plansData, setPlansData] = useState<PaginatedResponse<AssistedPlanRow>>({ items: [], total: 0, page: 1, limit: 10, totalPages: 1 });
  const [logsData, setLogsData] = useState<PaginatedResponse<AssistedLogRow>>({ items: [], total: 0, page: 1, limit: 10, totalPages: 1 });
  const [scheduleId, setScheduleId] = useState<string | null>(null);
  const [targetProfileId, setTargetProfileId] = useState("");
  const readOnly = staff.isDemo || staff.role === "VIEWER";

  const load = useCallback(async () => {
    const qs = buildTableQueryString(query, { subtab });
    if (subtab === "logs") {
      const res = await adminFetch<PaginatedResponse<AssistedLogRow>>(`/api/admin/assisted?${qs}`);
      setLogsData(res);
    } else {
      const res = await adminFetch<PaginatedResponse<AssistedPlanRow>>(`/api/admin/assisted?${qs}`);
      setPlansData(res);
    }
  }, [query, subtab]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">
      <div className="flex flex-wrap gap-2 border-b pb-3">
        {[
          { id: "assisted_all" as const, label: "All Assisted Members" },
          { id: "assisted_expired" as const, label: "Expire Assisted Members" },
          { id: "assisted_empty" as const, label: "Empty Pre Scheduled" },
          { id: "assisted_logs" as const, label: "Assisted Logs" },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => onNavigate(t.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
              section === t.id ? "bg-[#1E2647] text-white" : "bg-slate-100 text-slate-700"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {subtab === "logs" ? (
        <AdminDataTable
          query={query}
          onQueryChange={setQuery}
          data={logsData}
          columns={[
            { key: "memberName", label: "Member", render: (r) => `${r.memberName} (${r.memberCode})` },
            { key: "action", label: "Action", render: (r) => <span className="font-bold">{r.action}</span> },
            { key: "notes", label: "Notes", render: (r) => r.notes },
            { key: "eName", label: "E Name", render: (r) => r.eName },
            { key: "createdAt", label: "Time", render: (r) => formatAdminDateTime(r.createdAt) },
          ]}
        />
      ) : (
        <AdminDataTable
          query={query}
          onQueryChange={setQuery}
          data={plansData}
          columns={[
            { key: "memberName", label: "Member", render: (r) => <span className="font-bold">{r.memberName} ({r.memberCode})</span> },
            { key: "planName", label: "Plan", render: (r) => r.planName },
            { key: "eName", label: "Counselor (E Name)", render: (r) => r.eName },
            { key: "preScheduledProfileIds", label: "Pre-Scheduled", render: (r) => `${r.preScheduledProfileIds.length} profiles` },
            { key: "expiresAt", label: "Expires", render: (r) => formatAdminDateTime(r.expiresAt) },
            { key: "status", label: "Status", render: (r) => r.status },
            {
              key: "actions",
              label: "Actions",
              render: (r) => (
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => onViewMember(r.memberId)}
                    className="px-2.5 py-1 rounded bg-[#16A34A] text-white text-[11px] font-bold"
                  >
                    View Profile
                  </button>
                  <button
                    type="button"
                    disabled={readOnly}
                    onClick={async () => {
                      await adminFetch(`/api/admin/assisted/${r.id}/renew`, { method: "POST" });
                      await load();
                    }}
                    className="px-2 py-1 rounded bg-[#2563EB] text-white text-[11px] font-bold disabled:opacity-40"
                  >
                    Renew
                  </button>
                  <button
                    type="button"
                    disabled={readOnly}
                    onClick={() => {
                      setScheduleId(r.id);
                      setTargetProfileId("");
                    }}
                    className="px-2 py-1 rounded border text-[11px] font-bold disabled:opacity-40"
                  >
                    Schedule
                  </button>
                </div>
              ),
            },
          ]}
        />
      )}

      {scheduleId && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl p-5 w-full max-w-sm space-y-3">
            <h3 className="text-sm font-bold">Add Pre-Scheduled Match</h3>
            <input
              placeholder="Target Profile ID (e.g. seed_m1)"
              value={targetProfileId}
              onChange={(e) => setTargetProfileId(e.target.value)}
              className="w-full rounded border px-3 py-2 text-xs"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={async () => {
                  await adminFetch(`/api/admin/assisted/${scheduleId}/schedule`, {
                    method: "POST",
                    body: JSON.stringify({ targetProfileId }),
                  });
                  setScheduleId(null);
                  await load();
                }}
                className="flex-1 py-2 rounded bg-[#16A34A] text-white text-xs font-bold"
              >
                Save Schedule
              </button>
              <button type="button" onClick={() => setScheduleId(null)} className="px-3 py-2 rounded border text-xs">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function SendProfileOnWatiPage({ staff }: { staff: AdminStaffUser }) {
  const [members, setMembers] = useState<MemberRow[]>([]);
  const [templates, setTemplates] = useState<Array<{ id: string; name: string; body: string }>>([]);
  const [selectedTpl, setSelectedTpl] = useState("");
  const [tplBody, setTplBody] = useState("");
  const [memberId, setMemberId] = useState("");
  const [sharedProfileId, setSharedProfileId] = useState("");
  const [recipientType, setRecipientType] = useState<"Member" | "Guardian">("Guardian");
  const [lastWaUrl, setLastWaUrl] = useState<string | null>(null);
  const [watiEnabled, setWatiEnabled] = useState(false);

  const [query, setQuery] = useState<TableQuery>({ page: 1, limit: 10, search: "", sortBy: "createdAt", sortDir: "desc" });
  const [data, setData] = useState<PaginatedResponse<WatiShareRow>>({ items: [], total: 0, page: 1, limit: 10, totalPages: 1 });
  const [err, setErr] = useState<string | null>(null);
  const readOnly = staff.isDemo || staff.role === "VIEWER";

  const load = useCallback(async () => {
    const qs = buildTableQueryString(query);
    const [watiRes, memRes] = await Promise.all([
      adminFetch<PaginatedResponse<WatiShareRow> & { templates: Array<{ id: string; name: string; body: string }>; watiApiEnabled: boolean }>(
        `/api/admin/wati/data?${qs}`,
      ),
      adminFetch<PaginatedResponse<MemberRow>>("/api/admin/members?list=all&limit=50"),
    ]);
    setData(watiRes);
    setTemplates(watiRes.templates);
    setWatiEnabled(watiRes.watiApiEnabled);
    setMembers(memRes.items);
    if (!selectedTpl && watiRes.templates[0]) {
      setSelectedTpl(watiRes.templates[0].name);
      setTplBody(watiRes.templates[0].body);
    }
    if (!memberId && memRes.items[0]) setMemberId(memRes.items[0].id);
    if (!sharedProfileId && memRes.items[1]) setSharedProfileId(memRes.items[1].id);
  }, [query, selectedTpl, memberId, sharedProfileId]);

  useEffect(() => {
    load().catch((e) => setErr(e instanceof Error ? e.message : "Failed to load Wati data."));
  }, [load]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    try {
      const res = await adminFetch<{ waMeUrl: string; channel: string }>("/api/admin/wati/send", {
        method: "POST",
        body: JSON.stringify({ memberId, sharedProfileId, recipientType, templateName: selectedTpl, templateBody: tplBody }),
      });
      setLastWaUrl(res.waMeUrl);
      await load();
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : "Could not dispatch WhatsApp message.");
    }
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900">Send Halal Profile Card on WhatsApp / Wati</h2>
          <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${watiEnabled ? "bg-green-100 text-green-800" : "bg-blue-100 text-blue-800"}`}>
            {watiEnabled ? "Wati API Connected" : "Free wa.me Click-to-Chat Mode"}
          </span>
        </div>

        {err && <p className="text-xs text-red-700 bg-red-50 p-2 rounded">{err}</p>}
        {lastWaUrl && (
          <div className="rounded bg-green-50 border border-green-200 p-3 flex items-center justify-between text-xs">
            <span>Share logged cleanly. Open pre-filled WhatsApp message:</span>
            <a href={lastWaUrl} target="_blank" rel="noopener noreferrer" className="px-3 py-1 rounded bg-[#16A34A] text-white font-bold">
              Open wa.me →
            </a>
          </div>
        )}

        <form onSubmit={handleSend} className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div>
            <label className="block font-semibold mb-1">Recipient Member</label>
            <select value={memberId} onChange={(e) => setMemberId(e.target.value)} className="w-full rounded border px-2.5 py-2">
              {members.map((m) => (
                <option key={m.id} value={m.id}>{m.fullName} ({m.memberCode})</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block font-semibold mb-1">Profile to Share</label>
            <select value={sharedProfileId} onChange={(e) => setSharedProfileId(e.target.value)} className="w-full rounded border px-2.5 py-2">
              {members.map((m) => (
                <option key={m.id} value={m.id}>{m.displayName} ({m.memberCode} · {m.city})</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block font-semibold mb-1">Send To</label>
            <select value={recipientType} onChange={(e) => setRecipientType(e.target.value as "Member" | "Guardian")} className="w-full rounded border px-2.5 py-2">
              <option value="Guardian">Guardian / Wali WhatsApp</option>
              <option value="Member">Member WhatsApp</option>
            </select>
          </div>
          <div>
            <label className="block font-semibold mb-1">Template</label>
            <select
              value={selectedTpl}
              onChange={(e) => {
                setSelectedTpl(e.target.value);
                const found = templates.find((t) => t.name === e.target.value);
                if (found) setTplBody(found.body);
              }}
              className="w-full rounded border px-2.5 py-2"
            >
              {templates.map((t) => (
                <option key={t.id} value={t.name}>{t.name}</option>
              ))}
            </select>
          </div>
          <div className="md:col-span-2">
            <label className="block font-semibold mb-1">Message Template (respects Haya photo &amp; contact consent)</label>
            <textarea rows={3} value={tplBody} onChange={(e) => setTplBody(e.target.value)} className="w-full rounded border px-3 py-2" />
          </div>
          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={readOnly}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#16A34A] text-white font-bold disabled:opacity-40"
            >
              <Send className="w-3.5 h-3.5" /> Send Profile via WhatsApp
            </button>
          </div>
        </form>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-3">
        <h3 className="text-sm font-bold text-slate-900">Sent Profile History</h3>
        <AdminDataTable
          query={query}
          onQueryChange={setQuery}
          data={data}
          columns={[
            { key: "recipientName", label: "Recipient", render: (r) => `${r.recipientName} (${r.recipientType})` },
            { key: "sharedName", label: "Shared Profile", render: (r) => r.sharedName },
            { key: "channel", label: "Channel", render: (r) => r.channel },
            { key: "status", label: "Status", render: (r) => r.status },
            { key: "eName", label: "E Name", render: (r) => r.eName },
            { key: "createdAt", label: "Sent At", render: (r) => formatAdminDateTime(r.createdAt) },
          ]}
        />
      </div>
    </div>
  );
}

export function UsersInterestPage({ onViewMember }: { onViewMember: (memberId: string) => void }) {
  const [query, setQuery] = useState<TableQuery>({ page: 1, limit: 10, search: "", sortBy: "createdAt", sortDir: "desc" });
  const [status, setStatus] = useState("ALL");
  const [data, setData] = useState<PaginatedResponse<InterestRow>>({ items: [], total: 0, page: 1, limit: 10, totalPages: 1 });

  const load = useCallback(async () => {
    const qs = buildTableQueryString(query, { status });
    const res = await adminFetch<PaginatedResponse<InterestRow>>(`/api/admin/interests?${qs}`);
    setData(res);
  }, [query, status]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold text-slate-900">Interests &amp; Proposals Sent (Read-Only)</h2>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="rounded border border-slate-300 px-2.5 py-1 text-xs">
          <option value="ALL">Status: All</option>
          <option value="PENDING">PENDING</option>
          <option value="ACCEPTED">ACCEPTED</option>
          <option value="DECLINED">DECLINED</option>
        </select>
      </div>
      <AdminDataTable
        query={query}
        onQueryChange={setQuery}
        data={data}
        columns={[
          {
            key: "senderName",
            label: "Sender",
            render: (r) => (
              <button type="button" onClick={() => onViewMember(r.senderId)} className="font-bold text-[#2563EB] hover:underline">
                {r.senderName}
              </button>
            ),
          },
          {
            key: "receiverName",
            label: "Receiver",
            render: (r) => (
              <button type="button" onClick={() => onViewMember(r.receiverId)} className="font-bold text-[#16A34A] hover:underline">
                {r.receiverName}
              </button>
            ),
          },
          { key: "noteSnippet", label: "Intro Note", render: (r) => r.noteSnippet },
          { key: "status", label: "Status", sortable: true, render: (r) => r.status },
          { key: "createdAt", label: "Date", sortable: true, render: (r) => formatAdminDateTime(r.createdAt) },
        ]}
      />
    </div>
  );
}

export function CallCenterPages({
  mode,
  staff,
  onViewMember,
}: {
  mode: "web_dialer" | "inbound_calls" | "call_quality" | "inbound_duration";
  staff: AdminStaffUser;
  onViewMember: (memberId: string) => void;
}) {
  const [query, setQuery] = useState<TableQuery>({ page: 1, limit: 10, search: "", sortBy: "createdAt", sortDir: "desc" });
  const [data, setData] = useState<PaginatedResponse<CallLogRow> & { staffSummary: Array<{ eName: string; calls: number; totalSec: number; avgQuality: number }> }>({
    items: [],
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1,
    staffSummary: [],
  });
  const [form, setForm] = useState({ memberId: "seed_f1", direction: "OUTBOUND" as "INBOUND" | "OUTBOUND", channel: "tel" as "tel" | "whatsapp", durationSec: 120, outcome: "Connected - Family Follow-Up", notes: "" });
  const [dialPhone, setDialPhone] = useState("+919000010001");
  const readOnly = staff.isDemo || staff.role === "VIEWER";

  const load = useCallback(async () => {
    const qs = buildTableQueryString(query, {
      direction: mode === "inbound_calls" || mode === "inbound_duration" ? "INBOUND" : "ALL",
    });
    const res = await adminFetch<typeof data>(`/api/admin/calls?${qs}`);
    setData(res);
  }, [query, mode]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="space-y-4">
      {(mode === "call_quality" || mode === "inbound_duration") && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-3">
          <h2 className="text-sm font-bold text-slate-900">Staff Call Summary &amp; Quality Score</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {data.staffSummary.map((s) => (
              <div key={s.eName} className="rounded-lg border border-slate-200 p-3 text-xs space-y-1">
                <p className="font-bold text-slate-900">{s.eName}</p>
                <p className="text-slate-600">Total Calls: <strong>{s.calls}</strong></p>
                <p className="text-slate-600">Duration: <strong>{Math.floor(s.totalSec / 60)}m {s.totalSec % 60}s</strong></p>
                <p className="text-slate-600">Avg QA Score: <strong>{s.avgQuality || "—"} / 5</strong></p>
              </div>
            ))}
          </div>
        </div>
      )}

      {mode === "web_dialer" && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <PhoneCall className="w-4 h-4 text-[#16A34A]" /> Counselor Web Dialer &amp; Call Logger
          </h2>
          <div className="flex flex-wrap gap-2 items-center text-xs">
            <input
              type="tel"
              value={dialPhone}
              onChange={(e) => setDialPhone(e.target.value)}
              className="rounded border border-slate-300 px-3 py-2"
            />
            <a href={`tel:${dialPhone}`} className="px-3 py-2 rounded bg-[#16A34A] text-white font-bold">
              Launch Phone Call (tel:)
            </a>
            <a
              href={`https://wa.me/${dialPhone.replace(/[^\d]/g, "")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-2 rounded bg-[#2563EB] text-white font-bold"
            >
              WhatsApp Call / Chat
            </a>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 text-xs pt-2 border-t">
            <input placeholder="Member ID" value={form.memberId} onChange={(e) => setForm({ ...form, memberId: e.target.value })} className="rounded border px-2.5 py-1.5" />
            <select value={form.direction} onChange={(e) => setForm({ ...form, direction: e.target.value as "INBOUND" | "OUTBOUND" })} className="rounded border px-2.5 py-1.5">
              <option value="OUTBOUND">Outbound</option>
              <option value="INBOUND">Inbound</option>
            </select>
            <input type="number" placeholder="Duration sec" value={form.durationSec} onChange={(e) => setForm({ ...form, durationSec: Number(e.target.value) })} className="rounded border px-2.5 py-1.5" />
            <input placeholder="Outcome" value={form.outcome} onChange={(e) => setForm({ ...form, outcome: e.target.value })} className="rounded border px-2.5 py-1.5" />
            <button
              type="button"
              disabled={readOnly}
              onClick={async () => {
                await adminFetch("/api/admin/calls", { method: "POST", body: JSON.stringify(form) });
                await load();
              }}
              className="px-3 py-1.5 rounded bg-[#1E2647] text-white font-bold disabled:opacity-40"
            >
              Log Call
            </button>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
        <AdminDataTable
          query={query}
          onQueryChange={setQuery}
          data={data}
          columns={[
            {
              key: "memberName",
              label: "Member",
              render: (r) => (
                <button type="button" onClick={() => onViewMember(r.memberId)} className="font-bold text-[#16A34A] hover:underline">
                  {r.memberName} ({r.memberCode})
                </button>
              ),
            },
            { key: "direction", label: "Direction", render: (r) => r.direction },
            { key: "eName", label: "E Name", render: (r) => r.eName },
            { key: "durationSec", label: "Duration", sortable: true, render: (r) => `${r.durationSec}s` },
            { key: "outcome", label: "Outcome", render: (r) => r.outcome },
            {
              key: "qualityScore",
              label: "QA Rating (1–5)",
              sortable: true,
              render: (r) => (
                <select
                  disabled={readOnly}
                  value={r.qualityScore || ""}
                  onChange={async (e) => {
                    const score = Number(e.target.value);
                    if (!score) return;
                    await adminFetch(`/api/admin/calls/${r.id}/quality`, {
                      method: "PATCH",
                      body: JSON.stringify({ qualityScore: score, notes: r.notes }),
                    });
                    await load();
                  }}
                  className="rounded border px-2 py-1 text-xs"
                >
                  <option value="">Unscored</option>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <option key={n} value={n}>{n} / 5</option>
                  ))}
                </select>
              ),
            },
            { key: "createdAt", label: "Time", sortable: true, render: (r) => formatAdminDateTime(r.createdAt) },
          ]}
        />
      </div>
    </div>
  );
}

export function ReportsModerationPage({
  staff,
  onViewMember,
  onRefreshCounts,
}: {
  staff: AdminStaffUser;
  onViewMember: (memberId: string) => void;
  onRefreshCounts: () => void;
}) {
  const [query, setQuery] = useState<TableQuery>({ page: 1, limit: 10, search: "", sortBy: "createdAt", sortDir: "desc" });
  const [data, setData] = useState<PaginatedResponse<ReportRow>>({ items: [], total: 0, page: 1, limit: 10, totalPages: 1 });
  const readOnly = staff.isDemo || staff.role === "VIEWER";

  const load = useCallback(async () => {
    const qs = buildTableQueryString(query);
    const res = await adminFetch<PaginatedResponse<ReportRow>>(`/api/admin/reports?${qs}`);
    setData(res);
  }, [query]);

  useEffect(() => {
    load();
  }, [load]);

  const act = async (id: string, action: "warn" | "block" | "delete" | "dismiss") => {
    await adminFetch(`/api/admin/reports/${id}/action`, { method: "POST", body: JSON.stringify({ action }) });
    await load();
    onRefreshCounts();
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">
      <div className="flex items-center gap-2 text-xs text-slate-600">
        <ShieldAlert className="w-4 h-4 text-[#DC2626]" />
        <span>Resolve open safety reports with warn, contact block, delete, or dismiss.</span>
      </div>
      <AdminDataTable
        query={query}
        onQueryChange={setQuery}
        data={data}
        columns={[
          { key: "reportedMemberName", label: "Reported Member", render: (r) => <span className="font-bold">{r.reportedMemberName}</span> },
          { key: "reporterName", label: "Reporter", render: (r) => r.reporterName },
          { key: "reason", label: "Reason", render: (r) => r.reason },
          { key: "status", label: "Status", render: (r) => r.status },
          { key: "eName", label: "E Name", render: (r) => r.eName || "—" },
          {
            key: "actions",
            label: "Actions",
            render: (r) => (
              <div className="flex flex-wrap gap-1">
                <button type="button" onClick={() => onViewMember(r.reportedProfileId)} className="px-2 py-1 rounded bg-[#16A34A] text-white text-[11px] font-bold">
                  View Profile
                </button>
                <button type="button" disabled={readOnly} onClick={() => act(r.id, "warn")} className="px-2 py-1 rounded bg-[#2563EB] text-white text-[11px] font-bold disabled:opacity-40">
                  Warn
                </button>
                <button type="button" disabled={readOnly} onClick={() => act(r.id, "block")} className="px-2 py-1 rounded bg-[#DC2626] text-white text-[11px] font-bold disabled:opacity-40">
                  Block
                </button>
                <button type="button" disabled={readOnly} onClick={() => act(r.id, "dismiss")} className="px-2 py-1 rounded border text-[11px] font-bold disabled:opacity-40">
                  Dismiss
                </button>
              </div>
            ),
          },
        ]}
      />
    </div>
  );
}

export function AccessLogsPage() {
  const [query, setQuery] = useState<TableQuery>({ page: 1, limit: 25, search: "", sortBy: "createdAt", sortDir: "desc" });
  const [data, setData] = useState<PaginatedResponse<AccessLogRow>>({ items: [], total: 0, page: 1, limit: 25, totalPages: 1 });

  const load = useCallback(async () => {
    const qs = buildTableQueryString(query);
    const res = await adminFetch<PaginatedResponse<AccessLogRow>>(`/api/admin/access-logs?${qs}`);
    setData(res);
  }, [query]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-xs text-slate-500">Append-only audit trail — records cannot be modified or deleted.</p>
        <button
          type="button"
          onClick={async () => {
            const csv = await fetch("/api/admin/access-logs/export", { credentials: "include" }).then((r) => r.text());
            triggerCsvDownload("qabiltoo-access-logs.csv", csv);
          }}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-[#2563EB] text-white text-xs font-bold"
        >
          <Download className="w-3.5 h-3.5" /> Export CSV
        </button>
      </div>
      <AdminDataTable
        query={query}
        onQueryChange={setQuery}
        data={data}
        columns={[
          { key: "createdAt", label: "Time", sortable: true, render: (r) => formatAdminDateTime(r.createdAt) },
          { key: "staffName", label: "Staff", render: (r) => `${r.staffName} (${r.role})` },
          { key: "action", label: "Action", render: (r) => <span className="font-mono font-bold">{r.action}</span> },
          { key: "resource", label: "Resource", render: (r) => r.resource },
          { key: "targetId", label: "Target", render: (r) => r.targetId || "—" },
          { key: "details", label: "Details", render: (r) => r.details || "—" },
        ]}
      />
    </div>
  );
}
