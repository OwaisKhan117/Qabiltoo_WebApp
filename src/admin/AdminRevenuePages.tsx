import React, { useCallback, useEffect, useState } from "react";
import { Download, Plus } from "lucide-react";
import {
  adminFetch,
  buildTableQueryString,
  formatAdminDateTime,
  triggerCsvDownload,
  type AdminStaffUser,
  type CallBackRow,
  type PaginatedResponse,
  type PaymentOrderRow,
  type TableQuery,
  type VisitedPlanRow,
} from "./adminTypes";
import { AdminDataTable, MemberAvatarCell } from "./AdminLayoutShell";

export function RequestCallBackPage({
  staff,
  onViewMember,
  onRefreshCounts,
}: {
  staff: AdminStaffUser;
  onViewMember: (memberId: string) => void;
  onRefreshCounts: () => void;
}) {
  const [query, setQuery] = useState<TableQuery>({ page: 1, limit: 10, search: "", sortBy: "createdAt", sortDir: "desc" });
  const [data, setData] = useState<PaginatedResponse<CallBackRow>>({ items: [], total: 0, page: 1, limit: 10, totalPages: 1 });
  const [noteRow, setNoteRow] = useState<CallBackRow | null>(null);
  const [noteText, setNoteText] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const readOnly = staff.isDemo || staff.role === "VIEWER";

  const load = useCallback(async () => {
    try {
      const qs = buildTableQueryString(query);
      const res = await adminFetch<PaginatedResponse<CallBackRow>>(`/api/admin/callbacks?${qs}`);
      setData(res);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not load callback requests.");
    }
  }, [query]);

  useEffect(() => {
    load();
  }, [load]);

  const patchRow = async (id: string, body: Record<string, unknown>) => {
    setErr(null);
    try {
      await adminFetch(`/api/admin/callbacks/${id}`, { method: "PATCH", body: JSON.stringify(body) });
      await load();
      onRefreshCounts();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Update failed.");
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold text-slate-900">Request Call Back</h2>
      </div>
      {err && <p className="text-xs text-red-700 bg-red-50 p-2 rounded">{err}</p>}

      <AdminDataTable
        query={query}
        onQueryChange={setQuery}
        data={data}
        columns={[
          {
            key: "memberName",
            label: "User",
            sortable: true,
            render: (r) => <MemberAvatarCell name={r.memberName} photoKey={r.photoKey} />,
          },
          { key: "memberCode", label: "Member Profile Id", render: (r) => <span className="font-mono font-bold">{r.memberCode}</span> },
          {
            key: "type",
            label: "Type",
            sortable: true,
            render: (r) => (
              <span
                className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                  r.type === "suspicious" ? "bg-red-100 text-red-800" : "bg-blue-100 text-blue-800"
                }`}
              >
                {r.type}
              </span>
            ),
          },
          { key: "email", label: "Email", render: (r) => r.email },
          { key: "createdAt", label: "Time", sortable: true, render: (r) => formatAdminDateTime(r.createdAt) },
          { key: "eName", label: "E Name", sortable: true, render: (r) => r.eName || "—" },
          {
            key: "view",
            label: "View",
            render: (r) => (
              <div className="flex flex-wrap gap-1.5 items-center">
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
                  onClick={() => patchRow(r.id, { seen: !r.seen })}
                  className={`px-2.5 py-1 rounded text-white text-[11px] font-bold disabled:opacity-40 ${
                    r.seen ? "bg-[#2563EB]" : "bg-[#DC2626]"
                  }`}
                >
                  {r.seen ? "Seen" : "Unseen"}
                </button>
                {!r.eName && (
                  <button
                    type="button"
                    disabled={readOnly}
                    onClick={() => patchRow(r.id, { claim: true })}
                    className="px-2 py-1 rounded border border-slate-300 text-[11px] font-bold disabled:opacity-40"
                  >
                    Claim
                  </button>
                )}
                <button
                  type="button"
                  disabled={readOnly}
                  onClick={() => {
                    setNoteRow(r);
                    setNoteText(r.notes);
                  }}
                  className="px-2 py-1 rounded border border-slate-300 text-[11px] font-semibold disabled:opacity-40"
                >
                  {r.status === "DONE" ? "Done ✓" : "Note / Done"}
                </button>
              </div>
            ),
          },
        ]}
      />

      {noteRow && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl p-5 w-full max-w-md space-y-3">
            <h3 className="text-sm font-bold">Call Back Notes — {noteRow.memberName}</h3>
            <textarea
              rows={3}
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              className="w-full rounded border border-slate-300 px-3 py-2 text-xs"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={async () => {
                  await patchRow(noteRow.id, { notes: noteText, status: "DONE" });
                  setNoteRow(null);
                }}
                className="flex-1 py-2 rounded bg-[#16A34A] text-white text-xs font-bold"
              >
                Save &amp; Mark Done
              </button>
              <button type="button" onClick={() => setNoteRow(null)} className="px-3 py-2 rounded border text-xs">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function PaymentInformationPage({
  staff,
  salesOrderView,
  onViewMember,
  onRefreshCounts,
}: {
  staff: AdminStaffUser;
  salesOrderView?: boolean;
  onViewMember: (memberId: string) => void;
  onRefreshCounts: () => void;
}) {
  const [query, setQuery] = useState<TableQuery>({ page: 1, limit: 10, search: "", sortBy: "createdAt", sortDir: "desc" });
  const [status, setStatus] = useState("ALL");
  const [type, setType] = useState("ALL");
  const [plan, setPlan] = useState("ALL");
  const [currency, setCurrency] = useState("ALL");
  const [lessThan40, setLessThan40] = useState(false);

  const [data, setData] = useState<PaginatedResponse<PaymentOrderRow>>({ items: [], total: 0, page: 1, limit: 10, totalPages: 1 });
  const [manualModal, setManualModal] = useState(false);
  const [manualForm, setManualForm] = useState({ memberId: "", plan: "Unlimited Plan - Until You Marry", amount: 6999, currency: "INR" as "INR" | "SAR", notes: "" });
  const [err, setErr] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const readOnly = staff.isDemo || staff.role === "VIEWER";

  const load = useCallback(async () => {
    try {
      const qs = buildTableQueryString(query, {
        status,
        type,
        plan,
        currency,
        lessThan40: lessThan40 ? "true" : undefined,
      });
      const res = await adminFetch<PaginatedResponse<PaymentOrderRow>>(`/api/admin/payments?${qs}`);
      setData(res);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Failed to load payments.");
    }
  }, [query, status, type, plan, currency, lessThan40]);

  useEffect(() => {
    load();
  }, [load]);

  const handleExport = async () => {
    const csv = await fetch("/api/admin/payments/export", { credentials: "include" }).then((r) => r.text());
    triggerCsvDownload("qabiltoo-payments.csv", csv);
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-bold text-slate-900">
          {salesOrderView ? "Sales Order Records" : "Payment Information"}
        </h2>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setLessThan40((v) => !v);
              setQuery((q) => ({ ...q, page: 1 }));
            }}
            className={`px-3 py-1.5 rounded text-xs font-bold border ${
              lessThan40
                ? "bg-[#DC2626] text-white border-[#DC2626]"
                : "bg-red-50 text-[#DC2626] border-red-200"
            }`}
          >
            Less than 40
          </button>
          <button
            type="button"
            disabled={readOnly}
            onClick={() => setManualModal(true)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-[#16A34A] text-white text-xs font-bold disabled:opacity-40"
          >
            <Plus className="w-3.5 h-3.5" /> Record Manual Payment
          </button>
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-[#2563EB] text-white text-xs font-bold"
          >
            <Download className="w-3.5 h-3.5" /> Export CSV
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 text-xs pb-2 border-b border-slate-100">
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="rounded border border-slate-300 px-2 py-1.5">
          <option value="ALL">Status: All</option>
          <option value="paid razorpay_checkout">paid razorpay_checkout</option>
          <option value="paid details">paid details</option>
          <option value="pending razorpay_checkout">pending razorpay_checkout</option>
          <option value="pending details">pending details</option>
          <option value="failed details">failed details</option>
        </select>
        <select value={type} onChange={(e) => setType(e.target.value)} className="rounded border border-slate-300 px-2 py-1.5">
          <option value="ALL">Type: All</option>
          <option value="Direct">Direct</option>
          <option value="Live Discount">Live Discount</option>
          <option value="QR Code">QR Code</option>
          <option value="Admin">Admin</option>
        </select>
        <select value={plan} onChange={(e) => setPlan(e.target.value)} className="rounded border border-slate-300 px-2 py-1.5">
          <option value="ALL">Plan: All</option>
          <option value="Unlimited">Unlimited</option>
          <option value="Gold">Gold</option>
          <option value="Basic">Basic</option>
          <option value="Assisted">Assisted</option>
        </select>
        <select value={currency} onChange={(e) => setCurrency(e.target.value)} className="rounded border border-slate-300 px-2 py-1.5">
          <option value="ALL">Currency: All</option>
          <option value="INR">INR</option>
          <option value="SAR">SAR</option>
        </select>
      </div>

      {err && <p className="text-xs text-red-700 bg-red-50 p-2 rounded">{err}</p>}
      {msg && <p className="text-xs text-green-700 bg-green-50 p-2 rounded">{msg}</p>}

      <AdminDataTable
        query={query}
        onQueryChange={setQuery}
        data={data}
        columns={[
          {
            key: "memberName",
            label: "User",
            sortable: true,
            render: (r) => <MemberAvatarCell name={r.memberName} photoKey={r.photoKey} subtitle={r.orderCode} />,
          },
          {
            key: "amount",
            label: "Price",
            sortable: true,
            render: (r) => <span className="font-bold tabular-nums">{r.amount} {r.currency}</span>,
          },
          { key: "plan", label: "Plan", render: (r) => r.plan },
          {
            key: "status",
            label: "Status",
            sortable: true,
            render: (r) => (
              <span
                className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                  r.status.startsWith("paid")
                    ? "bg-green-100 text-green-800"
                    : r.status.startsWith("failed")
                      ? "bg-red-100 text-red-800"
                      : "bg-amber-100 text-amber-800"
                }`}
              >
                {r.status}
              </span>
            ),
          },
          { key: "type", label: "Type", render: (r) => r.type },
          {
            key: "percent",
            label: "Percent",
            sortable: true,
            render: (r) => (
              <span className={`font-bold tabular-nums ${r.percent < 40 ? "text-[#DC2626]" : "text-slate-800"}`}>
                {r.percent}%
              </span>
            ),
          },
          { key: "createdAt", label: "Date & Time", sortable: true, render: (r) => formatAdminDateTime(r.createdAt) },
          { key: "eName", label: "E Name", render: (r) => r.eName || "—" },
          {
            key: "view",
            label: "View",
            render: (r) => (
              <div className="flex gap-1.5">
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
                    await adminFetch(`/api/admin/payments/${r.id}/seen`, { method: "PATCH", body: JSON.stringify({ seen: !r.seen }) });
                    await load();
                    onRefreshCounts();
                  }}
                  className={`px-2.5 py-1 rounded text-white text-[11px] font-bold disabled:opacity-40 ${
                    r.seen ? "bg-[#2563EB]" : "bg-[#DC2626]"
                  }`}
                >
                  {r.seen ? "Seen" : "Open"}
                </button>
              </div>
            ),
          },
        ]}
      />

      {manualModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl p-5 w-full max-w-md space-y-3">
            <h3 className="text-sm font-bold">Record Manual Payment (Type: Admin)</h3>
            <input
              placeholder="Member ID or Code (e.g. QB1004)"
              value={manualForm.memberId}
              onChange={(e) => setManualForm({ ...manualForm, memberId: e.target.value })}
              className="w-full rounded border border-slate-300 px-3 py-2 text-xs"
            />
            <input
              placeholder="Plan Name"
              value={manualForm.plan}
              onChange={(e) => setManualForm({ ...manualForm, plan: e.target.value })}
              className="w-full rounded border border-slate-300 px-3 py-2 text-xs"
            />
            <div className="flex gap-2">
              <input
                type="number"
                value={manualForm.amount}
                onChange={(e) => setManualForm({ ...manualForm, amount: Number(e.target.value) })}
                className="flex-1 rounded border border-slate-300 px-3 py-2 text-xs"
              />
              <select
                value={manualForm.currency}
                onChange={(e) => setManualForm({ ...manualForm, currency: e.target.value as "INR" | "SAR" })}
                className="rounded border border-slate-300 px-3 py-2 text-xs"
              >
                <option value="INR">INR</option>
                <option value="SAR">SAR</option>
              </select>
            </div>
            <textarea
              rows={2}
              placeholder="Required audit note (bank ref / UPI receipt / guardian verification)..."
              value={manualForm.notes}
              onChange={(e) => setManualForm({ ...manualForm, notes: e.target.value })}
              className="w-full rounded border border-slate-300 px-3 py-2 text-xs"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={async () => {
                  try {
                    await adminFetch("/api/admin/payments/manual", { method: "POST", body: JSON.stringify(manualForm) });
                    setManualModal(false);
                    setMsg("Manual Admin payment recorded and logged.");
                    await load();
                    onRefreshCounts();
                  } catch (e) {
                    setErr(e instanceof Error ? e.message : "Could not record payment.");
                  }
                }}
                className="flex-1 py-2 rounded bg-[#16A34A] text-white text-xs font-bold"
              >
                Save Payment
              </button>
              <button type="button" onClick={() => setManualModal(false)} className="px-3 py-2 rounded border text-xs">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function UsersVisitedPlansPage({
  staff,
  onViewMember,
  onRefreshCounts,
}: {
  staff: AdminStaffUser;
  onViewMember: (memberId: string) => void;
  onRefreshCounts: () => void;
}) {
  const [query, setQuery] = useState<TableQuery>({ page: 1, limit: 10, search: "", sortBy: "visitedAt", sortDir: "desc" });
  const [data, setData] = useState<PaginatedResponse<VisitedPlanRow>>({ items: [], total: 0, page: 1, limit: 10, totalPages: 1 });
  const [err, setErr] = useState<string | null>(null);
  const readOnly = staff.isDemo || staff.role === "VIEWER";

  const load = useCallback(async () => {
    try {
      const qs = buildTableQueryString(query);
      const res = await adminFetch<PaginatedResponse<VisitedPlanRow>>(`/api/admin/visited-plans?${qs}`);
      setData(res);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not load visited plans.");
    }
  }, [query]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-bold text-slate-900">Users Visiting Plans Page</h2>
        <button
          type="button"
          disabled={readOnly}
          onClick={async () => {
            await adminFetch("/api/admin/visited-plans/mark-all-seen", { method: "POST" });
            await load();
            onRefreshCounts();
          }}
          className="px-3.5 py-1.5 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-bold disabled:opacity-40"
        >
          Mark all as seen
        </button>
      </div>
      {err && <p className="text-xs text-red-700 bg-red-50 p-2 rounded">{err}</p>}

      <AdminDataTable
        query={query}
        onQueryChange={setQuery}
        data={data}
        columns={[
          {
            key: "memberName",
            label: "User",
            sortable: true,
            render: (r) => <MemberAvatarCell name={r.memberName} photoKey={r.photoKey} />,
          },
          { key: "memberCode", label: "Member Profile Id", render: (r) => <span className="font-mono font-bold">{r.memberCode}</span> },
          { key: "email", label: "Email", render: (r) => r.email },
          {
            key: "percent",
            label: "Percent",
            sortable: true,
            render: (r) => <span className="font-bold tabular-nums">{r.percent}%</span>,
          },
          { key: "device", label: "Type", render: (r) => r.device },
          { key: "visitedAt", label: "Time", sortable: true, render: (r) => formatAdminDateTime(r.visitedAt) },
          { key: "eName", label: "E Name", render: (r) => r.eName || "—" },
          {
            key: "view",
            label: "View",
            render: (r) => (
              <button
                type="button"
                onClick={() => onViewMember(r.memberId)}
                className="px-2.5 py-1 rounded bg-[#16A34A] text-white text-[11px] font-bold"
              >
                View Profile
              </button>
            ),
          },
          {
            key: "status",
            label: "Status",
            render: (r) => (
              <button
                type="button"
                disabled={readOnly}
                onClick={async () => {
                  await adminFetch(`/api/admin/visited-plans/${r.id}/seen`, { method: "PATCH", body: JSON.stringify({ seen: !r.seen }) });
                  await load();
                  onRefreshCounts();
                }}
                className={`px-2.5 py-1 rounded text-white text-[11px] font-bold disabled:opacity-40 ${
                  r.seen ? "bg-[#2563EB]" : "bg-[#DC2626]"
                }`}
              >
                {r.seen ? "Seen" : "Unseen"}
              </button>
            ),
          },
        ]}
      />
    </div>
  );
}
