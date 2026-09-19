import { test, expect } from "@playwright/test";
import { uniquePhone, uniqueName, loginAndPickCity, becomeMaster } from "./helpers";

test("master can complete onboarding and cannot create a second profile", async ({ page }) => {
  const phone = uniquePhone("2");
  const name = uniqueName("CI Мастер");
  await loginAndPickCity(page, phone);
  await expect(page.getByText("Начать принимать заказы")).toBeVisible();

  await becomeMaster(page, {
    name,
    categoryId: "cleaning",
    priceFrom: "8000",
    priceTo: "16000",
    bio: "Профиль, созданный автотестом CI.",
  });
  // The dashboard's <h1> and Next's route-announcer live region can both
  // contain this text after navigation — scope to the heading role.
  await expect(page.getByRole("heading", { name })).toBeVisible();

  // Re-visiting onboarding with an existing profile bounces back — can't
  // double-create.
  await page.goto("/master/onboarding");
  await expect(page).toHaveURL(/master\/dashboard/);
});

test("a second master does not see the first master's bookings", async ({ page }) => {
  const phone = uniquePhone("3");
  await loginAndPickCity(page, phone);
  await becomeMaster(page, {
    name: uniqueName("Изолированный Мастер"),
    categoryId: "plumbing",
    priceFrom: "9000",
    priceTo: "17000",
    bio: "Проверка изоляции данных между мастерами в CI.",
  });
  await expect(page.getByText("Пока нет новых заявок")).toBeVisible();
});
