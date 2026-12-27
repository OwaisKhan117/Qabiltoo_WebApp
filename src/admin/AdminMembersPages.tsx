import React, { useCallback, useEffect, useState } from "react";
import { ArrowLeft, Bot, Check, Eye, Lock, ShieldCheck, Trash2, XCircle } from "lucide-react";
import {
  adminFetch,
  buildTableQueryString,
  formatAdminDateTime,
  triggerCsvDownload,
  type AdminSectionId,
  type AdminStaffUser,
  type MemberRow,
  type PaginatedResponse,
  type TableQuery,
} from "./adminTypes";
import { AdminDataTable, MemberAvatarCell } from "./AdminLayoutShell";

const LIST_PARAM_BY_SECTION: Partial<Record<AdminSectionId, string>> = {
  members_all: "all",
  members_free: "free",
  members_unlimited: "unlimited",
  members_pending_otp: "pending_otp",
  members_blocked: "blocked",
  members_deleted: "deleted",
  members_assisted_prediction: "assisted_prediction",
  members_rejected: "rejected",
  pending_all: "pending_all",
  pending_otp_yes: "pending_otp_yes",
  pending_otp_no: "pending_otp_no",
  pending_discard: "pending_discard",
  approved_all: "approved",
  auto_closed: "auto_closed",
};

export function MembersListPage({
  section,
  staff,
  onViewMember,
}: {
  section: AdminSectionId;
  staff: AdminStaffUser;
  onViewMember: (memberId: string) => void;
}) {
  const listKey = LIST_PARAM_BY_SECTION[section] || "all";
  const [query, setQuery] = useState<TableQuery>({ page: 1, limit: 10, search: "", sortBy: "createdAt", sortDir: "desc" });
  const [gender, setGender] = useState("ALL");
  const [region, setRegion] = useState("");
  const [language, setLanguage] = useState("ALL");
  const [plan, setPlan] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [data, setData] = useState<PaginatedResponse<MemberRow>>({ items: [], total: 0, page: 1, limit: 10, totalPages: 1 });
  const [loading, setLoading] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [inactiveDays, setInactiveDays] = useState(180);
  const [err, setErr] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const readOnly = staff.isDemo || staff.role === "VIEWER";

  useEffect(() => {
    setQuery((q) => ({ ...q, page: 1 }));
    setSelectedIds([]);
  }, [section]);

  const load = useCallback(async () => {
    setLoading(true);
    setErr(null);
    try {
      const qs = buildTableQueryString(query, {
        list: listKey,
        gender,
        region,
        language,
        plan,
        status: statusFilter,
      });
      const res = await adminFetch<PaginatedResponse<MemberRow>>(`/api/admin/members?${qs}`);
      setData(res);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Failed to load member list.");
    } finally {
      setLoading(false);
    }
  }, [query, listKey, gender, region, language, plan, statusFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const runAction = async (memberId: string, action: string, extra?: Record<string, unknown>) => {
    setErr(null);
    setMsg(null);
    try {
      await adminFetch(`/api/admin/members/${memberId}/action`, {
        method: "POST",
        body: JSON.stringify({ action, ...extra }),
      });
      setMsg(`Action "${action}" completed.`);
      await load();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Action failed.");
    }
  };

  const runBulk = async (action: "approve" | "reject" | "export_csv") => {
    if (selectedIds.length === 0) return;
    setErr(null);
    try {
      const res = await adminFetch<{ ok?: boolean; csv?: string }>("/api/admin/members/bulk", {
        method: "POST",
        body: JSON.stringify({ ids: selectedIds, action }),
      });
      if (res.csv) {
        triggerCsvDownload(`qabiltoo-members-${listKey}.csv`, res.csv);
      } else {
        setSelectedIds([]);
        setMsg(`Bulk ${action} applied to selected profiles.`);
        await load();
      }
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Bulk operation failed.");
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">
      {err && <div className="rounded-lg bg-red-50 border border-red-200 p-2.5 text-xs font-semibold text-red-700">{err}</div>}
      {msg && <div className="rounded-lg bg-green-50 border border-green-200 p-2.5 text-xs font-semibold text-green-700">{msg}</div>}

      {section === "auto_closed" && (
        <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs">
            <span className="font-bold">Auto-Close Rules:</span>
            <span>Inactive Days ≥</span>
            <input
              type="number"
              value={inactiveDays}
              onChange={(e) => setInactiveDays(Number(e.target.value))}
              className="w-20 rounded border border-slate-300 px-2 py-1 text-xs"
            />
          </div>
          <button
            type="button"
            disabled={readOnly}
            onClick={async () => {
              await adminFetch("/api/admin/settings", {
                method: "PATCH",
                body: JSON.stringify({ section: "autoCloseRules", payload: { inactiveDays } }),
              });
              const r = await adminFetch<{ closedCount: number }>("/api/admin/auto-close/run", { method: "POST" });
              setMsg(`Auto-close rules checked: ${r.closedCount} profiles archived.`);
              await load();
            }}
            className="px-3 py-1.5 rounded-lg bg-[#DC2626] text-white text-xs font-bold disabled:opacity-40"
          >
            Run Auto-Close Rules
          </button>
        </div>
      )}

      {/* Filters & Bulk Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <select value={gender} onChange={(e) => setGender(e.target.value)} className="rounded border border-slate-300 px-2 py-1.5">
            <option value="ALL">Gender: All</option>
            <option value="FEMALE">Bride (Female)</option>
            <option value="MALE">Groom (Male)</option>
          </select>
          <input
            type="text"
            placeholder="City / Region..."
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            className="rounded border border-slate-300 px-2.5 py-1.5 w-32"
          />
          <select value={language} onChange={(e) => setLanguage(e.target.value)} className="rounded border border-slate-300 px-2 py-1.5">
            <option value="ALL">Language: All</option>
            <option value="Urdu">Urdu</option>
            <option value="Hindi">Hindi</option>
            <option value="Arabic">Arabic</option>
            <option value="English">English</option>
            <option value="Malayalam">Malayalam</option>
            <option value="Tamil">Tamil</option>
          </select>
          <select value={plan} onChange={(e) => setPlan(e.target.value)} className="rounded border border-slate-300 px-2 py-1.5">
            <option value="ALL">Plan: All</option>
            <option value="Free">Free</option>
            <option value="Unlimited">Unlimited</option>
            <option value="Assisted">Assisted</option>
          </select>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded border border-slate-300 px-2 py-1.5">
            <option value="ALL">Status: All</option>
            <option value="APPROVED">Approved</option>
            <option value="PENDING">Pending</option>
            <option value="REJECTED">Rejected</option>
            <option value="DISCARDED">Discarded</option>
            <option value="AUTO_CLOSED">Auto Closed</option>
          </select>
        </div>

        {selectedIds.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-bold text-slate-600">{selectedIds.length} selected:</span>
            <button
              type="button"
              disabled={readOnly}
              onClick={() => runBulk("approve")}
              className="px-2.5 py-1 rounded bg-[#16A34A] text-white text-xs font-bold disabled:opacity-40"
            >
              Bulk Approve
            </button>
            <button
              type="button"
              disabled={readOnly}
              onClick={() => runBulk("reject")}
              className="px-2.5 py-1 rounded bg-[#DC2626] text-white text-xs font-bold disabled:opacity-40"
            >
              Bulk Reject
            </button>
            <button
              type="button"
              disabled={readOnly}
              onClick={() => runBulk("export_csv")}
              className="px-2.5 py-1 rounded bg-[#2563EB] text-white text-xs font-bold disabled:opacity-40"
            >
              Export CSV
            </button>
          </div>
        )}
      </div>

      <AdminDataTable
        query={query}
        onQueryChange={setQuery}
        data={data}
        loading={loading}
        selectable
        selectedIds={selectedIds}
        onToggleSelect={(id) =>
          setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
        }
        onToggleSelectAll={(ids) => {
          const allIn = ids.every((id) => selectedIds.includes(id));
          setSelectedIds(allIn ? [] : ids);
        }}
        columns={[
          {
            key: "fullName",
            label: "User",
            sortable: true,
            render: (r) => <MemberAvatarCell name={r.fullName} photoKey={r.photoKey} subtitle={r.contactEmail} />,
          },
          { key: "memberCode", label: "Member Profile Id", sortable: true, render: (r) => <span className="font-mono font-bold">{r.memberCode}</span> },
          { key: "gender", label: "Gender", render: (r) => (r.gender === "FEMALE" ? "Bride" : "Groom") },
          { key: "age", label: "Age", sortable: true, render: (r) => <span className="tabular-nums">{r.age}</span> },
          { key: "city", label: "City / Region", render: (r) => `${r.city}, ${r.state}` },
          { key: "motherTongue", label: "Mother Tongue", render: (r) => r.motherTongue },
          { key: "membershipTier", label: "Plan", sortable: true, render: (r) => r.membershipTier },
          { key: "tier", label: "Verification", render: (r) => r.tier },
          {
            key: "completionPercent",
            label: "Percent",
            sortable: true,
            render: (r) => (
              <span className={`font-bold tabular-nums ${r.completionPercent < 40 ? "text-red-600" : "text-slate-800"}`}>
                {r.completionPercent}%
              </span>
            ),
          },
          { key: "createdBy", label: "Created By", render: (r) => r.createdBy },
          {
            key: "createdAt",
            label: section === "approved_all" ? "Approved By / Date" : "Registered",
            sortable: true,
            render: (r) =>
              section === "approved_all"
                ? `${r.approvedByName || "Admin Desk"} · ${formatAdminDateTime(r.approvedAt || r.createdAt)}`
                : formatAdminDateTime(r.createdAt),
          },
          {
            key: "approvalStatus",
            label: "Status",
            sortable: true,
            render: (r) => (
              <span
                className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                  r.approvalStatus === "APPROVED"
                    ? "bg-green-100 text-green-800"
                    : r.approvalStatus === "REJECTED" || r.deletedAt
                      ? "bg-red-100 text-red-800"
                      : "bg-amber-100 text-amber-800"
                }`}
              >
                {r.deletedAt ? "DELETED" : r.approvalStatus}
              </span>
            ),
          },
          {
            key: "actions",
            label: "Actions",
            render: (r) => (
              <div className="flex flex-wrap gap-1">
                <button
                  type="button"
                  onClick={() => onViewMember(r.id)}
                  className="px-2.5 py-1 rounded bg-[#16A34A] hover:bg-[#15803D] text-white text-[11px] font-bold whitespace-nowrap"
                >
                  View Profile
                </button>
                {r.approvalStatus !== "APPROVED" && !r.deletedAt && (
                  <button
                    type="button"
                    disabled={readOnly}
                    onClick={() => runAction(r.id, "approve")}
                    className="px-2 py-1 rounded bg-[#2563EB] text-white text-[11px] font-bold disabled:opacity-40"
                  >
                    Approve
                  </button>
                )}
                {(r.deletedAt || r.approvalStatus === "AUTO_CLOSED" || r.approvalStatus === "DISCARDED") && (
                  <button
                    type="button"
                    disabled={readOnly}
                    onClick={() => runAction(r.id, "restore")}
                    className="px-2 py-1 rounded bg-[#2563EB] text-white text-[11px] font-bold disabled:opacity-40"
                  >
                    Restore
                  </button>
                )}
                {!r.deletedAt && (
                  <button
                    type="button"
                    disabled={readOnly}
                    onClick={() => runAction(r.id, r.blockedContact ? "unblock" : "block")}
                    className={`px-2 py-1 rounded text-white text-[11px] font-bold disabled:opacity-40 ${
                      r.blockedContact ? "bg-[#2563EB]" : "bg-[#DC2626]"
                    }`}
                  >
                    {r.blockedContact ? "Unblock" : "Block"}
                  </button>
                )}
                {(section === "pending_discard" || section === "members_deleted") && staff.role === "SUPER_ADMIN" && (
                  <button
                    type="button"
                    disabled={readOnly}
                    onClick={() => runAction(r.id, "hard_delete")}
                    className="px-2 py-1 rounded bg-[#DC2626] text-white text-[11px] font-bold disabled:opacity-40"
                  >
                    Perm Delete
                  </button>
                )}
              </div>
            ),
          },
        ]}
      />
    </div>
  );
}

export function MemberDetailView({
  memberId,
  staff,
  onBack,
}: {
  memberId: string;
  staff: AdminStaffUser;
  onBack: () => void;
}) {
  const [detail, setDetail] = useState<{
    member: MemberRow;
    verifications: Array<{ id: string; documentType: string; lastFourDigits: string; decision: string; frontDocId?: string }>;
    notes: Array<{ id: string; eName: string; note: string; createdAt: number }>;
    ai: { result: string; score: number; reason: string; modelUsed: string } | null;
  } | null>(null);
  const [revealed, setRevealed] = useState<{ email: string; phone: string } | null>(null);
  const [idPreviewUri, setIdPreviewUri] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({ city: "", profession: "", bio: "" });
  const [rejectReason, setRejectReason] = useState("");
  const [noteInput, setNoteInput] = useState("");
  const [planChoice, setPlanChoice] = useState("Unlimited");
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const readOnly = staff.isDemo || staff.role === "VIEWER";

  const load = useCallback(async () => {
    setErr(null);
    try {
      const res = await adminFetch<NonNullable<typeof detail>>(`/api/admin/members/${memberId}`);
      setDetail(res);
      setEditForm({ city: res.member.city, profession: res.member.profession, bio: res.member.bio });
      setPlanChoice(res.member.membershipTier);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not load member record.");
    }
  }, [memberId]);

  useEffect(() => {
    load();
  }, [load]);

  const act = async (action: string, extra?: Record<string, unknown>) => {
    setErr(null);
    setMsg(null);
    try {
      await adminFetch(`/api/admin/members/${memberId}/action`, {
        method: "POST",
        body: JSON.stringify({ action, ...extra }),
      });
      setMsg(`Updated member (${action}).`);
      await load();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Action failed.");
    }
  };

  if (err && !detail) {
    return (
      <div className="bg-white rounded-xl border border-red-200 p-5 space-y-3">
        <p className="text-xs font-semibold text-red-700">{err}</p>
        <button type="button" onClick={onBack} className="text-xs font-bold text-[#2563EB]">
          ← Back
        </button>
      </div>
    );
  }
  if (!detail) return <div className="bg-white rounded-xl border p-5 text-xs text-slate-500">Loading member record...</div>;

  const { member } = detail;

  return (
    <div className="space-y-4">
      <button type="button" onClick={onBack} className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1E2647]">
        <ArrowLeft className="w-4 h-4" /> Back to list
      </button>

      {err && <div className="rounded bg-red-50 border border-red-200 p-2.5 text-xs font-semibold text-red-700">{err}</div>}
      {msg && <div className="rounded bg-green-50 border border-green-200 p-2.5 text-xs font-semibold text-green-700">{msg}</div>}

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="space-y-3">
          <MemberAvatarCell name={member.fullName} photoKey={member.photoKey} subtitle={`${member.memberCode} · ${member.gender}`} />
          <div className="text-xs space-y-1 text-slate-600">
            <p><strong>Age / City:</strong> {member.age} yrs · {member.city}, {member.country}</p>
            <p><strong>Plan / Tier:</strong> {member.membershipTier} · {member.tier}</p>
            <p><strong>Profile Completion:</strong> {member.completionPercent}%</p>
            <p><strong>Approval Status:</strong> {member.approvalStatus}</p>
            <p><strong>Wali:</strong> {member.waliName || member.waliRelation}</p>
          </div>

          <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 space-y-1.5 text-xs">
            <p className="font-bold text-slate-800 flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-[#DC2626]" /> Contact Privacy
            </p>
            <p>Email: {revealed ? revealed.email : member.contactEmail}</p>
            <p>Phone: {revealed ? revealed.phone : member.contactPhone}</p>
            {!revealed && !readOnly && (
              <button
                type="button"
                onClick={async () => {
                  const res = await adminFetch<{ email: string; phone: string }>(`/api/admin/members/${member.id}/reveal-pii`, { method: "POST" });
                  setRevealed(res);
                }}
                className="px-2.5 py-1 rounded bg-[#2563EB] text-white text-[11px] font-bold inline-flex items-center gap-1"
              >
                <Eye className="w-3 h-3" /> Reveal Full Contact (Logged)
              </button>
            )}
          </div>
        </div>

        {/* Moderation & Edit */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase text-slate-700">Edit &amp; Plan Controls</h3>
          <input
            type="text"
            value={editForm.city}
            onChange={(e) => setEditForm({ ...editForm, city: e.target.value })}
            placeholder="City"
            className="w-full rounded border border-slate-300 px-3 py-1.5 text-xs"
          />
          <input
            type="text"
            value={editForm.profession}
            onChange={(e) => setEditForm({ ...editForm, profession: e.target.value })}
            placeholder="Profession"
            className="w-full rounded border border-slate-300 px-3 py-1.5 text-xs"
          />
          <textarea
            rows={3}
            value={editForm.bio}
            onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
            className="w-full rounded border border-slate-300 px-3 py-1.5 text-xs"
          />
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={readOnly}
              onClick={() => act("edit", editForm)}
              className="px-3 py-1.5 rounded bg-[#2563EB] text-white text-xs font-bold disabled:opacity-40"
            >
              Save Edits
            </button>
            <button
              type="button"
              disabled={readOnly}
              onClick={() => act("approve")}
              className="px-3 py-1.5 rounded bg-[#16A34A] text-white text-xs font-bold disabled:opacity-40 inline-flex items-center gap-1"
            >
              <Check className="w-3.5 h-3.5" /> Approve
            </button>
            <button
              type="button"
              disabled={readOnly}
              onClick={() => act(member.blockedContact ? "unblock" : "block")}
              className="px-3 py-1.5 rounded bg-[#DC2626] text-white text-xs font-bold disabled:opacity-40"
            >
              {member.blockedContact ? "Unblock" : "Block"}
            </button>
          </div>

          <div className="flex gap-2 pt-2 border-t">
            <select value={planChoice} onChange={(e) => setPlanChoice(e.target.value)} className="rounded border px-2 py-1 text-xs">
              <option value="Free">Free</option>
              <option value="Silver">Silver</option>
              <option value="Gold">Gold</option>
              <option value="Unlimited">Unlimited</option>
              <option value="Assisted">Assisted</option>
            </select>
            <button
              type="button"
              disabled={readOnly}
              onClick={() => act("change_plan", { membershipTier: planChoice })}
              className="px-3 py-1 rounded bg-[#1E2647] text-white text-xs font-bold disabled:opacity-40"
            >
              Change Plan
            </button>
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Rejection reason..."
              className="flex-1 rounded border border-slate-300 px-2.5 py-1 text-xs"
            />
            <button
              type="button"
              disabled={readOnly}
              onClick={() => act("reject", { reason: rejectReason || "Did not meet verification criteria." })}
              className="px-3 py-1 rounded bg-[#DC2626] text-white text-xs font-bold disabled:opacity-40 inline-flex items-center gap-1"
            >
              <XCircle className="w-3.5 h-3.5" /> Reject
            </button>
          </div>
        </div>

        {/* AI, ID Vault & Notes */}
        <div className="space-y-3">
          <div className="rounded-lg border border-slate-200 p-3 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold flex items-center gap-1">
                <Bot className="w-4 h-4 text-[#2563EB]" /> AI Approval Signal
              </span>
              <button
                type="button"
                disabled={readOnly}
                onClick={async () => {
                  await adminFetch(`/api/admin/ai-approval/${member.id}/run`, { method: "POST" });
                  await load();
                }}
                className="px-2 py-0.5 rounded bg-[#1E2647] text-white text-[11px] font-bold disabled:opacity-40"
              >
                Run AI
              </button>
            </div>
            {detail.ai ? (
              <p className="text-slate-600">
                <strong>{detail.ai.result}</strong> ({detail.ai.score}%) — {detail.ai.reason}
              </p>
            ) : (
              <p className="text-slate-400">No screening record yet.</p>
            )}
          </div>

          {(staff.role === "ADMIN" || staff.role === "SUPER_ADMIN") && !staff.isDemo && (
            <div className="rounded-lg border border-slate-200 p-3 space-y-2 text-xs">
              <p className="font-bold flex items-center gap-1">
                <ShieldCheck className="w-4 h-4 text-[#16A34A]" /> Private ID Documents
              </p>
              {detail.verifications.length === 0 ? (
                <p className="text-slate-400">No ID submission uploaded.</p>
              ) : (
                detail.verifications.map((v) => (
                  <div key={v.id} className="flex items-center justify-between border-t pt-1.5">
                    <span>{v.documentType} (••{v.lastFourDigits || "0000"}) · {v.decision}</span>
                    {v.frontDocId && (
                      <button
                        type="button"
                        onClick={async () => {
                          const signed = await adminFetch<{ signedUrl: string }>(`/api/admin/members/${member.id}/id-doc-url/${v.frontDocId}`);
                          const docRes = await adminFetch<{ doc: { encodedDataUri: string } }>(signed.signedUrl);
                          setIdPreviewUri(docRes.doc.encodedDataUri);
                        }}
                        className="px-2 py-0.5 rounded bg-[#2563EB] text-white text-[11px] font-bold"
                      >
                        Signed Preview
                      </button>
                    )}
                  </div>
                ))
              )}
              {idPreviewUri && <img src={idPreviewUri} alt="ID Document Preview" className="max-h-36 rounded border" />}
            </div>
          )}

          <div className="rounded-lg border border-slate-200 p-3 space-y-2 text-xs">
            <p className="font-bold">Counselor Notes</p>
            <div className="flex gap-1.5">
              <input
                type="text"
                value={noteInput}
                onChange={(e) => setNoteInput(e.target.value)}
                placeholder="Add internal note..."
                className="flex-1 rounded border border-slate-300 px-2.5 py-1 text-xs"
              />
              <button
                type="button"
                disabled={readOnly}
                onClick={() => {
                  act("add_note", { note: noteInput });
                  setNoteInput("");
                }}
                className="px-2.5 py-1 rounded bg-[#16A34A] text-white font-bold disabled:opacity-40"
              >
                Add
              </button>
            </div>
            <div className="max-h-28 overflow-y-auto space-y-1">
              {detail.notes.map((n) => (
                <p key={n.id} className="text-[11px] text-slate-600 bg-slate-50 p-1.5 rounded">
                  <strong>{n.eName}:</strong> {n.note}
                </p>
              ))}
            </div>
          </div>

          {staff.role === "SUPER_ADMIN" && !staff.isDemo && (
            <button
              type="button"
              onClick={async () => {
                await act("dpdp_erase");
                onBack();
              }}
              className="w-full py-2 rounded-lg bg-[#DC2626] text-white text-xs font-bold inline-flex items-center justify-center gap-1"
            >
              <Trash2 className="w-3.5 h-3.5" /> DPDP Permanent Erase
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
