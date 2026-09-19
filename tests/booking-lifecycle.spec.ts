import { test, expect } from "@playwright/test";
import { uniquePhone, uniqueName, loginAndPickCity, becomeMaster } from "./helpers";

test("full booking lifecycle: request, no duplicate, accept, cancel guard, complete", async ({ browser }) => {
  const masterCtx = await browser.newContext();
  const master = await masterCtx.newPage();
  const masterName = uniqueName("Заявки Мастер");
  await loginAndPickCity(master, uniquePhone("5"));
  await becomeMaster(master, {
    name: masterName,
    categoryId: "furniture",
    priceFrom: "6000",
    priceTo: "12000",
    bio: "Мастер для проверки цикла заявок в CI.",
  });

  const clientCtx = await browser.newContext();
  const client = await clientCtx.newPage();
  await loginAndPickCity(client, uniquePhone("6"));

  await client.goto("/masters?category=furniture");
  await expect(client.getByText(masterName)).toBeVisible();
  await client.click(`text=${masterName}`);
  await client.waitForURL(/\/masters\/.+/);
  await expect(client.getByText("Пока нет отзывов", { exact: true })).toBeVisible();

  await client.click('button:has-text("Запросить услугу")');
  await client.waitForURL("**/bookings");
  await expect(client.getByText("Ждёт ответа")).toBeVisible();

  // Repeat request to the same master must not create a duplicate.
  await client.goto("/masters?category=furniture");
  await client.click(`text=${masterName}`);
  await client.click('button:has-text("Запросить услугу")');
  await client.waitForURL("**/bookings");
  await expect(client.getByText("Ждёт ответа")).toHaveCount(1);

  await master.reload();
  await expect(master.getByText("Ждёт ответа")).toBeVisible();
  await master.click('button:has-text("Принять")');
  await expect(master.getByText("Принята")).toBeVisible();

  await client.reload();
  await expect(client.getByText("Принята")).toBeVisible();
  await expect(client.getByRole("button", { name: "Отменить" })).toHaveCount(0);

  await master.click('button:has-text("Отметить выполненной")');
  await expect(master.getByText("Выполнена")).toBeVisible();

  await masterCtx.close();
  await clientCtx.close();
});

test("client can cancel a pending booking; master sees the cancellation", async ({ browser }) => {
  const masterCtx = await browser.newContext();
  const master = await masterCtx.newPage();
  const masterName = uniqueName("Отмена Мастер");
  await loginAndPickCity(master, uniquePhone("7"));
  await becomeMaster(master, {
    name: masterName,
    categoryId: "electric",
    priceFrom: "10000",
    priceTo: "20000",
    bio: "Мастер для проверки отмены заявки в CI.",
  });

  const clientCtx = await browser.newContext();
  const client = await clientCtx.newPage();
  await loginAndPickCity(client, uniquePhone("8"));
  await client.goto("/masters?category=electric");
  await client.click(`text=${masterName}`);
  await client.click('button:has-text("Запросить услугу")');
  await client.waitForURL("**/bookings");

  await client.click('button:has-text("Отменить")');
  await expect(client.getByText("Отменена")).toBeVisible();
  await expect(client.getByRole("button", { name: "Отменить" })).toHaveCount(0);

  await master.reload();
  await expect(master.getByText("Отменена")).toBeVisible();
  await expect(master.getByRole("button", { name: "Принять" })).toHaveCount(0);

  await masterCtx.close();
  await clientCtx.close();
});

test("anonymous visits to protected pages redirect to /auth", async ({ page }) => {
  await page.goto("/bookings");
  await expect(page).toHaveURL(/\/auth/);

  await page.goto("/master/dashboard");
  await expect(page).toHaveURL(/\/auth/);
});
