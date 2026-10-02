import { test, expect, type Browser } from "@playwright/test";
import { uniquePhone, uniqueName, loginAndPickCity, becomeMaster } from "./helpers";

// A published task's page — not /tasks/new, which the client is still on.
const TASK_URL = /\/tasks\/(?!new)[\w-]+$/;

async function newMaster(browser: Browser, name: string, opts: { categoryId?: string; city?: string; cityLabel?: string } = {}) {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  await loginAndPickCity(page, uniquePhone("8"), opts.cityLabel);
  await becomeMaster(page, {
    name,
    categoryId: opts.categoryId ?? "furniture",
    city: opts.city,
    priceFrom: "5000",
    priceTo: "20000",
    bio: "Мастер для проверки заявок с откликами.",
  });
  return { ctx, page };
}

test("open task: masters respond with a price, chat, client picks one — only that master gets the number", async ({
  browser,
}) => {
  const task = `Собрать шкаф-купе ${uniqueName("#")}`;
  const nameA = uniqueName("Отклик А");
  const nameB = uniqueName("Отклик Б");
  const a = await newMaster(browser, nameA);
  const b = await newMaster(browser, nameB);
  // Same category, other city — must never see the task.
  const far = await newMaster(browser, uniqueName("Далёкий"), { city: "astana", cityLabel: "Астана" });

  const clientCtx = await browser.newContext();
  const client = await clientCtx.newPage();
  await loginAndPickCity(client, uniquePhone("9"));
  await client.goto("/tasks/new?category=furniture");
  await client.fill("#description", task);
  await client.fill("#budget", "15000");
  await client.click('button:has-text("Опубликовать заявку")');
  await client.waitForURL(TASK_URL);
  const taskUrl = new URL(client.url()).pathname;
  await expect(client.getByText("Ждём откликов")).toBeVisible();

  // The task reaches masters of that category and city…
  await a.page.goto("/master/dashboard");
  await a.page.getByText(task).click();
  await a.page.waitForURL(`**${taskUrl}`);
  await a.page.fill("#price", "12000");
  await a.page.fill("#pitch", "Соберу за 3 часа, свой инструмент.");
  await a.page.click('button:has-text("Откликнуться")');
  await a.page.waitForURL(/\/chat\//);
  // …without the client's phone.
  await expect(a.page.getByText("Номер откроется, если клиент выберет вас")).toBeVisible();
  await expect(a.page.locator('a[href^="tel:"]')).toHaveCount(0);

  await b.page.goto(taskUrl);
  await b.page.fill("#price", "14000");
  await b.page.fill("#pitch", "Могу завтра утром.");
  await b.page.click('button:has-text("Откликнуться")');
  await b.page.waitForURL(/\/chat\//);
  const chatB = b.page.url();

  // …but not other cities.
  await far.page.goto("/master/dashboard");
  await expect(far.page.getByText(task)).toHaveCount(0);
  const resp = await far.page.goto(taskUrl);
  expect(resp?.status()).toBe(404);

  // Client sees both offers with prices and pitches, and chats with A.
  await client.reload();
  await expect(client.getByText("12 000 ₸")).toBeVisible();
  await expect(client.getByText("14 000 ₸")).toBeVisible();
  await expect(client.getByText("Соберу за 3 часа, свой инструмент.")).toBeVisible();
  const offerA = client.locator("div.rounded-2xl", { hasText: nameA }).last();
  await offerA.getByRole("link", { name: /Чат/ }).click();
  await client.waitForURL(/\/chat\//);
  await client.fill("#chat-body", "А материалы для крепления есть?");
  await client.keyboard.press("Enter");
  await expect(client.getByText("А материалы для крепления есть?")).toBeVisible();
  await expect(client.locator("#chat-body")).toHaveValue("");

  // A sees the question (polling picks it up without a manual reload).
  await expect(a.page.getByText("А материалы для крепления есть?")).toBeVisible({ timeout: 15_000 });
  await a.page.fill("#chat-body", "Да, всё привезу.");
  await a.page.click('button[aria-label="Отправить"]');
  await expect(client.getByText("Да, всё привезу.")).toBeVisible({ timeout: 15_000 });

  // Client chooses A.
  await client.click('button:has-text("Выбрать мастера")');
  await client.waitForURL("**/bookings");
  await expect(client.getByText(nameA)).toBeVisible();

  // Now A has the number; B was not chosen and still has no number.
  await a.page.reload();
  await expect(a.page.locator('a[href^="tel:+7"]')).toBeVisible();
  await b.page.goto(chatB);
  await expect(b.page.getByText("Выбран другой мастер")).toBeVisible();
  await expect(b.page.locator('a[href^="tel:"]')).toHaveCount(0);
  await expect(b.page.getByText("переписка доступна только для чтения")).toBeVisible();

  // The task left the feed.
  await far.ctx.close();
  await b.page.goto("/master/dashboard");
  await expect(b.page.getByRole("link", { name: new RegExp(task) })).toHaveCount(0);

  for (const ctx of [a.ctx, b.ctx, clientCtx]) await ctx.close();
});

test("a stranger can't open someone else's chat", async ({ browser }) => {
  const m = await newMaster(browser, uniqueName("Чужой чат"), { categoryId: "moving" });
  const clientCtx = await browser.newContext();
  const client = await clientCtx.newPage();
  await loginAndPickCity(client, uniquePhone("9"));
  await client.goto("/tasks/new?category=moving");
  await client.fill("#description", `Перевезти диван ${uniqueName("#")}`);
  await client.click('button:has-text("Опубликовать заявку")');
  await client.waitForURL(TASK_URL);

  await m.page.goto(new URL(client.url()).pathname);
  await m.page.fill("#price", "8000");
  await m.page.fill("#pitch", "Приеду с грузчиком.");
  await m.page.click('button:has-text("Откликнуться")');
  await m.page.waitForURL(/\/chat\//);
  const chatPath = new URL(m.page.url()).pathname;

  const strangerCtx = await browser.newContext();
  const stranger = await strangerCtx.newPage();
  await loginAndPickCity(stranger, uniquePhone("9"));
  const resp = await stranger.goto(chatPath);
  expect(resp?.status()).toBe(404);

  for (const ctx of [m.ctx, clientCtx, strangerCtx]) await ctx.close();
});
