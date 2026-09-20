import { test, expect } from "@playwright/test";
import { uniquePhone, uniqueName, loginAndPickCity, becomeMaster } from "./helpers";

test("price filter narrows the catalog; resetting shows everyone again", async ({ browser }) => {
  const cheapName = uniqueName("Бюджет Мастер");
  const cheapCtx = await browser.newContext();
  const cheap = await cheapCtx.newPage();
  await loginAndPickCity(cheap, uniquePhone("2"));
  await becomeMaster(cheap, {
    name: cheapName,
    categoryId: "appliances",
    priceFrom: "5000",
    priceTo: "9000",
    bio: "Дешёвые услуги для проверки фильтра цены.",
  });

  const expensiveName = uniqueName("Премиум Мастер");
  const expensiveCtx = await browser.newContext();
  const expensive = await expensiveCtx.newPage();
  await loginAndPickCity(expensive, uniquePhone("3"));
  await becomeMaster(expensive, {
    name: expensiveName,
    categoryId: "appliances",
    priceFrom: "20000",
    priceTo: "30000",
    bio: "Премиальные услуги для проверки фильтра цены.",
  });

  const viewer = await (await browser.newContext()).newPage();
  await viewer.goto("/masters?category=appliances");
  await expect(viewer.getByText(cheapName)).toBeVisible();
  await expect(viewer.getByText(expensiveName)).toBeVisible();

  await viewer.selectOption("#maxPrice", "8000");
  await viewer.click('button:has-text("Показать")');
  await viewer.waitForURL(/maxPrice=8000/);
  await expect(viewer.getByText(cheapName)).toBeVisible();
  await expect(viewer.getByText(expensiveName)).toHaveCount(0);

  await viewer.goto("/masters?category=appliances");
  await expect(viewer.getByText(cheapName)).toBeVisible();
  await expect(viewer.getByText(expensiveName)).toBeVisible();

  await cheapCtx.close();
  await expensiveCtx.close();
});

test("rating filter excludes masters with no reviews yet, empty state offers a reset", async ({ browser }) => {
  const masterCtx = await browser.newContext();
  const master = await masterCtx.newPage();
  const masterName = uniqueName("Без Отзывов");
  await loginAndPickCity(master, uniquePhone("9"));
  await becomeMaster(master, {
    name: masterName,
    categoryId: "childcare",
    priceFrom: "6000",
    priceTo: "10000",
    bio: "Мастер без отзывов для проверки фильтра рейтинга.",
  });

  const viewer = await (await browser.newContext()).newPage();
  await viewer.goto("/masters?category=childcare&minRating=4");
  await expect(viewer.getByText(masterName)).toHaveCount(0);

  // A combination nothing in this category can satisfy — forces the empty state.
  await viewer.goto("/masters?category=childcare&maxPrice=1&minRating=5");
  await expect(viewer.getByText("сбросить фильтры")).toBeVisible();

  await masterCtx.close();
});
