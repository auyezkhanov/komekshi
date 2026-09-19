import type { Page } from "@playwright/test";

// Single digit "role" keeps numbers inside the app's fixed 10-digit format
// (role + 8 random digits) while making distinct actors in the same test
// trivially non-colliding.
export function uniquePhone(role: string): string {
  const rand = Math.floor(Math.random() * 1e8)
    .toString()
    .padStart(8, "0");
  return "7" + role + rand;
}

// Local runs share a persistent dev database across repeated test runs (CI
// gets a fresh one every time), so hardcoded master names would accumulate
// duplicates and make text locators ambiguous — give each run's fixtures a
// unique name.
export function uniqueName(base: string): string {
  return `${base} ${Math.random().toString(36).slice(2, 7)}`;
}

export async function getDevCode(page: Page): Promise<string> {
  const text = await page.locator("text=/Демо-режим/").innerText();
  const match = text.match(/(\d{4})/);
  if (!match) throw new Error("dev code not found in OTP banner");
  return match[1];
}

// Signs in (or signs up) a brand-new phone via the demo OTP flow. Leaves the
// browser on /home or /onboarding/city depending on whether this phone
// already has a saved city.
export async function login(page: Page, phone: string) {
  await page.goto("/auth");
  await page.fill('input[placeholder="777 123 45 67"]', phone);
  await page.click('button:has-text("Продолжить")');
  await page.waitForSelector('[role="dialog"]');
  const code = await getDevCode(page);
  await page.keyboard.type(code);
  await page.waitForURL(/\/(home|onboarding\/city)/);
}

export async function loginAndPickCity(page: Page, phone: string, city = "Алматы") {
  await login(page, phone);
  if (page.url().includes("onboarding/city")) {
    await page.click(`text=${city}`);
    await page.click('button:has-text("Продолжить")');
    await page.waitForURL("**/home");
  }
}

export async function becomeMaster(
  page: Page,
  opts: { name: string; categoryId: string; city?: string; priceFrom: string; priceTo: string; bio: string }
) {
  await page.click("text=Начать принимать заказы");
  await page.waitForURL("**/master/onboarding");
  await page.fill("#name", opts.name);
  await page.selectOption("#categoryId", opts.categoryId);
  await page.selectOption("#city", opts.city ?? "almaty");
  await page.fill("#priceFrom", opts.priceFrom);
  await page.fill("#priceTo", opts.priceTo);
  await page.fill("#bio", opts.bio);
  await page.click('button:has-text("Начать принимать заказы")');
  await page.waitForURL("**/master/dashboard");
}
