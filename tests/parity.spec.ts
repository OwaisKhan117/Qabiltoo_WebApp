import fs from "node:fs";
import { expect, test } from "@playwright/test";

const SANDBOX_CHROMIUM = "/ms-playwright/chromium_headless_shell-1247/chrome-headless-shell-linux64/chrome-headless-shell";
const executablePath =
  process.env.PLAYWRIGHT_EXECUTABLE_PATH || (fs.existsSync(SANDBOX_CHROMIUM) ? SANDBOX_CHROMIUM : undefined);

if (executablePath) {
  test.use({ launchOptions: { executablePath } });
}

const BASE_URL = process.env.E2E_BASE_URL || "http://127.0.0.1:3000";

const VIEWPORTS = [
  { name: "mobile-360", width: 360, height: 800 },
  { name: "tablet-768", width: 768, height: 1024 },
  { name: "desktop-1280", width: 1280, height: 800 },
  { name: "desktop-1920", width: 1920, height: 1080 },
];

test.describe("Qabiltoo Website Parity & Responsive Verification", () => {
  for (const vp of VIEWPORTS) {
    test(`Landing & Public SEO pages render cleanly with zero overflow at ${vp.name}`, async ({ page }) => {
      const consoleErrors: string[] = [];
      page.on("pageerror", (err) => consoleErrors.push(err.message));

      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto(`${BASE_URL}/`, { waitUntil: "domcontentloaded" });

      await expect(page.getByRole("heading", { name: /Blessed Nikah/i })).toBeVisible();
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /index, follow/);

      const hasOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 2,
      );
      expect(hasOverflow).toBeFalsy();

      await page.screenshot({ path: `test-results/landing-${vp.name}.png`, fullPage: false });

      // Navigate via URL to Explore & Pricing pages and check browser back/forward
      await page.goto(`${BASE_URL}/pricing`, { waitUntil: "domcontentloaded" });
      await expect(page.getByRole("heading", { name: /Transparent, dignified plans/i })).toBeVisible();
      await page.goBack();
      await expect(page).toHaveURL(`${BASE_URL}/`);

      expect(consoleErrors).toEqual([]);
    });
  }

  test("robots.txt and sitemap.xml are served properly", async ({ request }) => {
    const robots = await request.get(`${BASE_URL}/robots.txt`);
    expect(robots.ok()).toBeTruthy();
    const robotsText = await robots.text();
    expect(robotsText).toContain("Disallow: /admin");
    expect(robotsText).toContain("Disallow: /discover");

    const sitemap = await request.get(`${BASE_URL}/sitemap.xml`);
    expect(sitemap.ok()).toBeTruthy();
    const sitemapXml = await sitemap.text();
    expect(sitemapXml).toContain("<urlset");
    expect(sitemapXml).toContain("/pricing");
  });

  test("Member sign-up, 7-step onboarding, Discover opposite-gender parity, Profile Privacy, Halal Chat & 3D Proposal Seal", async ({
    page,
  }) => {
    const uniqueEmail = `e2e.bride.${Date.now()}@qabiltoo.test`;
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(`${BASE_URL}/signup`, { waitUntil: "domcontentloaded" });

    // Private auth route must be noindex
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);

    await page.getByPlaceholder("+919820451109 or name@gmail.com").fill(uniqueEmail);
    const pwdInputs = page.locator('input[type="password"]');
    await pwdInputs.nth(0).fill("QabiltooWeb@2026!");
    await pwdInputs.nth(1).fill("QabiltooWeb@2026!");
    await page.getByRole("button", { name: "Continue to 7-Step Profile Setup" }).click();

    await expect(page).toHaveURL(`${BASE_URL}/onboarding`);

    // Step 1: Gender selection
    await page.getByRole("button", { name: "Bride (Female)" }).click();
    await page.getByRole("button", { name: "Continue →" }).click();

    // Step 2: Contact Phone
    await page.getByPlaceholder("+91 98204 51109").fill("+919820451109");
    await page.getByRole("button", { name: "Continue →" }).click();

    // Step 3: Basic & Location
    await page.getByPlaceholder("Your full name (masked on cards)").fill("Fatima Zahra");
    await page.getByRole("button", { name: "Continue →" }).click();

    // Step 4: Faith & Practice
    await page.getByRole("button", { name: "Continue →" }).click();

    // Step 5: Career & Family
    await page.getByPlaceholder("e.g. Pediatrician, Software Engineer").fill("Pediatrician");
    await page.getByRole("button", { name: "Continue →" }).click();

    // Step 6: Photos & Privacy
    await page.getByRole("button", { name: "Continue →" }).click();

    // Step 7: Upload Later
    await page.getByRole("button", { name: "Upload Later" }).click();

    await expect(page).toHaveURL(`${BASE_URL}/app`);
    await expect(page.getByRole("heading", { name: /Assalamu Alaikum, Fatima/i })).toBeVisible();

    // Navigate to Discover and confirm opposite-gender enforcement (Bride sees Grooms)
    await page.getByRole("button", { name: /Discover/i }).first().click();
    await expect(page).toHaveURL(`${BASE_URL}/discover`);
    await expect(page.getByText("Showing Grooms")).toBeVisible();
    await expect(page.getByText("Privacy Protected").first()).toBeVisible();
    await page.screenshot({ path: "test-results/discover-desktop.png" });

    // Send Proposal -> verify 3D Proposal Seal Celebration Overlay
    await page.getByRole("button", { name: /Interest/i }).first().click();
    await page.getByRole("button", { name: "Send Proposal" }).click();
    await expect(page.getByText(/Bismillah · Proposal Delivered/i)).toBeVisible();
    await page.screenshot({ path: "test-results/proposal-celebration.png" });
    await page.getByRole("button", { name: /Alhamdulillah/i }).click();

    // Mobile layout check on Discover & Bottom Navigation
    await page.setViewportSize({ width: 360, height: 800 });
    await expect(page.getByRole("navigation", { name: "Mobile Navigation" })).toBeVisible();
    await page.screenshot({ path: "test-results/discover-mobile-360.png" });

    // Halal Chat + Guardian-Aware Mode
    await page.getByRole("navigation", { name: "Mobile Navigation" }).getByRole("link", { name: "Chat" }).click();
    await expect(page).toHaveURL(/\/chat/);
    await expect(page.getByText(/Guardian-Aware Mode/i)).toBeVisible();
  });

  test("Footer Admin Login link opens /a3b1 with noindex and clean branding", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(`${BASE_URL}/`, { waitUntil: "domcontentloaded" });
    await page.getByRole("link", { name: "Admin Login" }).click();
    await expect(page).toHaveURL(`${BASE_URL}/a3b1`);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    await expect(page.getByRole("heading", { name: /Qabiltoo Admin Login/i })).toBeVisible();
    await expect(page.locator("body")).not.toContainText("enable_profiler");
    await expect(page.locator("body")).not.toContainText("Nikah Forever");
    await page.screenshot({ path: "test-results/admin-login.png" });
  });
});
