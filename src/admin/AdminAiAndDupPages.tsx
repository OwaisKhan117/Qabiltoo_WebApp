import React, { useCallback, useEffect, useState } from "react";
import { Bot, GitCompare, Sparkles } from "lucide-react";
import {
  adminFetch,
  buildTableQueryString,
  formatAdminDateTime,
  type AdminSectionId,
  type AdminStaffUser,
  type AiScreeningRow,
  type DuplicatePairItem,
  type PaginatedResponse,
  type TableQuery,
} from "./adminTypes";
import { AdminDataTable, MemberAvatarCell } from "./AdminLayoutShell";

export function AiApprovalPage({
  section,
  staff,
  onNavigate,
  onViewMember,
}: {
  section: "ai_free" | "ai_accepted" | "ai_pending";
  staff: AdminStaffUser;
  onNavigate: (s: AdminSectionId) => void;
  onViewMember: (memberId: string) => void;
}) {
  const subtab = section === "ai_accepted" ? "accepted" : section === "ai_pending" ? "pending" : "free";
  const [query, setQuery] = useState<TableQuery>({ page: 1, limit: 10, search: "", sortBy: "createdAt", sortDir: "desc" });
  const [data, setData] = useState<PaginatedResponse<AiScreeningRow>>({ items: [], total: 0, page: 1, limit: 10, totalPages: 1 });
  const [err, setErr] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const readOnly = staff.isDemo || staff.role === "VIEWER";

  const load = useCallback(async () => {
    try {
      const qs = buildTableQueryString(query, { subtab });
      const res = await adminFetch<PaginatedResponse<AiScreeningRow>>(`/api/admin/ai-approval?${qs}`);
      setData(res);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Failed to load AI Approval queue.");
    }
  }, [query, subtab]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">
      <div className="flex flex-wrap gap-2 border-b border-slate-100 pb-3">
        {[
          { id: "ai_free" as const, label: "AI Free Members" },
          { id: "ai_accepted" as const, label: "Accepted By AI" },
          { id: "ai_pending" as const, label: "AI Pending" },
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

      {err && <p className="text-xs text-red-700 bg-red-50 p-2 rounded">{err}</p>}
      {msg && <p className="text-xs text-green-700 bg-green-50 p-2 rounded">{msg}</p>}

      <AdminDataTable
        query={query}
        onQueryChange={setQuery}
        data={data}
        columns={[
          {
            key: "fullName",
            label: "User",
            sortable: true,
            render: (r) => <MemberAvatarCell name={r.fullName} photoKey={r.photoKey} subtitle={r.memberCode} />,
          },
          { key: "membershipTier", label: "Plan", render: (r) => r.membershipTier },
          { key: "completionPercent", label: "Percent", render: (r) => `${r.completionPercent}%` },
          {
            key: "score",
            label: "AI Score",
            sortable: true,
            render: (r) => <span className="font-bold tabular-nums">{r.score}%</span>,
          },
          {
            key: "result",
            label: "Decision",
            render: (r) => (
              <span
                className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                  r.result === "ACCEPTED" ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-800"
                }`}
              >
                {r.result}
              </span>
            ),
          },
          { key: "reason", label: "AI Summary", render: (r) => <span className="text-slate-600">{r.reason}</span> },
          { key: "modelUsed", label: "Model / Override", render: (r) => r.overriddenBy ? `Override: ${r.overriddenBy}` : r.modelUsed },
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
                    const out = await adminFetch<{ screening: AiScreeningRow }>(`/api/admin/ai-approval/${r.memberId}/run`, { method: "POST" });
                    setMsg(`AI Screened ${r.fullName}: ${out.screening.result} (${out.screening.score}%)`);
                    await load();
                  }}
                  className="px-2 py-1 rounded bg-[#1E2647] text-white text-[11px] font-bold disabled:opacity-40 inline-flex items-center gap-1"
                >
                  <Sparkles className="w-3 h-3" /> Run AI
                </button>
                <button
                  type="button"
                  disabled={readOnly}
                  onClick={async () => {
                    await adminFetch(`/api/admin/ai-approval/${r.memberId}/override`, {
                      method: "POST",
                      body: JSON.stringify({ result: r.result === "ACCEPTED" ? "PENDING" : "ACCEPTED" }),
                    });
                    await load();
                  }}
                  className="px-2 py-1 rounded bg-[#2563EB] text-white text-[11px] font-bold disabled:opacity-40"
                >
                  {r.result === "ACCEPTED" ? "Hold Pending" : "Accept Override"}
                </button>
              </div>
            ),
          },
        ]}
      />
    </div>
  );
}

export function DuplicateProfilesPage({
  staff,
  onViewMember,
}: {
  staff: AdminStaffUser;
  onViewMember: (memberId: string) => void;
}) {
  const [items, setItems] = useState<DuplicatePairItem[]>([]);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const readOnly = staff.isDemo || staff.role === "VIEWER";

  const load = useCallback(async () => {
    try {
      const res = await adminFetch<{ items: DuplicatePairItem[] }>("/api/admin/duplicates");
      setItems(res.items);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Failed to load duplicate pairs.");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const resolvePair = async (id: string, action: "merge" | "keep" | "block") => {
    setErr(null);
    try {
      await adminFetch(`/api/admin/duplicates/${id}/resolve`, {
        method: "POST",
        body: JSON.stringify({ action }),
      });
      setMsg(`Duplicate pair marked as ${action}.`);
      await load();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Action failed.");
    }
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-slate-600">
          <GitCompare className="w-4 h-4 text-[#DC2626]" />
          <span>Compares phone, email, ID hash, photo hash, and matching Name + Age pairs.</span>
        </div>
        <button
          type="button"
          disabled={readOnly}
          onClick={async () => {
            const r = await adminFetch<{ detectedCount: number }>("/api/admin/duplicates/scan", { method: "POST" });
            setMsg(`Scan complete: ${r.detectedCount} new candidate pairs found.`);
            await load();
          }}
          className="px-3.5 py-2 rounded-lg bg-[#2563EB] text-white text-xs font-bold disabled:opacity-40 inline-flex items-center gap-1.5"
        >
          <Bot className="w-3.5 h-3.5" /> Scan for Duplicates
        </button>
      </div>

      {err && <div className="rounded bg-red-50 border border-red-200 p-2.5 text-xs font-semibold text-red-700">{err}</div>}
      {msg && <div className="rounded bg-green-50 border border-green-200 p-2.5 text-xs font-semibold text-green-700">{msg}</div>}

      <div className="space-y-4">
        {items.map((pair) => (
          <div key={pair.id} className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-red-100 text-red-800 font-bold">{pair.reason}</span>
                <span className="font-bold text-slate-700">Confidence: {pair.confidence}%</span>
                <span className="text-slate-400">{formatAdminDateTime(pair.createdAt)}</span>
              </div>
              <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${pair.status === "OPEN" ? "bg-amber-100 text-amber-800" : "bg-slate-100 text-slate-700"}`}>
                {pair.status}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[pair.memberA, pair.memberB].map((m, idx) =>
                m ? (
                  <div key={m.id} className="rounded-lg border border-slate-200 p-3 flex items-center justify-between gap-3">
                    <MemberAvatarCell
                      name={`${idx === 0 ? "Primary" : "Duplicate"}: ${m.fullName}`}
                      photoKey={m.photoKey}
                      subtitle={`${m.memberCode} · ${m.city} · ${m.age}y · ${m.contactPhone}`}
                    />
                    <button
                      type="button"
                      onClick={() => onViewMember(m.id)}
                      className="px-2.5 py-1 rounded bg-[#16A34A] text-white text-[11px] font-bold shrink-0"
                    >
                      View Profile
                    </button>
                  </div>
                ) : null,
              )}
            </div>

            {pair.status === "OPEN" && (
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  disabled={readOnly}
                  onClick={() => resolvePair(pair.id, "merge")}
                  className="px-3 py-1.5 rounded bg-[#2563EB] text-white text-xs font-bold disabled:opacity-40"
                >
                  Merge (Archive Duplicate)
                </button>
                <button
                  type="button"
                  disabled={readOnly}
                  onClick={() => resolvePair(pair.id, "keep")}
                  className="px-3 py-1.5 rounded bg-[#16A34A] text-white text-xs font-bold disabled:opacity-40"
                >
                  Keep Both
                </button>
                <button
                  type="button"
                  disabled={readOnly}
                  onClick={() => resolvePair(pair.id, "block")}
                  className="px-3 py-1.5 rounded bg-[#DC2626] text-white text-xs font-bold disabled:opacity-40"
                >
                  Block Duplicate
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
