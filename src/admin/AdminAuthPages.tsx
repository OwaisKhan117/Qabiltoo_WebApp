import React, { useCallback, useEffect, useState } from "react";
import { ArrowLeft, KeyRound, Lock, Plus, ShieldCheck, UserPlus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useDocumentMeta } from "../context/QabiltooContext";
import {
  adminFetch,
  formatAdminDateTime,
  saveStaffBearerToken,
  type AdminAuthMeta,
  type AdminStaffUser,
  type StaffRole,
} from "./adminTypes";

export function AdminLoginPage({
  onAuthenticated,
}: {
  onAuthenticated: (staff: AdminStaffUser) => void;
}) {
  useDocumentMeta({
    title: "Staff Sign In — Qabiltoo Admin",
    description: "Secure Qabiltoo staff console authentication.",
    noindex: true,
  });

  const navigate = useNavigate();
  const [meta, setMeta] = useState<AdminAuthMeta>({
    adminPath: "/a3b1",
    demoMode: false,
    needsBootstrap: false,
  });
  const [loadingMeta, setLoadingMeta] = useState(true);

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [totpCode, setTotpCode] = useState("");
  const [requiresTotp, setRequiresTotp] = useState(false);

  const [bootstrapMode, setBootstrapMode] = useState(false);
  const [bootStaffId, setBootStaffId] = useState("super.admin");
  const [bootName, setBootName] = useState("");
  const [bootEmail, setBootEmail] = useState("");
  const [bootPassword, setBootPassword] = useState("");

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    adminFetch<AdminAuthMeta>("/api/admin/auth/meta")
      .then((res) => {
        setMeta(res);
        setBootstrapMode(res.needsBootstrap && !res.demoMode);
      })
      .catch(() => {})
      .finally(() => setLoadingMeta(false));
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res = await adminFetch<{ requiresTotp?: boolean; staff?: AdminStaffUser; token?: string }>(
        "/api/admin/auth/login",
        {
          method: "POST",
          body: JSON.stringify({
            identifier,
            password,
            totpCode: requiresTotp ? totpCode : undefined,
          }),
        },
      );
      if (res.requiresTotp) {
        setRequiresTotp(true);
        setBusy(false);
        return;
      }
      if (res.staff) {
        if (res.token) saveStaffBearerToken(res.token);
        onAuthenticated(res.staff);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid staff credentials.");
    } finally {
      setBusy(false);
    }
  };

  const handleBootstrap = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res = await adminFetch<{ staff: AdminStaffUser; token: string }>("/api/admin/auth/bootstrap", {
        method: "POST",
        body: JSON.stringify({
          staffId: bootStaffId,
          employeeName: bootName,
          email: bootEmail,
          password: bootPassword,
        }),
      });
      saveStaffBearerToken(res.token);
      onAuthenticated(res.staff);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not initialize Super Admin.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0F172A] text-slate-100 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md space-y-5">
        <button
          type="button"
          onClick={() => navigate("/")}
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-300 hover:text-white"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Qabiltoo Web</span>
        </button>

        <div className="rounded-2xl bg-white text-slate-900 shadow-2xl border border-slate-200 p-6 sm:p-7 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div className="flex items-center gap-3">
              <img
                src="/assets/aistudio/WhatsApp_Image_2026-12-22_at_5.45.22_PM_f68b000a.jpeg"
                alt="Qabiltoo"
                className="w-10 h-10 rounded-lg object-cover bg-white border border-amber-400/50"
              />
              <div>
                <h1 className="text-lg font-bold tracking-tight text-[#161B33]">Qabiltoo Admin Login</h1>
                <p className="text-xs text-slate-500">Halal-First Operations & Moderation Console</p>
              </div>
            </div>
            <ShieldCheck className="w-6 h-6 text-[#0B5345]" />
          </div>

          {error && (
            <div className="rounded-lg bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-semibold text-red-700">
              {error}
            </div>
          )}

          {!loadingMeta && meta.needsBootstrap && (
            <div className="flex items-center justify-between rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-900">
              <span>First-time setup: No Super Admin initialized yet.</span>
              <button
                type="button"
                onClick={() => {
                  setBootstrapMode((v) => !v);
                  setError(null);
                }}
                className="font-bold underline"
              >
                {bootstrapMode ? "Staff Login" : "Setup Super Admin"}
              </button>
            </div>
          )}

          {bootstrapMode && meta.needsBootstrap ? (
            <form onSubmit={handleBootstrap} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Super Admin Staff ID</label>
                <input
                  type="text"
                  required
                  value={bootStaffId}
                  onChange={(e) => setBootStaffId(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Employee Name (E Name)</label>
                <input
                  type="text"
                  required
                  value={bootName}
                  onChange={(e) => setBootName(e.target.value)}
                  placeholder="e.g.Tariq Desk"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Work Email</label>
                <input
                  type="email"
                  required
                  value={bootEmail}
                  onChange={(e) => setBootEmail(e.target.value)}
                  placeholder="admin@qabiltoo.in"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Strong Password (min 10 chars)</label>
                <input
                  type="password"
                  required
                  minLength={10}
                  value={bootPassword}
                  onChange={(e) => setBootPassword(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={busy}
                className="w-full py-2.5 rounded-lg bg-[#161B33] text-white text-sm font-semibold hover:bg-[#232B4E] disabled:opacity-60"
              >
                {busy ? "Initializing..." : "Create Super Admin & Enter Console"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Staff ID or Email</label>
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="staff.id or staff@example.test"
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 pl-9 pr-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              {requiresTotp && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">6-Digit 2FA Authenticator Code</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    value={totpCode}
                    onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    placeholder="000000"
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-center tracking-widest font-bold text-base"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={busy}
                className="w-full py-2.5 rounded-lg bg-[#DC2626] text-white text-sm font-bold hover:bg-[#B91C1C] disabled:opacity-60"
              >
                {busy ? "Signing in..." : requiresTotp ? "Verify 2FA & Sign In" : "Sign In to Admin"}
              </button>

              <p className="text-[11px] text-slate-500 text-center">
                Protected by 5-attempt lockout, 30-min idle timeout & HttpOnly cookies.
              </p>
            </form>
          )}

          {meta.demoMode && (
            <div
              data-testid="demo-login-box"
              className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  Demo Mode (Read-Only)
                </span>
                <span className="px-2 py-0.5 rounded bg-blue-100 text-blue-800 text-[10px] font-bold">
                  VIEWER
                </span>
              </div>
              <p className="text-xs font-mono text-slate-800 bg-white border border-slate-200 rounded px-2.5 py-1.5">
                Demo Admin ID: demo.admin  /  Password: Demo@12345
              </p>
              <p className="text-[11px] text-slate-600">
                Shows fake seed data with masked emails, phones &amp; blocked ID documents. Mutations disabled.
              </p>
              <button
                type="button"
                onClick={() => {
                  setBootstrapMode(false);
                  setIdentifier("demo.admin");
                  setPassword("Demo@12345");
                }}
                className="w-full py-2 rounded-lg bg-[#2563EB] text-white text-xs font-semibold hover:bg-[#1D4ED8]"
              >
                Fill demo credentials
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function ChangePasswordModal({ onClose }: { onClose: () => void }) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    setMsg(null);
    try {
      await adminFetch("/api/admin/auth/change-password", {
        method: "POST",
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      setMsg("Staff password updated cleanly.");
      setCurrentPassword("");
      setNewPassword("");
    } catch (error) {
      setErr(error instanceof Error ? error.message : "Failed to update password.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <div className="bg-white rounded-xl border border-slate-200 w-full max-w-md p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900">Change Staff Password</h3>
          <button type="button" onClick={onClose} className="text-xs font-semibold text-slate-500">
            Close
          </button>
        </div>
        {err && <p className="text-xs text-red-700 bg-red-50 p-2 rounded">{err}</p>}
        {msg && <p className="text-xs text-green-700 bg-green-50 p-2 rounded">{msg}</p>}
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Current Password</label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">New Password (min 10 chars)</label>
            <input
              type="password"
              required
              minLength={10}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <button type="submit" className="w-full py-2 rounded-lg bg-[#2563EB] text-white text-xs font-bold">
            Update Password
          </button>
        </form>
      </div>
    </div>
  );
}

export function TwoFactorSetupModal({ onClose }: { onClose: () => void }) {
  const [setupData, setSetupData] = useState<{ secret: string; otpauthUri: string } | null>(null);
  const [code, setCode] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const startSetup = async () => {
    setErr(null);
    try {
      const res = await adminFetch<{ secret: string; otpauthUri: string }>("/api/admin/auth/totp/setup", {
        method: "POST",
      });
      setSetupData(res);
    } catch (error) {
      setErr(error instanceof Error ? error.message : "Could not generate 2FA secret.");
    }
  };

  const verify = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    try {
      await adminFetch("/api/admin/auth/totp/verify", {
        method: "POST",
        body: JSON.stringify({ code }),
      });
      setMsg("TOTP 2FA enabled for your staff account.");
    } catch (error) {
      setErr(error instanceof Error ? error.message : "Invalid verification code.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <div className="bg-white rounded-xl border border-slate-200 w-full max-w-md p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-[#16A34A]" /> Optional TOTP 2FA
          </h3>
          <button type="button" onClick={onClose} className="text-xs font-semibold text-slate-500">
            Close
          </button>
        </div>
        {err && <p className="text-xs text-red-700 bg-red-50 p-2 rounded">{err}</p>}
        {msg && <p className="text-xs text-green-700 bg-green-50 p-2 rounded">{msg}</p>}
        {!setupData ? (
          <button
            type="button"
            onClick={startSetup}
            className="w-full py-2.5 rounded-lg bg-[#161B33] text-white text-xs font-bold"
          >
            Generate Authenticator Secret
          </button>
        ) : (
          <form onSubmit={verify} className="space-y-3">
            <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 text-xs space-y-1">
              <p className="font-semibold text-slate-700">Enter this secret in Google Authenticator / Authy:</p>
              <p className="font-mono font-bold text-slate-900 select-all">{setupData.secret}</p>
            </div>
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              required
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
              placeholder="Enter 6-digit code"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-center font-bold tracking-widest"
            />
            <button type="submit" className="w-full py-2 rounded-lg bg-[#16A34A] text-white text-xs font-bold">
              Enable 2FA
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export function StaffManagementPage({ currentStaff }: { currentStaff: AdminStaffUser }) {
  const [items, setItems] = useState<AdminStaffUser[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const [staffId, setStaffId] = useState("");
  const [email, setEmail] = useState("");
  const [employeeName, setEmployeeName] = useState("");
  const [role, setRole] = useState<StaffRole>("SUPPORT");
  const [password, setPassword] = useState("");
  const [resetTargetId, setResetTargetId] = useState<string | null>(null);
  const [resetPassword, setResetPassword] = useState("");

  const load = useCallback(async () => {
    setError(null);
    try {
      const res = await adminFetch<{ items: AdminStaffUser[] }>("/api/admin/staff");
      setItems(res.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load staff accounts.");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    try {
      await adminFetch("/api/admin/staff", {
        method: "POST",
        body: JSON.stringify({ staffId, email, employeeName, role, password }),
      });
      setStaffId("");
      setEmail("");
      setEmployeeName("");
      setPassword("");
      setInfo("Staff account created.");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create staff user.");
    }
  };

  const handlePatch = async (id: string, body: Record<string, unknown>) => {
    setError(null);
    try {
      await adminFetch(`/api/admin/staff/${id}`, {
        method: "PATCH",
        body: JSON.stringify(body),
      });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Update failed.");
    }
  };

  if (currentStaff.role !== "SUPER_ADMIN") {
    return (
      <div className="bg-white rounded-xl border border-red-200 p-6 text-sm text-red-700 font-semibold">
        Access Restricted: Staff Management is strictly limited to Super Admin.
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {error && <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-xs font-semibold text-red-700">{error}</div>}
      {info && <div className="rounded-lg bg-green-50 border border-green-200 p-3 text-xs font-semibold text-green-700">{info}</div>}

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">
        <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <UserPlus className="w-4 h-4 text-[#2563EB]" /> Create Staff Account
        </h2>
        <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-6 gap-3 items-end">
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">Staff ID</label>
            <input
              type="text"
              required
              value={staffId}
              onChange={(e) => setStaffId(e.target.value)}
              placeholder="e.g. aisha.support"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">Employee Name (E Name)</label>
            <input
              type="text"
              required
              value={employeeName}
              onChange={(e) => setEmployeeName(e.target.value)}
              placeholder="e.g. Aisha Khan"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="staff@example.test"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">Role</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as StaffRole)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
            >
              <option value="SUPER_ADMIN">Super Admin</option>
              <option value="ADMIN">Admin</option>
              <option value="SUPPORT">Support / Employee</option>
              <option value="SALES">Sales</option>
              <option value="VIEWER">Viewer / Demo</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">Initial Password (10+)</label>
            <input
              type="password"
              required
              minLength={10}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-[#16A34A] text-white text-xs font-bold"
          >
            <Plus className="w-3.5 h-3.5" /> Create Staff
          </button>
        </form>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-3">
        <h2 className="text-sm font-bold text-slate-900">Staff Accounts</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 uppercase">
                <th className="py-2.5 px-3">Staff ID</th>
                <th className="py-2.5 px-3">E Name</th>
                <th className="py-2.5 px-3">Email</th>
                <th className="py-2.5 px-3">Role</th>
                <th className="py-2.5 px-3">2FA</th>
                <th className="py-2.5 px-3">Last Login</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((st) => (
                <tr key={st.id} className="hover:bg-slate-50">
                  <td className="py-2.5 px-3 font-mono font-semibold">{st.staffId}</td>
                  <td className="py-2.5 px-3 font-semibold">{st.employeeName}</td>
                  <td className="py-2.5 px-3 text-slate-600">{st.email}</td>
                  <td className="py-2.5 px-3">
                    <select
                      aria-label={`Role for ${st.staffId}`}
                      value={st.role}
                      onChange={(e) => handlePatch(st.id, { role: e.target.value })}
                      className="rounded border border-slate-300 px-2 py-1 text-xs"
                    >
                      <option value="SUPER_ADMIN">SUPER_ADMIN</option>
                      <option value="ADMIN">ADMIN</option>
                      <option value="SUPPORT">SUPPORT</option>
                      <option value="SALES">SALES</option>
                      <option value="VIEWER">VIEWER</option>
                    </select>
                  </td>
                  <td className="py-2.5 px-3">{st.twoFactorEnabled ? "Enabled" : "Off"}</td>
                  <td className="py-2.5 px-3 text-slate-500">{formatAdminDateTime(st.lastLoginAt)}</td>
                  <td className="py-2.5 px-3">
                    <span
                      className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                        st.active ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                      }`}
                    >
                      {st.active ? "Active" : "Disabled"}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => handlePatch(st.id, { active: !st.active })}
                      className={`px-2.5 py-1 rounded text-[11px] font-bold text-white ${
                        st.active ? "bg-[#DC2626]" : "bg-[#16A34A]"
                      }`}
                    >
                      {st.active ? "Disable" : "Enable"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setResetTargetId(st.id);
                        setResetPassword("");
                      }}
                      className="px-2.5 py-1 rounded text-[11px] font-bold bg-[#2563EB] text-white"
                    >
                      Reset Pwd
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {resetTargetId && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl p-5 w-full max-w-sm space-y-3">
            <h3 className="text-sm font-bold">Reset Staff Password</h3>
            <input
              type="password"
              minLength={10}
              value={resetPassword}
              onChange={(e) => setResetPassword(e.target.value)}
              placeholder="New password (min 10 chars)"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={async () => {
                  if (resetPassword.length >= 10) {
                    await handlePatch(resetTargetId, { resetPassword });
                    setResetTargetId(null);
                    setInfo("Staff password reset successfully.");
                  }
                }}
                className="flex-1 py-2 rounded-lg bg-[#2563EB] text-white text-xs font-bold"
              >
                Save New Password
              </button>
              <button
                type="button"
                onClick={() => setResetTargetId(null)}
                className="px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
