import crypto from "node:crypto";
import type { DbProfile } from "./db.ts";

export interface RazorpayOrderCreateResult {
  orderId: string;
  keyId: string | null;
  amountSubunits: number;
  currency: "INR" | "SAR";
  mode: "live" | "test_fallback";
}

export async function createRazorpayOrder(params: {
  amountMajor: number;
  currency: "INR" | "SAR";
  receipt: string;
  notes?: Record<string, string>;
}): Promise<RazorpayOrderCreateResult> {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim();
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
  const amountSubunits = Math.max(100, Math.round(params.amountMajor * 100));

  if (keyId && keySecret && params.currency === "INR") {
    const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
    const response = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: amountSubunits,
        currency: "INR",
        receipt: params.receipt,
        notes: params.notes || {},
      }),
    });
    if (response.ok) {
      const json = (await response.json()) as { id?: string };
      if (json.id) {
        return {
          orderId: json.id,
          keyId,
          amountSubunits,
          currency: "INR",
          mode: "live",
        };
      }
    }
  }

  return {
    orderId: `order_local_${crypto.randomUUID().replace(/-/g, "").slice(0, 12)}`,
    keyId: keyId || null,
    amountSubunits,
    currency: params.currency,
    mode: "test_fallback",
  };
}

export function verifyRazorpayWebhookSignature(rawBody: Buffer | string, signatureHeader: string): boolean {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET?.trim() || process.env.RAZORPAY_KEY_SECRET?.trim();
  if (!secret || !signatureHeader) return false;
  const expected = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
  const a = Buffer.from(signatureHeader.trim());
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

// --- Wati / WhatsApp Click-to-Chat Interface ---
export interface WatiSendResult {
  channel: "wa.me" | "wati_api";
  status: "SENT" | "QUEUED" | "FAILED";
  waMeUrl: string;
  preview: string;
}

export function buildHalalProfileShareText(params: {
  profile: DbProfile;
  recipientName: string;
  templateBody: string;
  includeContactIfConsented: boolean;
}): { preview: string; photoShared: boolean } {
  const { profile, recipientName, templateBody, includeContactIfConsented } = params;
  const photoAllowed = profile.photoPrivacy === "all_verified" || profile.photoPrivacy === "public";
  const photoLine = photoAllowed && profile.photoKey
    ? `Photo visible on verified Qabiltoo card.`
    : `Photo kept privacy-blurred per member Haya settings.`;

  const contactAllowed =
    includeContactIfConsented &&
    (profile.contactVisibility === "all_verified" || profile.contactVisibility === "public");
  const contactLine = contactAllowed
    ? `Guardian/Family contact shared with consent.`
    : `Contact details protected — connect inside Qabiltoo.`;

  const preview = templateBody
    .replaceAll("{{recipientName}}", recipientName || "Respected Family")
    .replaceAll("{{displayName}}", profile.displayName)
    .replaceAll("{{memberCode}}", profile.memberCode)
    .replaceAll("{{age}}", String(profile.age))
    .replaceAll("{{city}}", `${profile.city}, ${profile.country}`)
    .replaceAll("{{education}}", profile.education || "Graduate")
    .replaceAll("{{profession}}", profile.profession || "Professional")
    .replaceAll("{{sectAndPractice}}", profile.sectAndPractice)
    .replaceAll("{{photoLine}}", `${photoLine} ${contactLine}`)
    .trim();

  return { preview, photoShared: photoAllowed };
}

export async function dispatchWhatsAppProfileShare(params: {
  recipientPhone: string;
  message: string;
}): Promise<WatiSendResult> {
  const cleanPhone = params.recipientPhone.replace(/[^\d]/g, "");
  const waMeUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(params.message)}`;

  const watiUrl = process.env.WATI_API_URL?.trim();
  const watiToken = process.env.WATI_API_TOKEN?.trim();

  if (watiUrl && watiToken && cleanPhone.length >= 8) {
    try {
      const endpoint = `${watiUrl.replace(/\/+$/, "")}/api/v1/sendSessionMessage/${encodeURIComponent(cleanPhone)}`;
      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${watiToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ messageText: params.message }),
      });
      return {
        channel: "wati_api",
        status: res.ok ? "SENT" : "FAILED",
        waMeUrl,
        preview: params.message,
      };
    } catch {
      return {
        channel: "wati_api",
        status: "FAILED",
        waMeUrl,
        preview: params.message,
      };
    }
  }

  return {
    channel: "wa.me",
    status: "SENT",
    waMeUrl,
    preview: params.message,
  };
}
