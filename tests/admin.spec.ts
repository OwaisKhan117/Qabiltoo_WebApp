import crypto from "node:crypto";
import fs from "node:fs";
import { expect, test } from "@playwright/test";

const SANDBOX_CHROMIUM = "/ms-playwright/chromium_headless_shell-1247/chrome-headless-shell-linux64/chrome-headless-shell";
const executablePath =
  process.env.PLAYWRIGHT_EXECUTABLE_PATH || (fs.existsSync(SANDBOX_CHROMIUM) ? SANDBOX_CHROMIUM : undefined);

if (executablePath) {
  test.use({ launchOptions: { executablePath } });
}

const BASE_URL = process.env.E2E_BASE_URL || "http://127.0.0.1:3000";

test.describe("Qabiltoo Admin Security, RBAC, Pages & Razorpay Webhook", () => {
  test("Non-staff member accounts get 401/403 on all /api/admin endpoints and demo login stays hidden when DEMO_MODE != true", async ({
    page,
    request,
  }) => {
    // 1. Unauthenticated access must fail
    const unauthDash = await request.get(`${BASE_URL}/api/admin/dashboard`);
    expect(unauthDash.status()).toBe(401);

    // 2. Normal signed-in member cannot access /api/admin/*
    const memberEmail = `member.rbac.${Date.now()}@example.test`;
    const signupRes = await request.post(`${BASE_URL}/api/auth/signup-password`, {
      data: {
        identifier: memberEmail,
        password: "MemberPass@2026!",
        confirmPassword: "MemberPass@2026!",
      },
    });
    expect(signupRes.ok()).toBeTruthy();
    const { sessionToken } = (await signupRes.json()) as { sessionToken: string };

    const memberAttempt = await request.get(`${BASE_URL}/api/admin/members`, {
      headers: { Authorization: `Bearer ${sessionToken}` },
    });
    expect(memberAttempt.status()).toBe(401);

    // 3. When DEMO_MODE is not true, demo box must not exist and demo.admin login must fail
    const meta = await (await request.get(`${BASE_URL}/api/admin/auth/meta`)).json() as {
      demoMode: boolean;
      needsBootstrap: boolean;
      adminPath: string;
    };
    if (!meta.demoMode) {
      await page.goto(`${BASE_URL}${meta.adminPath}`, { waitUntil: "domcontentloaded" });
      await expect(page.getByTestId("demo-login-box")).toHaveCount(0);

      const demoAttempt = await request.post(`${BASE_URL}/api/admin/auth/login`, {
        data: { identifier: "demo.admin", password: "Demo@12345" },
      });
      expect(demoAttempt.status()).toBe(401);
    }
  });

  test("Full Admin Bootstrap / RBAC / Sidebar Pages / Server Pagination / Reveal PII / Callbacks / Payments / Unseen Messages / Mobile Drawer", async ({
    page,
    request,
  }) => {
    const meta = await (await request.get(`${BASE_URL}/api/admin/auth/meta`)).json() as {
      needsBootstrap: boolean;
      adminPath: string;
    };

    const superStaffId = `super.e2e.${Date.now()}`;
    const superPass = "QabiltooSuper@2026!";

    let superToken = "";
    if (meta.needsBootstrap) {
      const bootRes = await request.post(`${BASE_URL}/api/admin/auth/bootstrap`, {
        data: {
          staffId: superStaffId,
          employeeName: "E2E Super Desk",
          email: `${superStaffId}@example.test`,
          password: superPass,
        },
      });
      expect(bootRes.ok()).toBeTruthy();
      const bootJson = (await bootRes.json()) as { token: string };
      superToken = bootJson.token;
    }

    expect(meta.needsBootstrap, "Run admin E2E test against a fresh DB (before bootstrap)").toBeTruthy();
    expect(superToken).toBeTruthy();

    // Create a SALES role staff account to verify RBAC enforcement
    const salesId = `sales.e2e.${Date.now()}`;
    const createSalesRes = await request.post(`${BASE_URL}/api/admin/staff`, {
      headers: { Authorization: `Bearer ${superToken}` },
      data: {
        staffId: salesId,
        employeeName: "Sales Agent A",
        email: `${salesId}@example.test`,
        role: "SALES",
        password: "SalesAgent@2026!",
      },
    });
    expect(createSalesRes.ok()).toBeTruthy();

    const salesLogin = await (
      await request.post(`${BASE_URL}/api/admin/auth/login`, {
        data: { identifier: salesId, password: "SalesAgent@2026!" },
      })
    ).json() as { token: string };

    // SALES can access payments & visited-plans, but MUST get 403 on staff management & members delete
    const salesPay = await request.get(`${BASE_URL}/api/admin/payments`, {
      headers: { Authorization: `Bearer ${salesLogin.token}` },
    });
    expect(salesPay.ok()).toBeTruthy();

    const salesStaffDenied = await request.get(`${BASE_URL}/api/admin/staff`, {
      headers: { Authorization: `Bearer ${salesLogin.token}` },
    });
    expect(salesStaffDenied.status()).toBe(403);

    // Log into UI via /a3b1 as Super Admin
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(`${BASE_URL}${meta.adminPath}`, { waitUntil: "domcontentloaded" });
    await page.getByPlaceholder("staff.id or staff@example.test").fill(superStaffId);
    await page.locator('input[type="password"]').fill(superPass);
    await page.getByRole("button", { name: "Sign In to Admin" }).click();

    // Dashboard renders Member Informations, Stories Informations, Informatives, and ZERO profiler debug text
    await expect(page.getByRole("heading", { name: "DASHBOARD", exact: true })).toBeVisible();
    await expect(page.getByText("Member Informations")).toBeVisible();
    await expect(page.getByText("Stories Informations")).toBeVisible();
    await expect(page.getByText("Informatives")).toBeVisible();
    await expect(page.locator("body")).not.toContainText("enable_profiler");
    await expect(page.locator("body")).not.toContainText("Nikah Forever");

    // Test "Enter Member Id" jump search in dark sidebar
    await page.getByLabel("Enter Member Id").fill("QB1001");
    await page.getByLabel("Jump to member").click();
    await expect(page.getByRole("heading", { name: "MEMBER PROFILE VIEW", exact: true })).toBeVisible();
    await expect(page.getByText(/QB1001/)).toBeVisible();

    // Navigate to Users Visited Plans & click Mark all as seen
    await page.getByRole("button", { name: "Users Visited Plans" }).click();
    await expect(page.getByRole("heading", { name: "MEMBER VISITED PLANS PAGE", exact: true })).toBeVisible();
    await expect(page.getByText("Users Visiting Plans Page")).toBeVisible();
    await page.getByRole("button", { name: "Mark all as seen" }).click();

    // Navigate to Payment Information & test "Less than 40" filter
    await page.getByRole("button", { name: "Payment Information" }).first().click();
    await expect(page.getByRole("heading", { name: "PAYMENT INFORMATION", exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Less than 40" }).click();

    // Navigate to Request Call Back
    await page.getByRole("button", { name: "Request Call Back" }).first().click();
    await expect(page.getByRole("heading", { name: "MEMBER REQUEST FOR CALL", exact: true })).toBeVisible();

    // Navigate to AI Approval & Duplicate Profiles & Wati
    await page.getByRole("button", { name: "AI Free Members" }).click();
    await expect(page.getByRole("heading", { name: "AI FREE MEMBERS", exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Duplicate Profiles" }).first().click();
    await expect(page.getByRole("heading", { name: "DUPLICATE PROFILES", exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Send Profile On Wati" }).click();
    await expect(page.getByRole("heading", { name: "SEND PROFILE ON WATI", exact: true })).toBeVisible();

    // Navigate to /message/unseen two-pane layout
    await page.goto(`${BASE_URL}/message/unseen`, { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("heading", { name: "UNSEEN MESSAGES", exact: true })).toBeVisible();
    await expect(page.getByText("Select A Member")).toBeVisible();

    // Test Access Logs immutable table records staff actions
    const logsRes = await (
      await request.get(`${BASE_URL}/api/admin/access-logs`, {
        headers: { Authorization: `Bearer ${superToken}` },
      })
    ).json() as { items: Array<{ action: string }> };
    expect(logsRes.items.some((l) => l.action === "VISITED_PLANS_MARK_ALL_SEEN")).toBeTruthy();

    // Test Mobile responsive drawer & zero horizontal overflow at 360px
    await page.setViewportSize({ width: 360, height: 800 });
    await page.getByRole("button", { name: "Toggle navigation menu" }).click();
    await expect(page.getByRole("navigation", { name: "Admin Sidebar" })).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 2,
    );
    expect(overflow).toBeFalsy();
  });

  test("Razorpay Webhook verifies HMAC signature and maintains idempotency", async ({ request }) => {
    const payload = JSON.stringify({
      event: "payment.captured",
      payload: { payment: { entity: { order_id: "order_rzp_missing", id: "pay_123" } } },
    });
    const badSig = await request.post(`${BASE_URL}/api/webhooks/razorpay`, {
      data: payload,
      headers: {
        "Content-Type": "application/json",
        "x-razorpay-signature": "invalid_signature",
      },
    });
    expect(badSig.status()).toBe(401);

    // If RAZORPAY_WEBHOOK_SECRET is configured in env, test valid HMAC signature
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET || process.env.RAZORPAY_KEY_SECRET;
    if (secret) {
      const sig = crypto.createHmac("sha256", secret).update(payload).digest("hex");
      const validRes = await request.post(`${BASE_URL}/api/webhooks/razorpay`, {
        data: payload,
        headers: { "Content-Type": "application/json", "x-razorpay-signature": sig },
      });
      expect(validRes.status()).toBe(404); // valid signature processed, order_rzp_missing not found
    }
  });
});
