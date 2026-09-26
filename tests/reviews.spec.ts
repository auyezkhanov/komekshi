import { test, expect } from "@playwright/test";
import { uniquePhone, uniqueName, loginAndPickCity, becomeMaster } from "./helpers";

test("review flow: form appears after completion, rating propagates everywhere", async ({ browser }) => {
  const masterCtx = await browser.newContext();
  const master = await masterCtx.newPage();
  const masterName = uniqueName("Отзыв Мастер");
  await loginAndPickCity(master, uniquePhone("9"));
  await becomeMaster(master, {
    name: masterName,
    categoryId: "childcare",
    priceFrom: "6000",
    priceTo: "10000",
    bio: "Мастер для проверки отзывов в CI.",
  });

  const clientCtx = await browser.newContext();
  const client = await clientCtx.newPage();
  await loginAndPickCity(client, uniquePhone("1"));
  await client.goto("/masters?category=childcare");
  await client.click(`text=${masterName}`);
  await expect(client.getByText("Пока нет отзывов", { exact: true })).toBeVisible();
  await client.click('button:has-text("Запросить услугу")');
  await client.waitForURL("**/bookings");

  await master.reload();
  await master.click('button:has-text("Принять")');
  await expect(master.getByText("Принята")).toBeVisible();
  await master.click('button:has-text("Отметить выполненной")');
  await expect(master.getByText("Выполнена")).toBeVisible();

  await client.goto("/bookings");
  await expect(client.locator('[aria-label="Оценка 5 из 5"]')).toBeVisible();
  await client.click('[aria-label="Оценка 5 из 5"]');
  const comment = `Отзыв из автотеста CI ${Math.random().toString(36).slice(2, 7)}.`;
  await client.fill('textarea[name="comment"]', comment);
  await client.click('button:has-text("Оставить отзыв")');
  // The button's own label flips to "Отправляем..." while pending, so
  // matching on its old name would report "gone" before the save actually
  // finishes — wait for the whole form (including the textarea) to unmount.
  await expect(client.locator('textarea[name="comment"]')).toHaveCount(0);

  await client.goto("/masters?category=childcare");
  // Scope to this master's own card — the rating text alone isn't unique against
  // masters left over from previous local runs against the shared dev DB.
  await expect(client.locator("a", { hasText: masterName })).toContainText(/5\.0\s*·\s*1 отзыв/);

  await client.click(`text=${masterName}`);
  await expect(client.getByText(comment)).toBeVisible();

  await master.reload();
  await expect(master.getByText("· 1 отзыв")).toBeVisible();

  await masterCtx.close();
  await clientCtx.close();
});
