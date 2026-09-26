import { test, expect } from "@playwright/test";
import { uniquePhone, loginAndPickCity } from "./helpers";

test("phones get a tab bar that reaches both cabinets", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "mobile", "the tab bar is phone-only");
  await loginAndPickCity(page, uniquePhone("9"));

  const tabs = page.getByRole("navigation", { name: "Основная навигация" });
  await expect(tabs).toBeVisible();
  await tabs.getByRole("link", { name: "Мои заявки" }).click();
  await page.waitForURL("**/bookings");
  await expect(tabs.getByRole("link", { name: "Мои заявки" })).toHaveAttribute("aria-current", "page");

  await tabs.getByRole("link", { name: "Стать мастером" }).click();
  await page.waitForURL("**/master/onboarding");
});

test("desktop keeps navigation in the header, without the phone tab bar", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "desktop layout only");
  await loginAndPickCity(page, uniquePhone("1"));
  await expect(page.getByRole("navigation", { name: "Основная навигация" })).toBeHidden();
  await page.getByRole("banner").getByRole("link", { name: "Мои заявки" }).click();
  await page.waitForURL("**/bookings");
});

test("an unknown address shows a friendly 404", async ({ page }) => {
  const res = await page.goto("/this-page-does-not-exist");
  expect(res?.status()).toBe(404);
  await expect(page.getByText("Такой страницы нет")).toBeVisible();
});
