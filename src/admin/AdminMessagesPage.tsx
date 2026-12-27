import React, { useCallback, useEffect, useState } from "react";
import { Lock, Search, Send, Star } from "lucide-react";
import {
  adminFetch,
  formatAdminDateTime,
  type AdminSectionId,
  type AdminStaffUser,
  type MemberRow,
  type SupportMessageItem,
  type SupportThread,
} from "./adminTypes";
import { MemberAvatarCell } from "./AdminLayoutShell";

export function AdminMessagesPage({
  section,
  staff,
  onNavigate,
  onViewMember,
  onRefreshCounts,
}: {
  section: "messages_unseen" | "messages_starred" | "messages_help";
  staff: AdminStaffUser;
  onNavigate: (s: AdminSectionId) => void;
  onViewMember: (memberId: string) => void;
  onRefreshCounts: () => void;
}) {
  const [filterMode, setFilterMode] = useState<"unseen" | "recent" | "starred" | "help">(
    section === "messages_starred" ? "starred" : section === "messages_help" ? "help" : "unseen",
  );
  const [search, setSearch] = useState("");
  const [threads, setThreads] = useState<SupportThread[]>([]);
  const [activeMemberId, setActiveMemberId] = useState<string | null>(null);
  const [threadData, setThreadData] = useState<{
    member: MemberRow | null;
    messages: SupportMessageItem[];
    openReportId: string | null;
  } | null>(null);
  const [reportedChat, setReportedChat] = useState<Array<{ id: string; senderName: string; text: string; createdAt: number }> | null>(null);
  const [replyText, setReplyText] = useState("");
  const [err, setErr] = useState<string | null>(null);

  const readOnly = staff.isDemo || staff.role === "VIEWER";

  useEffect(() => {
    if (section === "messages_starred") setFilterMode("starred");
    else if (section === "messages_help") setFilterMode("help");
    else setFilterMode("unseen");
  }, [section]);

  const loadThreads = useCallback(async () => {
    try {
      const qs = new URLSearchParams({ filter: filterMode, search });
      const res = await adminFetch<{ threads: SupportThread[] }>(`/api/admin/messages/threads?${qs.toString()}`);
      setThreads(res.threads);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not load threads.");
    }
  }, [filterMode, search]);

  const loadActiveThread = useCallback(async (memberId: string) => {
    try {
      const res = await adminFetch<{
        member: MemberRow | null;
        messages: SupportMessageItem[];
        openReportId: string | null;
      }>(`/api/admin/messages/thread/${memberId}`);
      setThreadData(res);
      setReportedChat(null);
      onRefreshCounts();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Failed to load thread.");
    }
  }, [onRefreshCounts]);

  useEffect(() => {
    loadThreads();
  }, [loadThreads]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeMemberId || !replyText.trim()) return;
    setErr(null);
    try {
      await adminFetch(`/api/admin/messages/thread/${activeMemberId}`, {
        method: "POST",
        body: JSON.stringify({ body: replyText.trim() }),
      });
      setReplyText("");
      await loadActiveThread(activeMemberId);
      await loadThreads();
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : "Failed to send message.");
    }
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setFilterMode("recent")}
            className={`font-bold hover:underline ${filterMode === "recent" ? "text-[#DC2626]" : "text-[#2563EB]"}`}
          >
            Show recent messages
          </button>
          <span className="text-slate-300">|</span>
          <button
            type="button"
            onClick={() => {
              setFilterMode("starred");
              onNavigate("messages_starred");
            }}
            className={`font-bold hover:underline ${filterMode === "starred" ? "text-[#DC2626]" : "text-[#2563EB]"}`}
          >
            Show all important messages
          </button>
          <span className="text-slate-300">|</span>
          <button
            type="button"
            onClick={() => {
              setFilterMode("unseen");
              onNavigate("messages_unseen");
            }}
            className={`font-bold hover:underline ${filterMode === "unseen" ? "text-[#DC2626]" : "text-[#2563EB]"}`}
          >
            Unseen Messages
          </button>
          <span className="text-slate-300">|</span>
          <button
            type="button"
            onClick={() => {
              setFilterMode("help");
              onNavigate("messages_help");
            }}
            className={`font-bold hover:underline ${filterMode === "help" ? "text-[#DC2626]" : "text-[#2563EB]"}`}
          >
            Help Msg
          </button>
        </div>
      </div>

      {err && <p className="text-xs text-red-700 bg-red-50 p-2 rounded">{err}</p>}

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm grid grid-cols-1 lg:grid-cols-12 min-h-[520px] overflow-hidden">
        {/* Left Thread List */}
        <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-slate-200 flex flex-col">
          <div className="p-3 border-b border-slate-200">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="search here"
                className="w-full rounded-lg border border-slate-300 pl-8 pr-3 py-1.5 text-xs"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-slate-100 max-h-[460px]">
            {threads.length === 0 ? (
              <p className="p-5 text-xs text-slate-500 text-center">No matching conversations.</p>
            ) : (
              threads.map((t) => (
                <button
                  key={t.memberId}
                  type="button"
                  onClick={() => {
                    setActiveMemberId(t.memberId);
                    loadActiveThread(t.memberId);
                  }}
                  className={`w-full text-left p-3 flex items-center justify-between gap-2 hover:bg-slate-50 ${
                    activeMemberId === t.memberId ? "bg-blue-50/70" : ""
                  }`}
                >
                  <MemberAvatarCell
                    name={`${t.memberName} | ${t.staffName}`}
                    photoKey={t.photoKey}
                    subtitle={t.lastBody}
                  />
                  {t.unreadCount > 0 && (
                    <span
                      aria-label="Unread indicator"
                      className="w-2.5 h-2.5 rounded-full bg-[#DC2626] shrink-0"
                    />
                  )}
                </button>
              ))
            )}
          </div>
        </div>

        {/* Right Conversation Pane */}
        <div className="lg:col-span-8 flex flex-col">
          {!activeMemberId || !threadData ? (
            <div className="flex-1 flex items-center justify-center p-10 text-slate-400 text-sm font-semibold">
              Select A Member
            </div>
          ) : (
            <>
              <div className="px-4 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 bg-slate-50">
                <div>
                  <p className="text-xs font-bold text-slate-900">
                    {threadData.member?.fullName || activeMemberId} ({threadData.member?.memberCode})
                  </p>
                  <p className="text-[11px] text-slate-500">Official Qabiltoo Care Support Thread</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {threadData.openReportId && (
                    <button
                      type="button"
                      onClick={async () => {
                        const r = await adminFetch<{
                          messages: Array<{ id: string; senderName: string; text: string; createdAt: number }>;
                        }>(`/api/admin/messages/reported-chat/${threadData.openReportId}`);
                        setReportedChat(r.messages);
                      }}
                      className="px-2.5 py-1 rounded bg-[#DC2626] text-white text-[11px] font-bold inline-flex items-center gap-1"
                    >
                      <Lock className="w-3 h-3" /> Open Report Chat Review
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onViewMember(activeMemberId)}
                    className="px-2.5 py-1 rounded bg-[#16A34A] text-white text-[11px] font-bold"
                  >
                    View Profile
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-2.5 max-h-[360px]">
                {threadData.messages.map((m) => (
                  <div
                    key={m.id}
                    className={`rounded-xl p-3 text-xs max-w-[85%] space-y-1 ${
                      m.direction === "OUTBOUND"
                        ? "ml-auto bg-[#1E2647] text-white"
                        : "bg-slate-100 text-slate-900"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-bold text-[11px]">
                        {m.direction === "OUTBOUND" ? `Staff: ${m.eName}` : threadData.member?.fullName || "Member"}
                      </span>
                      <button
                        type="button"
                        disabled={readOnly}
                        aria-label="Star message"
                        onClick={async () => {
                          await adminFetch(`/api/admin/messages/${m.id}/star`, { method: "PATCH" });
                          await loadActiveThread(activeMemberId);
                        }}
                        className="opacity-80 hover:opacity-100"
                      >
                        <Star className={`w-3.5 h-3.5 ${m.starred ? "fill-amber-400 text-amber-400" : ""}`} />
                      </button>
                    </div>
                    <p>{m.body}</p>
                    <p className="text-[10px] opacity-70">{formatAdminDateTime(m.createdAt)}</p>
                  </div>
                ))}

                {reportedChat && (
                  <div className="rounded-lg border border-red-200 bg-red-50 p-3 space-y-1.5 text-xs">
                    <p className="font-bold text-red-900">Reported Private Chat Transcript (Access Audited)</p>
                    {reportedChat.length === 0 ? (
                      <p className="text-red-700">No private messages logged between participants.</p>
                    ) : (
                      reportedChat.map((cm) => (
                        <p key={cm.id} className="text-red-800">
                          <strong>{cm.senderName}:</strong> {cm.text}
                        </p>
                      ))
                    )}
                  </div>
                )}
              </div>

              <form onSubmit={handleSend} className="p-3 border-t border-slate-200 flex gap-2 bg-white">
                <input
                  type="text"
                  disabled={readOnly}
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Type Message ..."
                  className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-xs disabled:bg-slate-50"
                />
                <button
                  type="submit"
                  disabled={readOnly || !replyText.trim()}
                  className="inline-flex items-center gap-1 px-4 py-2 rounded-lg bg-[#2563EB] text-white text-xs font-bold disabled:opacity-40"
                >
                  <Send className="w-3.5 h-3.5" /> Send
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
