import "dotenv/config";
import cookieParser from "cookie-parser";
import crypto from "node:crypto";
import express, { type NextFunction, type Request, type Response } from "express";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { runMatchmakerAi, type AiDirectoryProfile, type AssistantTurnHistory } from "./server/ai.ts";
import { getAdminPath, isDemoModeEnabled, requireStaff } from "./server/adminAuth.ts";
import { adminRouter } from "./server/adminRoutes.ts";
import { createRazorpayOrder, verifyRazorpayWebhookSignature } from "./server/razorpayAndWati.ts";
import {
  calculateProfileCompletionPercent,
  checkLockout,
  createOtpChallenge,
  db,
  formatRelativeTime,
  generateSecurePassword,
  hashPassword,
  isAdminEmail,
  recordFailedAuth,
  resetAuthLockout,
  signSessionToken,
  verifyOtpChallenge,
  verifyPasswordHash,
  verifySessionToken,
  type DbProfile,
  type DbUser,
} from "./server/db.ts";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
app.set("trust proxy", 1);

// Preserve rawBody for Razorpay webhook HMAC verification
app.use(
  express.json({
    limit: "8mb",
    verify: (req, _res, buf) => {
      (req as Request & { rawBody?: Buffer }).rawBody = buf;
    },
  }),
);
app.use(cookieParser());

// Baseline security headers (avoid X-Frame-Options to preserve iframe preview support)
app.use((_req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  next();
});

const SESSION_COOKIE = "qabiltoo_session";
const OAUTH_STATE_COOKIE = "qabiltoo_oauth_state";

// SSE clients for live realtime updates (chat, proposals, photo requests) without a sticky WebSocket dependency
const sseClients = new Map<string, Set<Response>>();

function broadcastUserEvent(userIds: string[], eventType: string, payload: unknown): void {
  const data = JSON.stringify({ type: eventType, payload, ts: Date.now() });
  for (const uid of userIds) {
    const clients = sseClients.get(uid);
    if (!clients) continue;
    for (const res of clients) {
      res.write(`event: ${eventType}\ndata: ${data}\n\n`);
    }
  }
  // Optional free-tier Ably REST publish for multi-instance serverless deployments
  const ablyKey = process.env.ABLY_API_KEY?.trim();
  if (ablyKey && ablyKey.includes(":")) {
    for (const uid of userIds) {
      fetch(`https://rest.ably.io/channels/qabiltoo-user-${encodeURIComponent(uid)}/messages`, {
        method: "POST",
        headers: {
          Authorization: `Basic ${Buffer.from(ablyKey).toString("base64")}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name: eventType, data }),
      }).catch(() => {});
    }
  }
}

function isHttpsRequest(req: Request): boolean {
  const proto = req.get("x-forwarded-proto") || req.protocol;
  return proto === "https";
}

function setAuthCookie(req: Request, res: Response, token: string): void {
  const secure = isHttpsRequest(req);
  res.cookie(SESSION_COOKIE, token, {
    httpOnly: true,
    secure,
    sameSite: secure ? "none" : "lax",
    partitioned: secure,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: "/",
  });
}

function clearAuthCookie(req: Request, res: Response): void {
  const secure = isHttpsRequest(req);
  res.clearCookie(SESSION_COOKIE, {
    httpOnly: true,
    secure,
    sameSite: secure ? "none" : "lax",
    partitioned: secure,
    path: "/",
  });
}

function verifySameOriginForCookieMutation(req: Request, res: Response, next: NextFunction): void {
  if (req.method === "GET" || req.method === "HEAD" || req.method === "OPTIONS") {
    next();
    return;
  }
  const authHeader = req.get("authorization");
  if (authHeader?.startsWith("Bearer ")) {
    next();
    return;
  }
  const origin = req.get("origin");
  const expectedHost = req.get("x-forwarded-host") || req.get("host");
  if (origin && expectedHost) {
    try {
      const parsed = new URL(origin);
      if (parsed.host !== expectedHost) {
        res.status(403).json({ error: "Cross-origin mutation blocked." });
        return;
      }
    } catch {
      res.status(403).json({ error: "Invalid Origin header." });
      return;
    }
  }
  next();
}

app.use("/api", verifySameOriginForCookieMutation);

async function getRequestUser(req: Request): Promise<DbUser | null> {
  const authHeader = req.get("authorization");
  const bearer = authHeader?.startsWith("Bearer ") ? authHeader.slice(7).trim() : undefined;
  const cookieToken = typeof req.cookies?.[SESSION_COOKIE] === "string" ? req.cookies[SESSION_COOKIE] : undefined;
  const verified = verifySessionToken(bearer || cookieToken);
  if (!verified) return null;
  const store = await db.readStore();
  return store.users.find((u) => u.id === verified.uid) || null;
}

async function requireAuth(req: Request, res: Response): Promise<DbUser | null> {
  const user = await getRequestUser(req);
  if (!user) {
    res.status(401).json({ error: "Please sign in to continue." });
    return null;
  }
  return user;
}

function validatePasswordPolicy(password: string): string | null {
  if (password.length < 8) return "Password must be at least 8 characters.";
  if (password.length > 128) return "Password must be at most 128 characters.";
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return "Password must include at least one letter and one number.";
  }
  return null;
}

function normalizePhone(raw: string): string {
  const cleaned = raw.trim().replace(/[^\d+]/g, "");
  return cleaned.startsWith("+") ? cleaned : `+91${cleaned.replace(/^0+/, "")}`;
}

function validateEmailOrPhone(raw: string): { type: "email" | "phone"; normalized: string } | { error: string } {
  const trimmed = raw.trim();
  if (!trimmed) return { error: "Enter your email address or mobile number." };
  if (trimmed.includes("@")) {
    const ok = /^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(trimmed) && trimmed.length <= 160;
    return ok ? { type: "email", normalized: trimmed.toLowerCase() } : { error: "Enter a valid email address." };
  }
  const phone = normalizePhone(trimmed);
  const digits = phone.replace(/\D/g, "");
  if (phone.startsWith("+91")) {
    const local = phone.slice(3);
    if (!/^[6-9]\d{9}$/.test(local)) {
      return { error: "Enter a valid 10-digit Indian mobile number (+91)." };
    }
    return { type: "phone", normalized: phone };
  }
  if (digits.length < 7 || digits.length > 15) {
    return { error: "Enter a valid mobile number (7–15 digits)." };
  }
  return { type: "phone", normalized: phone };
}

function sanitizeProfileForViewer(profile: DbProfile, viewerId: string | null, isAdmin: boolean): DbProfile {
  if (isAdmin || (viewerId && profile.ownerId === viewerId)) return profile;
  return {
    ...profile,
    contactEmail: "",
    contactPhone: "",
  };
}

function computeMatchId(uidA: string, uidB: string): string {
  return [uidA, uidB].sort().join("__");
}

function buildPublicOrigin(req: Request): string {
  if (process.env.APP_URL?.trim() && process.env.APP_URL !== "MY_APP_URL") {
    return process.env.APP_URL.trim().replace(/\/+$/, "");
  }
  const proto = req.get("x-forwarded-proto") || req.protocol || "https";
  const host = req.get("x-forwarded-host") || req.get("host") || "localhost:3000";
  return `${proto}://${host}`;
}

// --- SEO Routes ---
app.get("/robots.txt", (req, res) => {
  const origin = buildPublicOrigin(req);
  res.type("text/plain").send(
    [
      "User-agent: *",
      "Allow: /",
      "Allow: /approach",
      "Allow: /trust",
      "Allow: /stories",
      "Allow: /pricing",
      "Allow: /about",
      "Allow: /faq",
      "Allow: /contact",
      "Disallow: /app",
      "Disallow: /discover",
      "Disallow: /matches",
      "Disallow: /chat",
      "Disallow: /profile",
      "Disallow: /profiles/",
      "Disallow: /onboarding",
      "Disallow: /ai-matchmaker",
      "Disallow: /admin",
      "Disallow: /api/",
      `Sitemap: ${origin}/sitemap.xml`,
    ].join("\n"),
  );
});

app.get("/sitemap.xml", (req, res) => {
  const origin = buildPublicOrigin(req);
  const publicRoutes = [
    { path: "/", priority: "1.0" },
    { path: "/approach", priority: "0.8" },
    { path: "/trust", priority: "0.8" },
    { path: "/stories", priority: "0.8" },
    { path: "/pricing", priority: "0.8" },
    { path: "/about", priority: "0.7" },
    { path: "/faq", priority: "0.7" },
    { path: "/contact", priority: "0.7" },
    { path: "/signin", priority: "0.5" },
    { path: "/signup", priority: "0.6" },
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${publicRoutes
  .map(
    (r) => `  <url>
    <loc>${origin}${r.path}</loc>
    <changefreq>weekly</changefreq>
    <priority>${r.priority}</priority>
  </url>`,
  )
  .join("\n")}
</urlset>`;
  res.type("application/xml").send(xml);
});

// --- Public Config & Landing Data (zero private fields) ---
app.get("/api/public/config", async (_req, res) => {
  const store = await db.readStore();
  res.json({
    adminPath: getAdminPath(),
    demoMode: isDemoModeEnabled(),
    frontendPages: store.adminSettings.frontendPages,
    paymentPricing: store.adminSettings.payments,
  });
});

app.get("/api/public/landing", async (_req, res) => {
  const store = await db.readStore();
  const sampleProfiles = store.profiles
    .filter((p) => p.active && p.role !== "admin" && p.featured)
    .slice(0, 8)
    .map((p) => sanitizeProfileForViewer(p, null, false));
  const stories = store.stories.filter((s) => s.approved || s.status === "APPROVED");
  res.json({ sampleProfiles, stories });
});

// --- Realtime SSE Stream ---
app.get("/api/events", async (req, res) => {
  const user = await getRequestUser(req);
  if (!user) {
    res.status(401).end();
    return;
  }
  res.writeHead(200, {
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache",
    Connection: "keep-alive",
  });
  res.write(`event: connected\ndata: ${JSON.stringify({ uid: user.id })}\n\n`);
  let set = sseClients.get(user.id);
  if (!set) {
    set = new Set();
    sseClients.set(user.id, set);
  }
  set.add(res);
  const heartbeat = setInterval(() => {
    res.write(": keepalive\n\n");
  }, 25_000);
  req.on("close", () => {
    clearInterval(heartbeat);
    set?.delete(res);
    if (set && set.size === 0) sseClients.delete(user.id);
  });
});

// --- Auth Routes ---
app.get("/api/auth/session", async (req, res) => {
  const user = await getRequestUser(req);
  if (!user) {
    res.json({ user: null });
    return;
  }
  res.json({
    user: {
      id: user.id,
      email: user.email,
      phone: user.phone,
      emailVerified: user.emailVerified,
      hasPasswordHash: Boolean(user.passwordHash),
      isAdmin: user.isAdmin,
      googleLinked: user.googleLinked,
    },
  });
});

app.get("/api/auth/generate-password", (_req, res) => {
  res.json({ password: generateSecurePassword(16) });
});

app.post("/api/auth/signup-password", async (req, res) => {
  const rawIdentifier = String(req.body?.identifier || "");
  const password = String(req.body?.password || "");
  const confirmPassword = String(req.body?.confirmPassword || "");

  const parsed = validateEmailOrPhone(rawIdentifier);
  if ("error" in parsed) {
    res.status(400).json({ error: parsed.error });
    return;
  }
  const pwErr = validatePasswordPolicy(password);
  if (pwErr) {
    res.status(400).json({ error: pwErr });
    return;
  }
  if (password !== confirmPassword) {
    res.status(400).json({ error: "Passwords do not match" });
    return;
  }

  const result = await db.mutate((store) => {
    const existing = store.users.find(
      (u) =>
        (parsed.type === "email" && u.email.toLowerCase() === parsed.normalized) ||
        (parsed.type === "phone" && u.phone === parsed.normalized),
    );
    if (existing) {
      return { error: "An account already exists with this email or mobile number. Please sign in instead." };
    }
    const uid = `usr_${crypto.randomUUID().replace(/-/g, "").slice(0, 16)}`;
    const newUser: DbUser = {
      id: uid,
      email: parsed.type === "email" ? parsed.normalized : "",
      phone: parsed.type === "phone" ? parsed.normalized : "",
      emailVerified: parsed.type === "phone",
      passwordHash: hashPassword(password),
      googleLinked: false,
      isAdmin: parsed.type === "email" ? isAdminEmail(parsed.normalized) : false,
      createdAt: Date.now(),
    };
    store.users.push(newUser);
    return { user: newUser };
  });

  if ("error" in result) {
    res.status(409).json({ error: result.error });
    return;
  }

  const token = signSessionToken({ uid: result.user.id, exp: Date.now() + 7 * 24 * 60 * 60 * 1000 });
  setAuthCookie(req, res, token);
  res.json({
    sessionToken: token,
    user: {
      id: result.user.id,
      email: result.user.email,
      phone: result.user.phone,
      emailVerified: result.user.emailVerified,
      hasPasswordHash: true,
      isAdmin: result.user.isAdmin,
      googleLinked: result.user.googleLinked,
    },
  });
});

app.post("/api/auth/signin-password", async (req, res) => {
  const rawIdentifier = String(req.body?.identifier || "");
  const password = String(req.body?.password || "");
  const parsed = validateEmailOrPhone(rawIdentifier);
  if ("error" in parsed) {
    res.status(400).json({ error: parsed.error });
    return;
  }
  if (!password) {
    res.status(400).json({ error: "Please enter your password." });
    return;
  }

  const outcome = await db.mutate((store) => {
    const lock = checkLockout(store, parsed.normalized);
    if (!lock.allowed) {
      const matchedUser = store.users.find(
        (u) =>
          (parsed.type === "email" && u.email.toLowerCase() === parsed.normalized) ||
          (parsed.type === "phone" && u.phone === parsed.normalized),
      );
      if (matchedUser) {
        const recent = store.callBackRequests.some(
          (cb) => cb.memberId === matchedUser.id && cb.type === "suspicious" && Date.now() - cb.createdAt < 600_000,
        );
        if (!recent) {
          const now = Date.now();
          store.callBackRequests.unshift({
            id: `cb_${crypto.randomUUID().replace(/-/g, "").slice(0, 10)}`,
            memberId: matchedUser.id,
            type: "suspicious",
            status: "OPEN",
            assignedStaffId: null,
            eName: "",
            notes: `Triggered by 5 failed login attempts (${parsed.normalized})`,
            seen: false,
            createdAt: now,
            updatedAt: now,
          });
        }
      }
      return { status: 429, error: lock.error };
    }

    const user = store.users.find(
      (u) =>
        (parsed.type === "email" && u.email.toLowerCase() === parsed.normalized) ||
        (parsed.type === "phone" && u.phone === parsed.normalized),
    );
    if (!user || !verifyPasswordHash(password, user.passwordHash)) {
      const msg = recordFailedAuth(store, parsed.normalized);
      return { status: 401, error: msg };
    }
    resetAuthLockout(store, parsed.normalized);
    return { status: 200, user };
  });

  if (!outcome.user) {
    res.status(outcome.status).json({ error: outcome.error });
    return;
  }

  const token = signSessionToken({ uid: outcome.user.id, exp: Date.now() + 7 * 24 * 60 * 60 * 1000 });
  setAuthCookie(req, res, token);
  res.json({
    sessionToken: token,
    user: {
      id: outcome.user.id,
      email: outcome.user.email,
      phone: outcome.user.phone,
      emailVerified: outcome.user.emailVerified,
      hasPasswordHash: Boolean(outcome.user.passwordHash),
      isAdmin: outcome.user.isAdmin,
      googleLinked: outcome.user.googleLinked,
    },
  });
});

app.post("/api/auth/forgot-password", async (req, res) => {
  const email = String(req.body?.email || "").trim().toLowerCase();
  if (!email || !email.includes("@")) {
    res.status(400).json({ error: "Enter a valid email address for password reset." });
    return;
  }
  res.json({
    message:
      "If an account exists for this email, password reset instructions have been sent (or sign in via Mobile OTP / Google to set a new password).",
  });
});

app.post("/api/auth/otp/send", async (req, res) => {
  const countryCode = String(req.body?.countryCode || "+91");
  const localNumber = String(req.body?.localNumber || "");
  const combined = `${countryCode}${localNumber.replace(/\D/g, "").replace(/^0+/, "")}`;
  const parsed = validateEmailOrPhone(combined);
  if ("error" in parsed || parsed.type !== "phone") {
    res.status(400).json({ error: "error" in parsed ? parsed.error : "Invalid mobile number." });
    return;
  }

  const outcome = await db.mutate((store) => createOtpChallenge(store, parsed.normalized));
  if (!outcome.ok || !outcome.code) {
    res.status(429).json({ error: outcome.error || "Could not send OTP." });
    return;
  }

  // Optional Twilio SMS delivery when env vars are set
  const sid = process.env.TWILIO_ACCOUNT_SID?.trim();
  const authToken = process.env.TWILIO_AUTH_TOKEN?.trim();
  const fromPhone = process.env.TWILIO_PHONE_NUMBER?.trim();
  let smsDispatched = false;

  if (sid && authToken && fromPhone) {
    const body = new URLSearchParams({
      To: parsed.normalized,
      From: fromPhone,
      Body: `Your Qabiltoo verification OTP is ${outcome.code}. Valid for 5 minutes. Do not share with anyone.`,
    });
    const twRes = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(sid)}/Messages.json`, {
      method: "POST",
      headers: {
        Authorization: `Basic ${Buffer.from(`${sid}:${authToken}`).toString("base64")}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body,
    });
    if (!twRes.ok) {
      res.status(502).json({ error: "SMS provider failed to send OTP. Please try again." });
      return;
    }
    smsDispatched = true;
  }

  const isProd = process.env.NODE_ENV === "production";
  res.json({
    e164: parsed.normalized,
    smsDispatched,
    // In local preview without Twilio credentials, surface a preview code banner; never in production with real SMS
    devPreviewCode: !smsDispatched && !isProd ? outcome.code : undefined,
    message: smsDispatched
      ? `6-digit OTP sent to ${parsed.normalized}.`
      : isProd
        ? "SMS gateway is not configured in environment variables."
        : `Preview OTP for ${parsed.normalized}: ${outcome.code}`,
  });
});

app.post("/api/auth/otp/verify", async (req, res) => {
  const e164 = normalizePhone(String(req.body?.e164 || ""));
  const code = String(req.body?.code || "").trim();
  if (!/^\d{6}$/.test(code)) {
    res.status(400).json({ error: "Enter the 6-digit numeric OTP sent via SMS." });
    return;
  }
  const currentUser = await getRequestUser(req);

  const outcome = await db.mutate((store) => {
    const check = verifyOtpChallenge(store, e164, code);
    if (!check.ok) return { error: check.error };

    if (currentUser) {
      const target = store.users.find((u) => u.id === currentUser.id);
      if (target) {
        target.phone = e164;
        return { user: target };
      }
    }

    let user = store.users.find((u) => u.phone === e164);
    if (!user) {
      user = {
        id: `usr_${crypto.randomUUID().replace(/-/g, "").slice(0, 16)}`,
        email: "",
        phone: e164,
        emailVerified: true,
        passwordHash: null,
        googleLinked: false,
        isAdmin: false,
        createdAt: Date.now(),
      };
      store.users.push(user);
    }
    return { user };
  });

  if ("error" in outcome || !outcome.user) {
    res.status(400).json({ error: outcome.error || "Invalid OTP." });
    return;
  }

  const token = signSessionToken({ uid: outcome.user.id, exp: Date.now() + 7 * 24 * 60 * 60 * 1000 });
  setAuthCookie(req, res, token);
  res.json({
    sessionToken: token,
    user: {
      id: outcome.user.id,
      email: outcome.user.email,
      phone: outcome.user.phone,
      emailVerified: outcome.user.emailVerified,
      hasPasswordHash: Boolean(outcome.user.passwordHash),
      isAdmin: outcome.user.isAdmin,
      googleLinked: outcome.user.googleLinked,
    },
  });
});

app.get("/api/auth/google/url", (req, res) => {
  const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
  if (!clientId) {
    res.status(501).json({
      error:
        "Google OAuth requires GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in environment variables. Use Email/Mobile + Password or Mobile OTP meanwhile.",
    });
    return;
  }
  const state = crypto.randomBytes(16).toString("hex");
  const secure = isHttpsRequest(req);
  res.cookie(OAUTH_STATE_COOKIE, state, {
    httpOnly: true,
    secure,
    sameSite: secure ? "none" : "lax",
    partitioned: secure,
    maxAge: 10 * 60 * 1000,
    path: "/",
  });
  const redirectUri = `${buildPublicOrigin(req)}/api/auth/google/callback`;
  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.searchParams.set("client_id", clientId);
  url.searchParams.set("redirect_uri", redirectUri);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("scope", "openid email profile");
  url.searchParams.set("state", state);
  url.searchParams.set("prompt", "select_account");
  res.json({ url: url.toString() });
});

app.get("/api/auth/google/callback", async (req, res) => {
  const code = String(req.query.code || "");
  const state = String(req.query.state || "");
  const cookieState = String(req.cookies?.[OAUTH_STATE_COOKIE] || "");
  const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();

  if (!code || !state || !cookieState || state !== cookieState || !clientId || !clientSecret) {
    res.status(400).send("Invalid Google OAuth callback state.");
    return;
  }

  try {
    const redirectUri = `${buildPublicOrigin(req)}/api/auth/google/callback`;
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
    });
    const tokenJson = (await tokenRes.json()) as { access_token?: string };
    if (!tokenRes.ok || !tokenJson.access_token) {
      res.status(400).send("Failed to exchange Google OAuth code.");
      return;
    }
    const userRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
      headers: { Authorization: `Bearer ${tokenJson.access_token}` },
    });
    const profileJson = (await userRes.json()) as { email?: string; email_verified?: boolean };
    const email = (profileJson.email || "").trim().toLowerCase();
    if (!email) {
      res.status(400).send("Google account did not return an email address.");
      return;
    }

    const user = await db.mutate((store) => {
      let existing = store.users.find((u) => u.email.toLowerCase() === email);
      if (!existing) {
        existing = {
          id: `usr_${crypto.randomUUID().replace(/-/g, "").slice(0, 16)}`,
          email,
          phone: "",
          emailVerified: Boolean(profileJson.email_verified),
          passwordHash: null,
          googleLinked: true,
          isAdmin: isAdminEmail(email),
          createdAt: Date.now(),
        };
        store.users.push(existing);
      } else {
        existing.googleLinked = true;
        existing.emailVerified = existing.emailVerified || Boolean(profileJson.email_verified);
      }
      return existing;
    });

    const token = signSessionToken({ uid: user.id, exp: Date.now() + 7 * 24 * 60 * 60 * 1000 });
    setAuthCookie(req, res, token);
    res.redirect("/app");
  } catch {
    res.status(500).send("Google sign-in failed.");
  }
});

app.post("/api/auth/firebase-session", async (req, res) => {
  const idToken = String(req.body?.idToken || "").trim();
  if (!idToken || idToken.length > 8192) {
    res.status(400).json({ error: "Missing Firebase ID token." });
    return;
  }

  let firebaseApiKey = process.env.FIREBASE_WEB_API_KEY?.trim() || "";
  if (!firebaseApiKey) {
    try {
      const cfgPath = path.join(__dirname, "firebase-applet-config.json");
      if (fs.existsSync(cfgPath)) {
        const parsed = JSON.parse(fs.readFileSync(cfgPath, "utf8")) as { apiKey?: string };
        firebaseApiKey = String(parsed.apiKey || "").trim();
      }
    } catch {
      firebaseApiKey = "";
    }
  }

  if (!firebaseApiKey) {
    res.status(503).json({ error: "Firebase client configuration is unavailable." });
    return;
  }

  try {
    const lookupRes = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(firebaseApiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken }),
      },
    );
    const lookupJson = (await lookupRes.json()) as {
      users?: Array<{ localId?: string; email?: string; emailVerified?: boolean; displayName?: string }>;
      error?: { message?: string };
    };
    const fbUser = lookupJson.users?.[0];
    const email = (fbUser?.email || "").trim().toLowerCase();
    if (!lookupRes.ok || !fbUser?.localId || !email) {
      res.status(401).json({ error: "Invalid or expired Firebase Google session." });
      return;
    }

    const user = await db.mutate((store) => {
      let existing = store.users.find((u) => u.email.toLowerCase() === email);
      if (!existing) {
        existing = {
          id: `usr_${crypto.randomUUID().replace(/-/g, "").slice(0, 16)}`,
          email,
          phone: "",
          emailVerified: Boolean(fbUser.emailVerified),
          passwordHash: null,
          googleLinked: true,
          isAdmin: isAdminEmail(email),
          createdAt: Date.now(),
        };
        store.users.push(existing);
      } else {
        existing.googleLinked = true;
        existing.emailVerified = existing.emailVerified || Boolean(fbUser.emailVerified);
      }
      return existing;
    });

    const token = signSessionToken({ uid: user.id, exp: Date.now() + 7 * 24 * 60 * 60 * 1000 });
    setAuthCookie(req, res, token);
    res.json({
      sessionToken: token,
      user: {
        id: user.id,
        email: user.email,
        phone: user.phone,
        emailVerified: user.emailVerified,
        hasPasswordHash: Boolean(user.passwordHash),
        isAdmin: user.isAdmin,
        googleLinked: user.googleLinked,
      },
    });
  } catch {
    res.status(502).json({ error: "Could not verify Firebase authentication." });
  }
});

app.post("/api/auth/set-password", async (req, res) => {
  const user = await requireAuth(req, res);
  if (!user) return;
  const password = String(req.body?.password || "");
  const confirmPassword = String(req.body?.confirmPassword || "");
  const pwErr = validatePasswordPolicy(password);
  if (pwErr) {
    res.status(400).json({ error: pwErr });
    return;
  }
  if (password !== confirmPassword) {
    res.status(400).json({ error: "Passwords do not match" });
    return;
  }
  await db.mutate((store) => {
    const u = store.users.find((item) => item.id === user.id);
    if (u) u.passwordHash = hashPassword(password);
  });
  res.json({ ok: true });
});

app.post("/api/auth/change-password", async (req, res) => {
  const user = await requireAuth(req, res);
  if (!user) return;
  const currentPassword = String(req.body?.currentPassword || "");
  const newPassword = String(req.body?.newPassword || "");
  const confirmPassword = String(req.body?.confirmPassword || "");

  if (user.passwordHash && !verifyPasswordHash(currentPassword, user.passwordHash)) {
    res.status(400).json({ error: "Current password is incorrect." });
    return;
  }
  const pwErr = validatePasswordPolicy(newPassword);
  if (pwErr) {
    res.status(400).json({ error: pwErr });
    return;
  }
  if (newPassword !== confirmPassword) {
    res.status(400).json({ error: "Passwords do not match" });
    return;
  }

  await db.mutate((store) => {
    const u = store.users.find((item) => item.id === user.id);
    if (u) u.passwordHash = hashPassword(newPassword);
  });
  res.json({ ok: true });
});

app.post("/api/auth/signout", (req, res) => {
  clearAuthCookie(req, res);
  res.json({ ok: true });
});

app.delete("/api/auth/delete-account", async (req, res) => {
  const user = await requireAuth(req, res);
  if (!user) return;
  await db.mutate((store) => {
    store.users = store.users.filter((u) => u.id !== user.id);
    store.profiles = store.profiles.filter((p) => p.ownerId !== user.id && p.id !== user.id);
    store.privateContacts = store.privateContacts.filter((c) => c.userId !== user.id);
    store.proposals = store.proposals.filter((p) => !p.participantUids.includes(user.id));
    store.photoRequests = store.photoRequests.filter((r) => !r.participantUids.includes(user.id));
    store.matches = store.matches.filter((m) => !m.participantUids.includes(user.id));
    store.privateIdDocs = store.privateIdDocs.filter((d) => d.ownerUid !== user.id);
  });
  clearAuthCookie(req, res);
  res.json({ ok: true });
});

// --- Authenticated State & Member Endpoints ---
app.get("/api/state", async (req, res) => {
  const user = await requireAuth(req, res);
  if (!user) return;
  const store = await db.readStore();

  const myProfile = store.profiles.find((p) => p.ownerId === user.id || p.id === user.id) || null;
  const myPrivateContact = store.privateContacts.find((c) => c.userId === user.id) || null;
  const blockedIds = store.blocked.filter((b) => b.ownerUid === user.id).map((b) => b.targetUid);
  const shortlistedIds = store.shortlists.filter((s) => s.ownerUid === user.id).map((s) => s.targetUid);
  const unlockedContactIds = store.unlockedContacts
    .filter((u) => u.ownerUid === user.id)
    .map((u) => u.targetUid);

  const visibleProfiles = store.profiles
    .filter((p) => p.active || p.ownerId === user.id || user.isAdmin)
    .map((p) => sanitizeProfileForViewer(p, user.id, user.isAdmin));

  const proposals = store.proposals
    .filter((p) => p.participantUids.includes(user.id))
    .map((p) => ({
      id: p.id,
      profileId: p.fromUid === user.id ? p.toUid : p.fromUid,
      incoming: p.toUid === user.id,
      note: p.note,
      status: p.status,
      sentAt: formatRelativeTime(p.createdAt),
    }));

  const photoRequests = store.photoRequests
    .filter((r) => r.participantUids.includes(user.id))
    .map((r) => ({
      id: r.id,
      requesterUid: r.requesterUid,
      requesterName: r.requesterName,
      requesterGender: r.requesterGender,
      targetUid: r.targetUid,
      targetName: r.targetName,
      status: r.status,
      createdAt: formatRelativeTime(r.createdAt),
    }));

  const myMatches = store.matches.filter((m) => m.participantUids.includes(user.id));
  const mutualMatchIds = myMatches.flatMap((m) => m.participantUids.filter((id) => id !== user.id));
  const messagesByOtherUid: Record<
    string,
    Array<{ id: string; senderName: string; fromMe: boolean; text: string; timestamp: string; waliVisible: boolean }>
  > = {};
  const waliChaperoneByOtherUid: Record<string, boolean> = {};

  for (const match of myMatches) {
    const otherUid = match.participantUids.find((id) => id !== user.id);
    if (!otherUid) continue;
    waliChaperoneByOtherUid[otherUid] = match.waliChaperoneEnabled;
    messagesByOtherUid[otherUid] = store.chatMessages
      .filter((msg) => msg.matchId === match.id)
      .sort((a, b) => a.createdAt - b.createdAt)
      .map((msg) => ({
        id: msg.id,
        senderName: msg.senderName,
        fromMe: msg.senderUid === user.id,
        text: msg.text,
        timestamp: new Date(msg.createdAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }),
        waliVisible: msg.waliVisible,
      }));
  }

  const verificationQueue = store.verifications
    .filter((v) => user.isAdmin || v.userId === user.id)
    .sort((a, b) => b.createdAt - a.createdAt);

  const moderationReports = store.reports
    .filter((r) => user.isAdmin || r.reporterUid === user.id)
    .sort((a, b) => b.createdAt - a.createdAt)
    .map((r) => ({ ...r, createdAt: formatRelativeTime(r.createdAt) }));

  const stories = store.stories.filter((s) => user.isAdmin || s.approved);
  const unlimitedLeads = store.unlimitedLeads
    .filter((l) => user.isAdmin || l.userId === user.id)
    .sort((a, b) => b.updatedAt - a.updatedAt);

  const profileViewers = store.profileViews
    .filter((v) => v.viewedUid === user.id)
    .sort((a, b) => b.createdAt - a.createdAt)
    .map((v) => ({ ...v, viewedAt: formatRelativeTime(v.createdAt) }));

  res.json({
    user: {
      id: user.id,
      email: user.email,
      phone: user.phone,
      emailVerified: user.emailVerified,
      hasPasswordHash: Boolean(user.passwordHash),
      isAdmin: user.isAdmin,
      googleLinked: user.googleLinked,
    },
    myProfile,
    myPrivateContact,
    profiles: visibleProfiles,
    blockedProfileIds: blockedIds,
    shortlistedIds,
    unlockedContactIds,
    proposals,
    photoRequests,
    mutualMatchIds,
    messagesByOtherUid,
    waliChaperoneByOtherUid,
    verificationQueue,
    moderationReports,
    stories,
    unlimitedLeads,
    profileViewers,
    crmRecords: user.isAdmin ? store.crmRecords : [],
  });
});

app.post("/api/profile", async (req, res) => {
  const user = await requireAuth(req, res);
  if (!user) return;
  const body = req.body || {};

  const fullName = String(body.fullName || "").trim();
  const gender = String(body.gender || "").toUpperCase();
  if (fullName.length < 2) {
    res.status(400).json({ error: "Please enter your full name." });
    return;
  }
  if (gender !== "MALE" && gender !== "FEMALE") {
    res.status(400).json({ error: "Please select Bride (Female) or Groom (Male)." });
    return;
  }

  const parts = fullName.split(/\s+/);
  const displayName =
    parts.length > 1 ? `${parts[0]} ${parts[parts.length - 1][0]}.` : fullName;
  const initials = parts
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("");

  const now = Date.now();
  const saved = await db.mutate((store) => {
    const existing = store.profiles.find((p) => p.ownerId === user.id || p.id === user.id);
    const createdBy = String(body.createdBy || existing?.createdBy || "SELF");
    const onBehalfOf = createdBy === "SELF" ? "self" : "family";
    const sect = String(body.sect || existing?.sect || "Sunni");
    const religiousLevel = String(body.religiousLevel || existing?.religiousLevel || "Practicing");

    const nextProfile: DbProfile = {
      id: user.id,
      ownerId: user.id,
      fullName,
      displayName: String(body.displayName || displayName),
      initials: initials || "Q",
      age: Math.min(85, Math.max(18, Number(body.age) || existing?.age || 25)),
      gender,
      height: String(body.height || existing?.height || "5 ft 6 in"),
      maritalStatus: String(body.maritalStatus || existing?.maritalStatus || "Never Married"),
      onBehalfOf,
      createdBy,
      nationality: String(body.nationality || existing?.nationality || "Indian"),
      motherTongue: String(body.motherTongue || existing?.motherTongue || "Urdu"),
      caste: String(body.caste || existing?.caste || ""),
      city: String(body.city || existing?.city || "Mumbai"),
      state: String(body.state || existing?.state || "Maharashtra"),
      country: String(body.country || existing?.country || "India"),
      profession: String(body.profession || existing?.profession || ""),
      education: String(body.education || existing?.education || ""),
      income: String(body.income || existing?.income || ""),
      sect,
      religiousLevel,
      maslak: String(body.maslak || existing?.maslak || ""),
      maslakOther: String(body.maslakOther || existing?.maslakOther || ""),
      sectAndPractice: `${sect} • ${religiousLevel}`,
      prayerHabit: String(body.prayerHabit || existing?.prayerHabit || "5 times daily"),
      quranLevel: String(body.quranLevel || existing?.quranLevel || "Reads regularly"),
      hijabBeard: String(body.hijabBeard || existing?.hijabBeard || "Yes, mostly"),
      nikahTimeline: String(body.nikahTimeline || existing?.nikahTimeline || "Within 6–12 months"),
      openToRelocate: Boolean(body.openToRelocate ?? existing?.openToRelocate ?? true),
      waliRelation: String(body.waliRelation || existing?.waliRelation || "Father"),
      waliName: String(body.waliName || existing?.waliName || "Family Coordinated"),
      waliActive: Boolean(body.waliActive ?? existing?.waliActive ?? true),
      tier: existing?.tier || "BLUE",
      trustScore: existing?.trustScore || 75,
      completionPercent: 0,
      bio: String(body.bio || existing?.bio || ""),
      partnerPreference: String(body.partnerPreference || existing?.partnerPreference || ""),
      familySummary: String(body.familySummary || existing?.familySummary || ""),
      fatherName: String(body.fatherName || existing?.fatherName || ""),
      motherName: String(body.motherName || existing?.motherName || ""),
      brothersCount: Math.max(0, Number(body.brothersCount ?? existing?.brothersCount ?? 0)),
      sistersCount: Math.max(0, Number(body.sistersCount ?? existing?.sistersCount ?? 0)),
      fatherOccupation: String(body.fatherOccupation || existing?.fatherOccupation || ""),
      fatherOccupationOther: String(body.fatherOccupationOther || existing?.fatherOccupationOther || ""),
      photoKey: existing?.photoKey ?? null,
      photoGallery: Array.isArray(body.photoGallery)
        ? body.photoGallery.slice(0, 3).map(String)
        : existing?.photoGallery || [],
      photoPrivacy: String(body.photoPrivacy || existing?.photoPrivacy || "private"),
      photoHash: existing?.photoHash || `phash_${user.id}`,
      idNumberHash: existing?.idNumberHash || `idhash_${user.id}`,
      membershipTier: existing?.membershipTier || "Free",
      contactVisibility: String(body.contactVisibility || existing?.contactVisibility || "after_accept"),
      role: user.isAdmin ? "admin" : "member",
      active: true,
      featured: existing?.featured ?? false,
      idStatus: body.idDeferred ? "DEFERRED" : existing?.idStatus || "NOT_SUBMITTED",
      idDeferred: Boolean(body.idDeferred ?? existing?.idDeferred ?? false),
      memberCode: existing?.memberCode || `QB${String(1001 + store.profiles.length)}`,
      approvalStatus: existing?.approvalStatus || "PENDING",
      otpVerified: existing?.otpVerified ?? Boolean(user.phone),
      blockedContact: existing?.blockedContact ?? false,
      assistedOptIn: existing?.assistedOptIn ?? false,
      assistedPredictionScore: existing?.assistedPredictionScore ?? 55,
      rejectedReason: existing?.rejectedReason || "",
      autoCloseReason: existing?.autoCloseReason || "",
      deletedAt: existing?.deletedAt ?? null,
      autoClosedAt: existing?.autoClosedAt ?? null,
      approvedByStaffId: existing?.approvedByStaffId ?? null,
      approvedByName: existing?.approvedByName ?? null,
      approvedAt: existing?.approvedAt ?? null,
      lastLoginAt: now,
      contactEmail: String(body.contactEmail || user.email || existing?.contactEmail || ""),
      contactPhone: String(body.contactPhone || user.phone || existing?.contactPhone || ""),
      isSeededDemo: false,
      createdAt: existing?.createdAt || now,
      updatedAt: now,
    };
    nextProfile.completionPercent = calculateProfileCompletionPercent(nextProfile);

    store.profiles = store.profiles.filter((p) => p.ownerId !== user.id && p.id !== user.id);
    store.profiles.unshift(nextProfile);

    const existingContact = store.privateContacts.find((c) => c.userId === user.id);
    const nextContact = {
      userId: user.id,
      email: nextProfile.contactEmail,
      phone: nextProfile.contactPhone,
      waliName: nextProfile.waliName,
      waliPhone: String(body.waliPhone || existingContact?.waliPhone || ""),
      waliRelation: nextProfile.waliRelation,
      includeWaliFromStart: Boolean(body.includeWaliFromStart ?? existingContact?.includeWaliFromStart ?? true),
      selectedPlan: existingContact?.selectedPlan || "Free Plan",
      membershipStatus: existingContact?.membershipStatus || "FREE",
      updatedAt: now,
    };
    store.privateContacts = store.privateContacts.filter((c) => c.userId !== user.id);
    store.privateContacts.push(nextContact);

    if (!store.crmRecords.some((c) => c.profileId === user.id)) {
      store.crmRecords.unshift({
        profileId: user.id,
        crmCode: `QB-${String(1001 + store.crmRecords.length)}`,
        stage: "ACTIVE_MATCHMAKING",
        accountStatus: "ACTIVE",
        assignedCounselor: "Owais Khan",
        lastContactedAt: "Today",
        nextFollowUpDate: "In 3 days",
        notes: "",
        updatedAt: now,
      });
    }

    return nextProfile;
  });

  res.json({ profile: saved });
});

app.patch("/api/profile/photos", async (req, res) => {
  const user = await requireAuth(req, res);
  if (!user) return;
  const gallery = Array.isArray(req.body?.photoGallery) ? req.body.photoGallery.slice(0, 3).map(String) : [];
  const privacy = String(req.body?.photoPrivacy || "private");
  await db.mutate((store) => {
    const p = store.profiles.find((item) => item.ownerId === user.id || item.id === user.id);
    if (p) {
      p.photoGallery = gallery;
      p.photoPrivacy = privacy;
      p.updatedAt = Date.now();
    }
  });
  res.json({ ok: true });
});

app.post("/api/profile/view", async (req, res) => {
  const user = await requireAuth(req, res);
  if (!user) return;
  const viewedUid = String(req.body?.viewedUid || "");
  if (!viewedUid || viewedUid === user.id) {
    res.json({ ok: true });
    return;
  }
  await db.mutate((store) => {
    const myProfile = store.profiles.find((p) => p.ownerId === user.id || p.id === user.id);
    if (!myProfile) return;
    const viewId = `${user.id}__${viewedUid}`;
    store.profileViews = store.profileViews.filter((v) => v.id !== viewId);
    store.profileViews.push({
      id: viewId,
      viewerUid: user.id,
      viewedUid,
      viewerName: myProfile.displayName,
      viewerCity: myProfile.city,
      viewerGender: myProfile.gender,
      viewerTier: myProfile.tier,
      viewedAt: "Just now",
      createdAt: Date.now(),
    });
  });
  res.json({ ok: true });
});

app.post("/api/shortlist", async (req, res) => {
  const user = await requireAuth(req, res);
  if (!user) return;
  const targetUid = String(req.body?.targetUid || "");
  if (!targetUid) {
    res.status(400).json({ error: "Missing targetUid" });
    return;
  }
  const added = await db.mutate((store) => {
    const exists = store.shortlists.some((s) => s.ownerUid === user.id && s.targetUid === targetUid);
    if (exists) {
      store.shortlists = store.shortlists.filter((s) => !(s.ownerUid === user.id && s.targetUid === targetUid));
      return false;
    }
    store.shortlists.push({ ownerUid: user.id, targetUid });
    return true;
  });
  res.json({ shortlisted: added });
});

app.post("/api/block", async (req, res) => {
  const user = await requireAuth(req, res);
  if (!user) return;
  const targetUid = String(req.body?.targetUid || "");
  const block = Boolean(req.body?.block ?? true);
  await db.mutate((store) => {
    store.blocked = store.blocked.filter((b) => !(b.ownerUid === user.id && b.targetUid === targetUid));
    if (block && targetUid) {
      store.blocked.push({ ownerUid: user.id, targetUid });
    }
  });
  res.json({ blocked: block });
});

app.post("/api/unlock-contact", async (req, res) => {
  const user = await requireAuth(req, res);
  if (!user) return;
  const targetUid = String(req.body?.targetUid || "");
  if (!targetUid) {
    res.status(400).json({ error: "Missing targetUid" });
    return;
  }
  const result = await db.mutate((store) => {
    const contact = store.privateContacts.find((c) => c.userId === user.id);
    const myProfile = store.profiles.find((p) => p.ownerId === user.id || p.id === user.id);
    const isUnlimited =
      contact?.membershipStatus === "ACTIVE" ||
      (myProfile?.membershipTier && !myProfile.membershipTier.toLowerCase().includes("free"));
    if (!isUnlimited) {
      return { requiresUpgrade: true };
    }
    if (!store.unlockedContacts.some((u) => u.ownerUid === user.id && u.targetUid === targetUid)) {
      store.unlockedContacts.push({ ownerUid: user.id, targetUid });
    }
    const target = store.profiles.find((p) => p.id === targetUid);
    return {
      requiresUpgrade: false,
      contactEmail: target?.contactEmail || "",
      contactPhone: target?.contactPhone || "",
    };
  });
  res.json(result);
});

app.post("/api/proposals", async (req, res) => {
  const user = await requireAuth(req, res);
  if (!user) return;
  const toUid = String(req.body?.toUid || "");
  const note = String(req.body?.note || "").trim();
  if (!toUid || !note) {
    res.status(400).json({ error: "Recipient and respectful introduction note are required." });
    return;
  }

  const outcome = await db.mutate((store) => {
    const fromProfile = store.profiles.find((p) => p.ownerId === user.id || p.id === user.id);
    const toProfile = store.profiles.find((p) => p.id === toUid || p.ownerId === toUid);
    if (!toProfile) return { error: "Member profile not found." };
    const id = `prop_${crypto.randomUUID().replace(/-/g, "").slice(0, 12)}`;
    const now = Date.now();
    store.proposals.unshift({
      id,
      fromUid: user.id,
      fromName: fromProfile?.displayName || "Qabiltoo Member",
      toUid: toProfile.id,
      toName: toProfile.displayName,
      participantUids: [user.id, toProfile.id],
      note,
      status: "PENDING",
      createdAt: now,
      updatedAt: now,
    });
    // Auto-create mutual match when interacting with seeded demo profiles? No, keep pending so user sees Pending state,
    // or allow immediate demo testing if desired; matches happen on accept!
    return { id, toUid: toProfile.id, toName: toProfile.displayName };
  });

  if ("error" in outcome) {
    res.status(404).json({ error: outcome.error });
    return;
  }
  broadcastUserEvent([user.id, outcome.toUid], "proposal_updated", outcome);
  res.json(outcome);
});

app.post("/api/proposals/:id/respond", async (req, res) => {
  const user = await requireAuth(req, res);
  if (!user) return;
  const id = req.params.id;
  const accept = Boolean(req.body?.accept);

  const outcome = await db.mutate((store) => {
    const prop = store.proposals.find((p) => p.id === id);
    if (!prop) return { error: "Proposal not found." };
    if (!prop.participantUids.includes(user.id)) return { error: "Unauthorized." };
    prop.status = accept ? "ACCEPTED" : "DECLINED";
    prop.updatedAt = Date.now();

    if (accept) {
      const matchId = computeMatchId(prop.fromUid, prop.toUid);
      if (!store.matches.some((m) => m.id === matchId)) {
        store.matches.push({
          id: matchId,
          participantUids: [prop.fromUid, prop.toUid],
          waliChaperoneEnabled: true,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        });
      }
    }
    return { prop };
  });

  if ("error" in outcome || !outcome.prop) {
    res.status(404).json({ error: outcome.error });
    return;
  }
  broadcastUserEvent(outcome.prop.participantUids, "proposal_updated", { id, accept });
  res.json({ ok: true });
});

app.post("/api/photo-requests", async (req, res) => {
  const user = await requireAuth(req, res);
  if (!user) return;
  const targetUid = String(req.body?.targetUid || "");
  if (!targetUid) {
    res.status(400).json({ error: "Missing targetUid" });
    return;
  }

  const outcome = await db.mutate((store) => {
    const me = store.profiles.find((p) => p.ownerId === user.id || p.id === user.id);
    const target = store.profiles.find((p) => p.id === targetUid);
    if (!target) return { error: "Target member not found." };
    const id = `pr_${crypto.randomUUID().replace(/-/g, "").slice(0, 12)}`;
    const now = Date.now();
    store.photoRequests.unshift({
      id,
      requesterUid: user.id,
      requesterName: me?.displayName || "Qabiltoo Member",
      requesterGender: me?.gender || "",
      targetUid: target.id,
      targetName: target.displayName,
      participantUids: [user.id, target.id],
      status: "PENDING",
      createdAt: now,
      updatedAt: now,
    });
    return { id, targetUid: target.id };
  });

  if ("error" in outcome) {
    res.status(404).json({ error: outcome.error });
    return;
  }
  broadcastUserEvent([user.id, outcome.targetUid], "photo_request_updated", outcome);
  res.json(outcome);
});

app.post("/api/photo-requests/:id/respond", async (req, res) => {
  const user = await requireAuth(req, res);
  if (!user) return;
  const id = req.params.id;
  const status = String(req.body?.status || "").toUpperCase();
  if (!["ACCEPTED", "DECLINED", "REVOKED"].includes(status)) {
    res.status(400).json({ error: "Invalid photo request status." });
    return;
  }
  const outcome = await db.mutate((store) => {
    const pr = store.photoRequests.find((r) => r.id === id);
    if (!pr || !pr.participantUids.includes(user.id)) return null;
    pr.status = status as "ACCEPTED" | "DECLINED" | "REVOKED";
    pr.updatedAt = Date.now();
    return pr;
  });
  if (!outcome) {
    res.status(404).json({ error: "Photo request not found." });
    return;
  }
  broadcastUserEvent(outcome.participantUids, "photo_request_updated", { id, status });
  res.json({ ok: true });
});

app.post("/api/chat/:otherUid/send", async (req, res) => {
  const user = await requireAuth(req, res);
  if (!user) return;
  const otherUid = req.params.otherUid;
  const text = String(req.body?.text || "").trim();
  if (!text) {
    res.status(400).json({ error: "Message cannot be empty." });
    return;
  }
  const matchId = computeMatchId(user.id, otherUid);
  const msg = await db.mutate((store) => {
    let match = store.matches.find((m) => m.id === matchId);
    if (!match) {
      match = {
        id: matchId,
        participantUids: [user.id, otherUid],
        waliChaperoneEnabled: true,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      store.matches.push(match);
    }
    const me = store.profiles.find((p) => p.ownerId === user.id || p.id === user.id);
    const created = {
      id: `msg_${crypto.randomUUID().replace(/-/g, "").slice(0, 12)}`,
      matchId,
      senderUid: user.id,
      senderName: me?.displayName || "Member",
      text: text.slice(0, 2000),
      waliVisible: match.waliChaperoneEnabled,
      createdAt: Date.now(),
    };
    store.chatMessages.push(created);
    return created;
  });
  broadcastUserEvent([user.id, otherUid], "chat_message", msg);
  res.json({ message: msg });
});

app.post("/api/chat/:otherUid/wali", async (req, res) => {
  const user = await requireAuth(req, res);
  if (!user) return;
  const otherUid = req.params.otherUid;
  const matchId = computeMatchId(user.id, otherUid);
  const enabled = await db.mutate((store) => {
    const match = store.matches.find((m) => m.id === matchId);
    if (!match) return true;
    match.waliChaperoneEnabled = !match.waliChaperoneEnabled;
    match.updatedAt = Date.now();
    return match.waliChaperoneEnabled;
  });
  broadcastUserEvent([user.id, otherUid], "wali_toggled", { otherUid, enabled });
  res.json({ waliChaperoneEnabled: enabled });
});

app.post("/api/verifications", async (req, res) => {
  const user = await requireAuth(req, res);
  if (!user) return;
  const body = req.body || {};
  const docType = String(body.docType || "Government ID");
  const lastFourDigits = String(body.lastFourDigits || "").replace(/\D/g, "").slice(-4);
  const dpdpConsent = Boolean(body.dpdpConsent);

  if (body.frontDoc && !dpdpConsent) {
    res.status(400).json({ error: "Please confirm DPDP Act 2023 consent before uploading your ID." });
    return;
  }

  const item = await db.mutate((store) => {
    const me = store.profiles.find((p) => p.ownerId === user.id || p.id === user.id);
    const now = Date.now();
    let frontDocId = "";
    let backDocId = "";
    let guardianDocId = "";

    const saveDoc = (
      docPayload: { fileName?: string; mimeType?: string; encodedDataUri?: string } | undefined,
      side: "front" | "back" | "guardian",
    ) => {
      if (!docPayload?.encodedDataUri) return "";
      const docId = `iddoc_${crypto.randomUUID().replace(/-/g, "").slice(0, 14)}`;
      store.privateIdDocs.push({
        id: docId,
        ownerUid: user.id,
        docType,
        lastFourDigits,
        fileName: String(docPayload.fileName || "document").slice(0, 120),
        mimeType: String(docPayload.mimeType || "image/jpeg"),
        encodedDataUri: String(docPayload.encodedDataUri),
        side,
        createdAt: now,
      });
      return docId;
    };

    frontDocId = saveDoc(body.frontDoc, "front");
    backDocId = saveDoc(body.backDoc, "back");
    guardianDocId = saveDoc(body.guardianDoc, "guardian");

    if (me) {
      me.idStatus = "PENDING";
      me.idDeferred = false;
      me.updatedAt = now;
    }

    const verItem = {
      id: `ver_${crypto.randomUUID().replace(/-/g, "").slice(0, 12)}`,
      userId: user.id,
      profileId: me?.id || user.id,
      memberName: me?.fullName || me?.displayName || "Member",
      city: me?.city || "India",
      documentType: docType,
      waliContactStatus: String(body.waliContactStatus || me?.waliName || "Family reference added"),
      submittedAt: "Just now",
      targetTier: (String(body.targetTier || "BLUE").toUpperCase() as "BLUE" | "GREEN" | "GOLD") || "BLUE",
      decision: "PENDING" as const,
      lastFourDigits,
      dpdpConsent,
      rejectionReason: "",
      hasFrontFile: Boolean(frontDocId),
      hasBackFile: Boolean(backDocId),
      guardianDocSubmitted: Boolean(guardianDocId),
      frontDocId,
      backDocId,
      guardianDocId,
      createdAt: now,
      updatedAt: now,
    };
    store.verifications.unshift(verItem);
    return verItem;
  });

  res.json({ verification: item });
});

app.post("/api/reports", async (req, res) => {
  const user = await requireAuth(req, res);
  if (!user) return;
  const reportedProfileId = String(req.body?.reportedProfileId || "");
  const reportedMemberName = String(req.body?.reportedMemberName || "");
  const reason = String(req.body?.reason || "").trim();
  const details = String(req.body?.details || "").trim();
  if (!reportedProfileId || !reason) {
    res.status(400).json({ error: "Please select a reason for this report." });
    return;
  }
  await db.mutate((store) => {
    const me = store.profiles.find((p) => p.ownerId === user.id || p.id === user.id);
    const now = Date.now();
    store.reports.unshift({
      id: `rep_${crypto.randomUUID().replace(/-/g, "").slice(0, 12)}`,
      reporterUid: user.id,
      reporterName: me?.displayName || "Member",
      reportedProfileId,
      reportedMemberName: reportedMemberName || "Member",
      reason,
      details,
      status: "OPEN",
      createdAt: now,
      updatedAt: now,
    });
  });
  res.json({ ok: true });
});

app.post("/api/leads", async (req, res) => {
  const user = await requireAuth(req, res);
  if (!user) return;
  const stage = String(req.body?.stage || "VISITOR").toUpperCase() as "VISITOR" | "INTERESTED" | "PURCHASED";
  const planId = String(req.body?.planId || "");
  const planName = String(req.body?.planName || "");
  const planPriceInr = Math.max(0, Number(req.body?.planPriceInr) || 0);
  const membershipValidity = String(req.body?.membershipValidity || "");

  await db.mutate((store) => {
    const me = store.profiles.find((p) => p.ownerId === user.id || p.id === user.id);
    const contact = store.privateContacts.find((c) => c.userId === user.id);
    const now = Date.now();
    const leadId = `${user.id}__${stage}`;
    store.unlimitedLeads = store.unlimitedLeads.filter((l) => l.id !== leadId);
    store.unlimitedLeads.unshift({
      id: leadId,
      userId: user.id,
      profileId: me?.id || user.id,
      memberName: me?.fullName || me?.displayName || "Member",
      mobileNumber: contact?.phone || user.phone || "",
      email: contact?.email || user.email || "",
      stage,
      planId,
      planName,
      planPriceInr,
      membershipValidity,
      followUpStatus: stage === "PURCHASED" ? "CONVERTED" : "PENDING",
      followUpNotes:
        stage === "VISITOR"
          ? "Viewed Membership Plans"
          : stage === "INTERESTED"
            ? `Interested in ${planName}`
            : `Selected ${planName}`,
      activityAt: "Just now",
      createdAt: now,
      updatedAt: now,
    });

    if (stage === "VISITOR" && me) {
      const ua = (req.get("user-agent") || "").toLowerCase();
      const device = ua.includes("android") ? "Android" : ua.includes("iphone") || ua.includes("ipad") ? "iOS" : "Web";
      store.planVisits.unshift({
        id: `pv_${crypto.randomUUID().replace(/-/g, "").slice(0, 10)}`,
        memberId: me.id,
        device,
        seen: false,
        seenByStaffId: null,
        eName: "",
        visitedAt: now,
      });
    }

    if (stage === "PURCHASED" && planName) {
      if (me) {
        me.membershipTier = planName.includes("Unlimited")
          ? "Unlimited"
          : planName.includes("Assisted")
            ? "Assisted"
            : planName.includes("Diamond") || planName.includes("Gold")
              ? "Gold"
              : "Silver";
        me.updatedAt = now;
      }
      if (contact) {
        contact.selectedPlan = planName;
        contact.membershipStatus = "ACTIVE";
        contact.updatedAt = now;
      } else {
        store.privateContacts.push({
          userId: user.id,
          email: user.email,
          phone: user.phone,
          waliName: me?.waliName || "",
          waliPhone: "",
          waliRelation: me?.waliRelation || "Father",
          includeWaliFromStart: true,
          selectedPlan: planName,
          membershipStatus: "ACTIVE",
          updatedAt: now,
        });
      }
    }
  });
  res.json({ ok: true });
});

// Member Plan Page / Suspicious Activity Callback Request
app.post("/api/callbacks", async (req, res) => {
  const user = await requireAuth(req, res);
  if (!user) return;
  const typeRaw = String(req.body?.type || "Plan Page");
  const type = typeRaw === "suspicious" ? "suspicious" : typeRaw === "Support" ? "Support" : "Plan Page";
  const notes = String(req.body?.notes || "").trim().slice(0, 400);

  const created = await db.mutate((store) => {
    const me = store.profiles.find((p) => p.ownerId === user.id || p.id === user.id);
    const now = Date.now();
    const cb = {
      id: `cb_${crypto.randomUUID().replace(/-/g, "").slice(0, 10)}`,
      memberId: me?.id || user.id,
      type: type as "Plan Page" | "suspicious" | "Support",
      status: "OPEN" as const,
      assignedStaffId: null,
      eName: "",
      notes: notes || "Member requested callback from Qabiltoo Plans page.",
      seen: false,
      createdAt: now,
      updatedAt: now,
    };
    store.callBackRequests.unshift(cb);
    return cb;
  });
  res.json({ callback: created });
});

// Razorpay Order Create & Idempotent HMAC Webhook Verification
app.post("/api/payments/razorpay/order", async (req, res) => {
  const user = await requireAuth(req, res);
  if (!user) return;
  const plan = String(req.body?.plan || "Unlimited Plan - Until You Marry");
  const amount = Math.max(1, Number(req.body?.amount) || 6999);
  const currency = String(req.body?.currency || "INR").toUpperCase() === "SAR" ? "SAR" : "INR";
  const couponCode = req.body?.couponCode ? String(req.body.couponCode).trim().toUpperCase() : null;

  const order = await createRazorpayOrder({
    amountMajor: amount,
    currency,
    receipt: `qb_${Date.now()}`,
    notes: { uid: user.id, plan },
  });

  await db.mutate((store) => {
    const me = store.profiles.find((p) => p.ownerId === user.id || p.id === user.id);
    const now = Date.now();
    store.paymentOrders.unshift({
      id: `pay_${crypto.randomUUID().replace(/-/g, "").slice(0, 10)}`,
      orderCode: `ORD-QB-${String(9000 + store.paymentOrders.length + 1)}`,
      memberId: me?.id || user.id,
      plan,
      amount,
      currency,
      gateway: "razorpay",
      gatewayOrderId: order.orderId,
      gatewayPaymentId: null,
      status: "pending razorpay_checkout",
      type: couponCode ? "Live Discount" : "Direct",
      couponCode,
      staffId: null,
      eName: "",
      notes: "",
      seen: false,
      percentSnapshot: me?.completionPercent || 45,
      createdAt: now,
      updatedAt: now,
    });
  });

  res.json(order);
});

app.post("/api/webhooks/razorpay", async (req, res) => {
  const signature = String(req.get("x-razorpay-signature") || "");
  const rawBody = (req as Request & { rawBody?: Buffer }).rawBody || JSON.stringify(req.body || {});
  if (!verifyRazorpayWebhookSignature(rawBody, signature)) {
    res.status(401).json({ error: "Invalid Razorpay webhook signature." });
    return;
  }

  const event = String(req.body?.event || "");
  const paymentEntity = req.body?.payload?.payment?.entity;
  const gatewayOrderId = String(paymentEntity?.order_id || req.body?.orderId || "");
  const gatewayPaymentId = String(paymentEntity?.id || req.body?.paymentId || "");

  if (!gatewayOrderId) {
    res.status(400).json({ error: "Missing gateway order_id." });
    return;
  }

  const result = await db.mutate((store) => {
    const order = store.paymentOrders.find((o) => o.gatewayOrderId === gatewayOrderId);
    if (!order) return { notFound: true };
    // Idempotency guard: skip duplicate webhook delivery if already finalized with same payment id
    if (order.status === "paid razorpay_checkout" && order.gatewayPaymentId === gatewayPaymentId) {
      return { idempotent: true, status: order.status };
    }
    if (event === "payment.failed") {
      order.status = "failed details";
    } else {
      order.status = "paid razorpay_checkout";
      order.gatewayPaymentId = gatewayPaymentId || order.gatewayPaymentId;
      const m = store.profiles.find((p) => p.id === order.memberId);
      if (m) {
        m.membershipTier = order.plan.includes("Unlimited") ? "Unlimited" : "Gold";
        m.updatedAt = Date.now();
      }
    }
    order.updatedAt = Date.now();
    return { idempotent: false, status: order.status };
  });

  if ("notFound" in result) {
    res.status(404).json({ error: "Payment order not found." });
    return;
  }
  res.json({ ok: true, ...result });
});

app.post("/api/support", async (req, res) => {
  const name = String(req.body?.name || "").trim();
  const email = String(req.body?.email || "").trim();
  const message = String(req.body?.message || "").trim();
  if (name.length < 2 || !email.includes("@") || message.length < 5) {
    res.status(400).json({ error: "Please complete your name, email, and message." });
    return;
  }
  const user = await getRequestUser(req);
  await db.mutate((store) => {
    const me = user ? store.profiles.find((p) => p.ownerId === user.id || p.id === user.id) : null;
    if (me) {
      store.supportMessages.unshift({
        id: `smsg_${crypto.randomUUID().replace(/-/g, "").slice(0, 10)}`,
        memberId: me.id,
        staffId: null,
        eName: "",
        body: message.slice(0, 1500),
        direction: "INBOUND",
        starred: false,
        isHelpMsg: true,
        readAt: null,
        createdAt: Date.now(),
      });
    }
  });
  res.json({
    ok: true,
    message: "JazakAllahu Khayran! Your message has been received by our care team. We respond within 24 hours, insha'Allah.",
  });
});

// --- Server-Side AI Rishta Matchmaker ---
app.post("/api/ai/matchmaker", async (req, res) => {
  const user = await requireAuth(req, res);
  if (!user) return;
  const userKeywords = String(req.body?.query || "").trim();
  if (!userKeywords) {
    res.status(400).json({ error: "Please enter what you are looking for in a match." });
    return;
  }
  const recentHistory: AssistantTurnHistory[] = Array.isArray(req.body?.history)
    ? req.body.history
        .slice(-6)
        .map((t: { fromUser?: unknown; text?: unknown }) => ({
          fromUser: Boolean(t?.fromUser),
          text: String(t?.text || ""),
        }))
    : [];

  try {
    const store = await db.readStore();
    const myProfile = store.profiles.find((p) => p.ownerId === user.id || p.id === user.id) || null;
    const toAiProfile = (p: DbProfile): AiDirectoryProfile => ({
      id: p.id,
      displayName: p.displayName,
      age: p.age,
      gender: p.gender,
      city: p.city,
      state: p.state,
      country: p.country,
      motherTongue: p.motherTongue,
      sect: p.sect,
      maslak: p.maslak,
      maslakOther: p.maslakOther,
      religiousLevel: p.religiousLevel,
      prayerHabit: p.prayerHabit,
      quranLevel: p.quranLevel,
      hijabBeard: p.hijabBeard,
      maritalStatus: p.maritalStatus,
      profession: p.profession,
      education: p.education,
      income: p.income,
      openToRelocate: p.openToRelocate,
      nikahTimeline: p.nikahTimeline,
      fatherOccupation: p.fatherOccupation,
      brothersCount: p.brothersCount,
      sistersCount: p.sistersCount,
      tier: p.tier,
      trustScore: p.trustScore,
      waliActive: p.waliActive,
      bio: p.bio,
      partnerPreference: p.partnerPreference,
      role: p.role,
    });

    const result = await runMatchmakerAi({
      userKeywords,
      myProfile: myProfile ? toAiProfile(myProfile) : null,
      directoryProfiles: store.profiles.filter((p) => p.active).map(toAiProfile),
      recentHistory,
    });
    res.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Could not reach Qabiltoo Matchmaker AI.";
    res.status(502).json({ error: message });
  }
});

// --- RBAC-Protected Admin Console Router ---
app.use("/api/admin", adminRouter);

// Protect legacy ID review endpoint via strict staff RBAC (prevents non-staff access)
app.post("/api/admin/verifications/:id/review", requireStaff("MEMBERS_WRITE"), async (req, res) => {
  const id = req.params.id;
  const decision = String(req.body?.decision || "").toUpperCase();
  if (decision !== "APPROVED" && decision !== "REJECTED") {
    res.status(400).json({ error: "Invalid review decision." });
    return;
  }
  await db.mutate((store) => {
    const item = store.verifications.find((v) => v.id === id);
    if (!item) return;
    item.decision = decision;
    item.updatedAt = Date.now();
    const profile = store.profiles.find((p) => p.id === item.profileId || p.ownerId === item.userId);
    if (profile) {
      profile.idStatus = decision;
      if (decision === "APPROVED") {
        profile.tier = item.targetTier;
        profile.trustScore = item.targetTier === "GOLD" ? 96 : item.targetTier === "GREEN" ? 88 : 78;
        profile.waliActive = item.targetTier === "GOLD" || profile.waliActive;
      }
      profile.updatedAt = Date.now();
    }
  });
  res.json({ ok: true });
});

// --- Dev / Prod Static Serving ---
const isVercel = Boolean(process.env.VERCEL);

async function setupServer() {
  if (process.env.NODE_ENV !== "production" && !isVercel) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else if (!isVercel) {
    const distPath = path.resolve(__dirname, "dist");
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get("*", (_req, res) => {
        res.sendFile(path.join(distPath, "index.html"));
      });
    }
  }

  if (!isVercel) {
    const port = Number(process.env.PORT || 3000);
    app.listen(port, "0.0.0.0", () => {
      console.log(`Qabiltoo server listening on http://0.0.0.0:${port}`);
    });
  }
}

setupServer();

export default app;
