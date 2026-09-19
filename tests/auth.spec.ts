import { test, expect } from "@playwright/test";
import { uniquePhone, getDevCode } from "./helpers";

test("welcome page offers both entry points", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("Войти в аккаунт")).toBeVisible();
  await expect(page.getByText("Продолжить как гость")).toBeVisible();
});

test("guest can pick a city and browse the catalog without logging in", async ({ page }) => {
  await page.goto("/");
  await page.click("text=Продолжить как гость");
  await page.waitForURL("**/onboarding/city");
  await page.click("text=Алматы");
  await page.click('button:has-text("Продолжить")');
  await page.waitForURL("**/home");

  // Not logged in — must not see the master-signup CTA.
  await expect(page.getByText("Начать принимать заказы")).toHaveCount(0);

  await page.click("text=Клининг, уборка");
  await expect(page).toHaveURL(/category=cleaning/);
});

test("wrong code errors, 5 attempts block, a new code recovers", async ({ page }) => {
  const phone = uniquePhone("4");
  await page.goto("/auth");
  await page.fill('input[placeholder="777 123 45 67"]', phone);
  await page.click('button:has-text("Продолжить")');
  await page.waitForSelector('[role="dialog"]');

  await page.keyboard.type("0000");
  await expect(page.getByText("Неверный код")).toBeVisible();

  for (let i = 0; i < 4; i++) {
    await page.keyboard.type("0000");
    await page.waitForFunction(
      () => !document.querySelector('input[aria-label^="Цифра"]')?.hasAttribute("disabled")
    );
  }
  await expect(page.getByText("Слишком много неверных попыток")).toBeVisible();

  await page.click('button:has-text("Получить новый код")');
  await page.waitForSelector("text=/Демо-режим/");
  const freshCode = await getDevCode(page);
  await page.keyboard.type(freshCode);
  await expect(page).toHaveURL(/onboarding\/city/);
});
