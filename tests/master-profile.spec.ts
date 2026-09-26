import { test, expect } from "@playwright/test";
import { uniquePhone, uniqueName, loginAndPickCity, becomeMaster } from "./helpers";

test("master edits the profile; a validation error keeps what was typed", async ({ page }) => {
  const name = uniqueName("Правка Мастер");
  await loginAndPickCity(page, uniquePhone("8"));
  await becomeMaster(page, {
    name,
    categoryId: "furniture",
    priceFrom: "6000",
    priceTo: "12000",
    bio: "Мастер для проверки редактирования анкеты.",
  });

  await page.click("text=Редактировать");
  await page.waitForURL("**/master/edit");
  await expect(page.locator("#name")).toHaveValue(name);

  // "от" above "до" is rejected server-side. React 19 resets <form action>
  // forms after submit, so this also guards against wiping the inputs.
  await page.fill("#priceFrom", "20000");
  await page.fill("#priceTo", "10000");
  await page.click('button:has-text("Сохранить изменения")');
  await expect(page.getByText("Цена «от» не может быть больше цены «до»")).toBeVisible();
  await expect(page.locator("#name")).toHaveValue(name);
  await expect(page.locator("#priceFrom")).toHaveValue("20000");

  await page.fill("#priceTo", "30000");
  await page.click('button:has-text("Сохранить изменения")');
  await page.waitForURL("**/master/dashboard");
  await expect(page.getByText("20 000 ₸ – 30 000 ₸")).toBeVisible();
});
