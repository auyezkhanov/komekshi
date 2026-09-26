import { test, expect } from "@playwright/test";
import { uniquePhone, uniqueName, loginAndPickCity, becomeMaster } from "./helpers";

test("catalog shows only the viewer's city; changing city brings other masters in", async ({ browser }) => {
  const masterName = uniqueName("Астана Мастер");
  const masterCtx = await browser.newContext();
  const master = await masterCtx.newPage();
  await loginAndPickCity(master, uniquePhone("4"), "Астана");
  await becomeMaster(master, {
    name: masterName,
    categoryId: "appliances",
    city: "astana",
    priceFrom: "15000",
    priceTo: "30000",
    bio: "Мастер из Астаны для проверки фильтра по городу.",
  });

  const clientCtx = await browser.newContext();
  const client = await clientCtx.newPage();
  await loginAndPickCity(client, uniquePhone("5"), "Алматы");
  await client.goto("/masters?category=appliances");
  await expect(client.getByText(masterName)).toHaveCount(0);

  await client.getByRole("link", { name: "сменить" }).click();
  await client.waitForURL(/onboarding\/city/);
  await client.click("text=Астана");
  await client.click('button:has-text("Продолжить")');
  await client.waitForURL("**/home");

  await client.goto("/masters?category=appliances");
  await expect(client.getByText(masterName)).toBeVisible();

  await masterCtx.close();
  await clientCtx.close();
});

test("the client's task description reaches the master", async ({ browser }) => {
  const masterName = uniqueName("Задача Мастер");
  const task = `Заменить смеситель на кухне ${uniqueName("#")}`;

  const masterCtx = await browser.newContext();
  const master = await masterCtx.newPage();
  await loginAndPickCity(master, uniquePhone("6"));
  await becomeMaster(master, {
    name: masterName,
    categoryId: "plumbing",
    priceFrom: "9000",
    priceTo: "18000",
    bio: "Мастер для проверки описания задачи в заявке.",
  });

  const clientCtx = await browser.newContext();
  const client = await clientCtx.newPage();
  await loginAndPickCity(client, uniquePhone("7"));
  await client.goto("/masters?category=plumbing");
  await client.click(`text=${masterName}`);
  await client.waitForURL(/\/masters\/.+/);
  await client.fill("#note", task);
  await client.click('button:has-text("Запросить услугу")');
  await client.waitForURL("**/bookings");
  await expect(client.getByText(task)).toBeVisible();

  await master.reload();
  await expect(master.getByText(task)).toBeVisible();
  // Calling the client is one tap for the master.
  await expect(master.locator('a[href^="tel:+7"]')).toBeVisible();

  await masterCtx.close();
  await clientCtx.close();
});

test("a task added on a repeat request isn't lost", async ({ browser }) => {
  const masterName = uniqueName("Повтор Мастер");
  const masterCtx = await browser.newContext();
  const master = await masterCtx.newPage();
  await loginAndPickCity(master, uniquePhone("3"));
  await becomeMaster(master, {
    name: masterName,
    categoryId: "electric",
    priceFrom: "10000",
    priceTo: "20000",
    bio: "Мастер для проверки повторной заявки с описанием.",
  });

  const clientCtx = await browser.newContext();
  const client = await clientCtx.newPage();
  await loginAndPickCity(client, uniquePhone("2"));
  await client.goto("/masters?category=electric");
  await client.click(`text=${masterName}`);
  await client.waitForURL(/\/masters\/.+/);
  const profileUrl = client.url();
  await client.click('button:has-text("Запросить услугу")'); // first time: no description
  await client.waitForURL("**/bookings");

  const task = `Установить розетки ${uniqueName("#")}`;
  await client.goto(profileUrl);
  await client.fill("#note", task);
  await client.click('button:has-text("Запросить услугу")');
  await client.waitForURL("**/bookings");
  await expect(client.getByText("Ждёт ответа")).toHaveCount(1);
  await expect(client.getByText(task)).toBeVisible();

  await master.reload();
  await expect(master.getByText(task)).toBeVisible();

  await masterCtx.close();
  await clientCtx.close();
});
