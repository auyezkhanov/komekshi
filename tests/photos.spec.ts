import { test, expect } from "@playwright/test";
import { uniquePhone, uniqueName, loginAndPickCity, becomeMaster } from "./helpers";

// A real 1×1 PNG: the uploader decodes and re-encodes it in the browser, so it
// has to be an actual image, not arbitrary bytes.
const PNG_1PX = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64"
);
const png = (name: string) => ({ name, mimeType: "image/png", buffer: PNG_1PX });

test("master uploads an avatar and work photos, clients see them, master can delete one", async ({ page }) => {
  const name = uniqueName("Фото Мастер");
  await loginAndPickCity(page, uniquePhone("2"));
  await becomeMaster(page, {
    name,
    categoryId: "renovation",
    priceFrom: "10000",
    priceTo: "20000",
    bio: "Мастер для проверки загрузки фото в CI.",
  });

  await page.locator('input[data-photo-kind="avatar"]').setInputFiles(png("me.png"));
  await expect(page.locator(`img[alt="${name}"]`).first()).toBeVisible();

  const workInput = page.locator('input[data-photo-kind="work"]');
  await workInput.setInputFiles(png("work-1.png"));
  await expect(page.locator('img[alt="Фото работы"]')).toHaveCount(1);
  await workInput.setInputFiles(png("work-2.png"));
  await expect(page.locator('img[alt="Фото работы"]')).toHaveCount(2);

  // Served by /photos/[id], re-encoded to JPEG in the browser, cached forever.
  const src = await page.locator('img[alt="Фото работы"]').first().getAttribute("src");
  const res = await page.request.get(src!);
  expect(res.status()).toBe(200);
  expect(res.headers()["content-type"]).toBe("image/jpeg");
  expect(res.headers()["cache-control"]).toContain("immutable");

  await page.click("text=Как видят клиенты");
  await page.waitForURL(/\/masters\/.+/);
  await expect(page.locator(`img[alt="${name}"]`)).toBeVisible();
  await expect(page.getByRole("button", { name: /Открыть фото работы/ })).toHaveCount(2);
  await page.getByRole("button", { name: "Открыть фото работы 1 из 2" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();

  await page.goto("/master/dashboard");
  await page.getByRole("button", { name: "Удалить фото" }).first().click();
  await expect(page.locator('img[alt="Фото работы"]')).toHaveCount(1);
});

test("a file that isn't an image is rejected with a readable message", async ({ page }) => {
  await loginAndPickCity(page, uniquePhone("3"));
  await becomeMaster(page, {
    name: uniqueName("Файл Мастер"),
    categoryId: "cleaning",
    priceFrom: "8000",
    priceTo: "12000",
    bio: "Мастер для проверки отказа не-картинок.",
  });

  await page
    .locator('input[data-photo-kind="avatar"]')
    .setInputFiles({ name: "notes.png", mimeType: "image/png", buffer: Buffer.from("definitely not a picture") });
  await expect(page.getByText("Не удалось прочитать фото")).toBeVisible();
});

test("transparent areas of an uploaded image come out white, not black", async ({ page }) => {
  const name = uniqueName("Прозрачный Мастер");
  await loginAndPickCity(page, uniquePhone("4"));
  await becomeMaster(page, {
    name,
    categoryId: "cleaning",
    priceFrom: "8000",
    priceTo: "12000",
    bio: "Мастер для проверки прозрачных PNG.",
  });

  // An untouched canvas is fully transparent.
  const dataUrl = await page.evaluate(() => {
    const c = document.createElement("canvas");
    c.width = 8;
    c.height = 8;
    return c.toDataURL("image/png");
  });
  await page
    .locator('input[data-photo-kind="avatar"]')
    .setInputFiles({ name: "logo.png", mimeType: "image/png", buffer: Buffer.from(dataUrl.split(",")[1], "base64") });
  const avatar = page.locator(`img[alt="${name}"]`).first();
  await expect(avatar).toBeVisible();

  const brightness = await avatar.evaluate(async (img: HTMLImageElement) => {
    await img.decode();
    const c = document.createElement("canvas");
    c.width = img.naturalWidth;
    c.height = img.naturalHeight;
    const ctx = c.getContext("2d")!;
    ctx.drawImage(img, 0, 0);
    const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
    return (r + g + b) / 3;
  });
  expect(brightness).toBeGreaterThan(240);
});
