import crypto from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import {
  db,
  getSessionSecret,
  hashPassword,
  type DbAccessLog,
  type DbProfile,
  type DbStaffUser,
  type StaffRole,
  type StoreSnapshot,
} from "./db.ts";

export const STAFF_COOKIE = "qabiltoo_staff_session";
export const STAFF_IDLE_TIMEOUT_MS = 30 * 60 * 1000; // 30 minutes idle timeout
export const STAFF_MAX_SESSION_MS = 12 * 60 * 60 * 1000;

export function getAdminPath(): string {
  const raw = (process.env.ADMIN_PATH || "/a3b1").trim();
  const normalized = raw.startsWith("/") ? raw : `/${raw}`;
  return normalized.length >= 3 ? normalized.replace(/\/+$/, "") : "/a3b1";
}

export function isDemoModeEnabled(): boolean {
  return process.env.DEMO_MODE === "true";
}

export function getIdSigningSecret(): string {
  return process.env.ID_SIGNING_SECRET?.trim() || `${getSessionSecret()}:id_docs`;
}

// --- Server-Side Role Matrix ---
export type AdminArea =
  | "DASHBOARD"
  | "MEMBERS_READ"
  | "MEMBERS_WRITE"
  | "MEMBERS_HARD_DELETE"
  | "ID_DOCS"
  | "AI_APPROVAL"
  | "DUPLICATES"
  | "AUTO_CLOSE"
  | "ASSISTED"
  | "WATI"
  | "CALLBACKS"
  | "PAYMENTS_READ"
  | "PAYMENTS_WRITE"
  | "VISITED_PLANS"
  | "MESSAGES"
  | "REPORTS"
  | "CALLS"
  | "STORIES"
  | "SETTINGS"
  | "ACCESS_LOGS"
  | "STAFF_MANAGE";

const ROLE_ALLOW: Record<StaffRole, AdminArea[]> = {
  SUPER_ADMIN: [
    "DASHBOARD",
    "MEMBERS_READ",
    "MEMBERS_WRITE",
    "MEMBERS_HARD_DELETE",
    "ID_DOCS",
    "AI_APPROVAL",
    "DUPLICATES",
    "AUTO_CLOSE",
    "ASSISTED",
    "WATI",
    "CALLBACKS",
    "PAYMENTS_READ",
    "PAYMENTS_WRITE",
    "VISITED_PLANS",
    "MESSAGES",
    "REPORTS",
    "CALLS",
    "STORIES",
    "SETTINGS",
    "ACCESS_LOGS",
    "STAFF_MANAGE",
  ],
  ADMIN: [
    "DASHBOARD",
    "MEMBERS_READ",
    "MEMBERS_WRITE",
    "ID_DOCS",
    "AI_APPROVAL",
    "DUPLICATES",
    "AUTO_CLOSE",
    "ASSISTED",
    "WATI",
    "CALLBACKS",
    "PAYMENTS_READ",
    "PAYMENTS_WRITE",
    "VISITED_PLANS",
    "MESSAGES",
    "REPORTS",
    "CALLS",
    "STORIES",
    "SETTINGS",
    "ACCESS_LOGS",
  ],
  SUPPORT: [
    "DASHBOARD",
    "MEMBERS_READ",
    "MEMBERS_WRITE",
    "AI_APPROVAL",
    "DUPLICATES",
    "ASSISTED",
    "WATI",
    "CALLBACKS",
    "MESSAGES",
    "REPORTS",
    "CALLS",
    "STORIES",
  ],
  SALES: [
    "DASHBOARD",
    "MEMBERS_READ",
    "ASSISTED",
    "WATI",
    "CALLBACKS",
    "PAYMENTS_READ",
    "PAYMENTS_WRITE",
    "VISITED_PLANS",
    "CALLS",
  ],
  VIEWER: [
    "DASHBOARD",
    "MEMBERS_READ",
    "AI_APPROVAL",
    "DUPLICATES",
    "AUTO_CLOSE",
    "ASSISTED",
    "WATI",
    "CALLBACKS",
    "PAYMENTS_READ",
    "VISITED_PLANS",
    "MESSAGES",
    "REPORTS",
    "CALLS",
    "STORIES",
    "SETTINGS",
    "ACCESS_LOGS",
  ],
};

export function staffCan(staff: DbStaffUser, area: AdminArea): boolean {
  return ROLE_ALLOW[staff.role]?.includes(area) ?? false;
}

// --- Idle-Timeout Signed Staff Session Cookie ---
interface StaffTokenPayload {
  sid: string;
  role: StaffRole;
  isDemo: boolean;
  iat: number;
  lastActive: number;
  exp: number;
}

// In-memory revoked & idle activity ledger (supplemented by cookie HMAC signature)
const staffIdleTracker = new Map<string, number>();

export function signStaffSession(staff: DbStaffUser): string {
  const now = Date.now();
  const payload: StaffTokenPayload = {
    sid: staff.id,
    role: staff.role,
    isDemo: staff.isDemo,
    iat: now,
    lastActive: now,
    exp: now + STAFF_MAX_SESSION_MS,
  };
  staffIdleTracker.set(staff.id, now);
  const body = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto.createHmac("sha256", getSessionSecret()).update(body).digest("base64url");
  return `${body}.${sig}`;
}

export function verifyStaffSessionToken(token: string | undefined): StaffTokenPayload | null {
  if (!token || !token.includes(".")) return null;
  const [body, sig] = token.split(".", 2);
  if (!body || !sig) return null;
  const expected = crypto.createHmac("sha256", getSessionSecret()).update(body).digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as StaffTokenPayload;
    if (!parsed.sid || !parsed.exp || parsed.exp < Date.now()) return null;
    const trackedLast = staffIdleTracker.get(parsed.sid) ?? parsed.lastActive;
    if (Date.now() - trackedLast > STAFF_IDLE_TIMEOUT_MS) {
      staffIdleTracker.delete(parsed.sid);
      return null;
    }
    staffIdleTracker.set(parsed.sid, Date.now());
    return parsed;
  } catch {
    return null;
  }
}

export function touchStaffCookie(req: Request, res: Response, staff: DbStaffUser): void {
  const token = signStaffSession(staff);
  const proto = req.get("x-forwarded-proto") || req.protocol;
  const secure = proto === "https";
  res.cookie(STAFF_COOKIE, token, {
    httpOnly: true,
    secure,
    sameSite: secure ? "none" : "lax",
    partitioned: secure,
    maxAge: STAFF_IDLE_TIMEOUT_MS,
    path: "/",
  });
}

export function clearStaffCookie(req: Request, res: Response): void {
  const proto = req.get("x-forwarded-proto") || req.protocol;
  const secure = proto === "https";
  res.clearCookie(STAFF_COOKIE, {
    httpOnly: true,
    secure,
    sameSite: secure ? "none" : "lax",
    partitioned: secure,
    path: "/",
  });
}

// --- RFC 6238 TOTP 2FA Helpers (pure node:crypto) ---
const BASE32_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

export function generateTotpSecret(): string {
  const bytes = crypto.randomBytes(20);
  let bits = "";
  for (const byte of bytes) bits += byte.toString(2).padStart(8, "0");
  let secret = "";
  for (let i = 0; i + 5 <= bits.length; i += 5) {
    secret += BASE32_ALPHABET[parseInt(bits.slice(i, i + 5), 2)];
  }
  return secret;
}

function decodeBase32(secret: string): Buffer {
  const clean = secret.toUpperCase().replace(/[^A-Z2-7]/g, "");
  let bits = "";
  for (const ch of clean) {
    const idx = BASE32_ALPHABET.indexOf(ch);
    if (idx >= 0) bits += idx.toString(2).padStart(5, "0");
  }
  const bytes: number[] = [];
  for (let i = 0; i + 8 <= bits.length; i += 8) {
    bytes.push(parseInt(bits.slice(i, i + 8), 2));
  }
  return Buffer.from(bytes);
}

export function verifyTotpCode(secret: string, token: string): boolean {
  const cleanToken = token.trim().replace(/\s+/g, "");
  if (!/^\d{6}$/.test(cleanToken)) return false;
  const key = decodeBase32(secret);
  const currentStep = Math.floor(Date.now() / 1000 / 30);
  for (const offset of [-1, 0, 1]) {
    const counter = currentStep + offset;
    const buf = Buffer.alloc(8);
    buf.writeUInt32BE(Math.floor(counter / 0x100000000), 0);
    buf.writeUInt32BE(counter >>> 0, 4);
    const hmac = crypto.createHmac("sha1", key).update(buf).digest();
    const pos = hmac[hmac.length - 1] & 0x0f;
    const code =
      (((hmac[pos] & 0x7f) << 24) |
        ((hmac[pos + 1] & 0xff) << 16) |
        ((hmac[pos + 2] & 0xff) << 8) |
        (hmac[pos + 3] & 0xff)) %
      1_000_000;
    if (String(code).padStart(6, "0") === cleanToken) return true;
  }
  return false;
}

// --- Signed Short-Lived ID Document Tokens (120s expiry) ---
export function signIdDocUrlToken(docId: string, staffId: string): string {
  const exp = Date.now() + 120_000;
  const payload = Buffer.from(JSON.stringify({ docId, staffId, exp }), "utf8").toString("base64url");
  const sig = crypto.createHmac("sha256", getIdSigningSecret()).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

export function verifyIdDocUrlToken(token: string): { docId: string; staffId: string } | null {
  if (!token || !token.includes(".")) return null;
  const [payload, sig] = token.split(".", 2);
  const expected = crypto.createHmac("sha256", getIdSigningSecret()).update(payload).digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (typeof parsed.docId === "string" && typeof parsed.staffId === "string" && parsed.exp > Date.now()) {
      return { docId: parsed.docId, staffId: parsed.staffId };
    }
  } catch {
    return null;
  }
  return null;
}

// --- PII Masking Helpers ---
export function maskEmail(email: string, completelyHidden = false): string {
  if (!email) return "";
  if (completelyHidden) return "••••@••••.•••";
  const [user, domain] = email.split("@");
  if (!user || !domain) return "••••@••••";
  const head = user.slice(0, Math.min(2, user.length));
  return `${head}***@${domain}`;
}

export function maskPhone(phone: string, completelyHidden = false): string {
  if (!phone) return "";
  if (completelyHidden) return "••••••••••";
  const clean = phone.trim();
  if (clean.length <= 4) return "••••";
  return `${clean.slice(0, 3)}•••••${clean.slice(-3)}`;
}

export function maskProfilePiiForStaff(
  profile: DbProfile,
  staff: DbStaffUser,
  revealIds: Set<string> = new Set(),
): DbProfile & { emailMasked: boolean; phoneMasked: boolean } {
  const isViewerOrDemo = staff.role === "VIEWER" || staff.isDemo;
  if (isViewerOrDemo) {
    return {
      ...profile,
      contactEmail: maskEmail(profile.contactEmail, true),
      contactPhone: maskPhone(profile.contactPhone, true),
      emailMasked: true,
      phoneMasked: true,
    };
  }
  if (revealIds.has(profile.id)) {
    return { ...profile, emailMasked: false, phoneMasked: false };
  }
  return {
    ...profile,
    contactEmail: maskEmail(profile.contactEmail, false),
    contactPhone: maskPhone(profile.contactPhone, false),
    emailMasked: true,
    phoneMasked: true,
  };
}

// --- Access Logging Helper ---
export function appendAccessLog(
  store: StoreSnapshot,
  params: {
    staff: Pick<DbStaffUser, "id" | "employeeName" | "role"> | null;
    action: string;
    resource: string;
    targetId?: string;
    req?: Request;
    details?: string;
  },
): void {
  const entry: DbAccessLog = {
    id: `acl_${crypto.randomUUID().replace(/-/g, "").slice(0, 14)}`,
    staffId: params.staff?.id || null,
    staffName: params.staff?.employeeName || "System",
    role: params.staff?.role || "ANONYMOUS",
    action: params.action,
    resource: params.resource,
    targetId: params.targetId || "",
    ip: (params.req?.ip || params.req?.get("x-forwarded-for") || "0.0.0.0").toString().slice(0, 64),
    userAgent: (params.req?.get("user-agent") || "").slice(0, 220),
    details: (params.details || "").slice(0, 400),
    createdAt: Date.now(),
  };
  store.accessLogs.unshift(entry);
  if (store.accessLogs.length > 5000) {
    store.accessLogs = store.accessLogs.slice(0, 5000);
  }
}

export async function recordAccessLogDirect(params: {
  staff: Pick<DbStaffUser, "id" | "employeeName" | "role"> | null;
  action: string;
  resource: string;
  targetId?: string;
  req?: Request;
  details?: string;
}): Promise<void> {
  await db.mutate((store) => appendAccessLog(store, params));
}

// --- Express Middleware for Admin API Routes ---
export interface AuthenticatedStaffRequest extends Request {
  staff?: DbStaffUser;
}

export async function getRequestStaff(req: Request): Promise<DbStaffUser | null> {
  const bearerHeader = req.get("authorization");
  const bearer = bearerHeader?.startsWith("Bearer ") ? bearerHeader.slice(7).trim() : undefined;
  const cookieToken = typeof req.cookies?.[STAFF_COOKIE] === "string" ? req.cookies[STAFF_COOKIE] : undefined;
  const parsed = verifyStaffSessionToken(bearer || cookieToken);
  if (!parsed) return null;

  const store = await db.readStore();
  const staff = store.staffUsers.find((s) => s.id === parsed.sid && s.active);
  if (!staff) return null;
  if (staff.isDemo && !isDemoModeEnabled()) return null;
  return staff;
}

export function requireStaff(area: AdminArea, options: { allowDemoRead?: boolean } = { allowDemoRead: true }) {
  return async (req: AuthenticatedStaffRequest, res: Response, next: NextFunction): Promise<void> => {
    const staff = await getRequestStaff(req);
    if (!staff) {
      res.status(401).json({ error: "Staff authentication required." });
      return;
    }

    const isMutation = req.method !== "GET" && req.method !== "HEAD" && req.method !== "OPTIONS";
    if (isMutation && (staff.isDemo || staff.role === "VIEWER")) {
      res.status(403).json({ error: "Demo / Viewer account is strictly read-only. No modifications permitted." });
      return;
    }

    if (!options.allowDemoRead && staff.isDemo) {
      res.status(403).json({ error: "Restricted from Demo preview account." });
      return;
    }

    if (!staffCan(staff, area)) {
      res.status(403).json({ error: `Role ${staff.role} is not authorized for ${area}.` });
      return;
    }

    // Sliding 30-min cookie refresh on active authenticated hits
    touchStaffCookie(req, res, staff);
    req.staff = staff;
    next();
  };
}

export function hasNonDemoSuperAdmin(store: StoreSnapshot): boolean {
  return store.staffUsers.some((s) => s.role === "SUPER_ADMIN" && !s.isDemo && s.active);
}

export function serializeStaffSafe(staff: DbStaffUser) {
  return {
    id: staff.id,
    staffId: staff.staffId,
    email: staff.email,
    employeeName: staff.employeeName,
    role: staff.role,
    active: staff.active,
    isDemo: staff.isDemo,
    twoFactorEnabled: staff.twoFactorEnabled,
    lastLoginAt: staff.lastLoginAt,
  };
}

export { hashPassword };
