import { test, expect } from "@playwright/test";
import { isAbortedPrefetch, register } from "./helpers";

const PAGES = ["/", "/tours", "/tours/dubai-sea-week", "/destinations", "/destinations/almaty", "/about", "/terms", "/login", "/register", "/forgot-password", "/mailbox"];
const SIZES = [
  { name: "смартфон", width: 375, height: 812 },
  { name: "планшет", width: 768, height: 1024 },
  { name: "ноутбук", width: 1280, height: 800 },
];

for (const size of SIZES) {
  test(`без горизонтальной прокрутки и ошибок: ${size.name} ${size.width}px`, async ({ page }) => {
    await page.setViewportSize({ width: size.width, height: size.height });
    const errors: string[] = [];
    page.on("pageerror", (e) => !isAbortedPrefetch(e.message) && errors.push(e.message));
    page.on("console", (m) => m.type() === "error" && !isAbortedPrefetch(m.text()) && errors.push(m.text()));
    for (const path of PAGES) {
      await page.goto(path);
      await page.waitForLoadState("networkidle"); // см. devices.spec.ts: не обрываем фоновую подгрузку
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, `${path}: горизонтальная прокрутка`).toBeLessThanOrEqual(0);
    }
    expect(errors).toEqual([]);
  });
}

test("мобильное меню открывается и ведёт на страницы", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await expect(page.getByRole("navigation", { name: "Основное меню" })).toBeHidden();
  await page.getByRole("button", { name: "Открыть меню" }).click();
  const menu = page.getByRole("dialog", { name: "Меню" });
  await expect(menu).toBeVisible();
  await menu.getByRole("link", { name: "Направления" }).click();
  await expect(page).toHaveURL("/destinations");
  await expect(menu).toBeHidden();
  await page.getByRole("button", { name: "Открыть меню" }).click();
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
});

test("фильтры на телефоне свёрнуты и раскрываются", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/tours");
  await expect(page.getByRole("button", { name: "Применить" })).toBeHidden();
  await page.getByText("Показать", { exact: true }).click();
  await expect(page.getByRole("button", { name: "Применить" })).toBeVisible();
});

test("закрытые страницы на телефоне: кабинет, оформление, подтверждение", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await register(page);
  const check = async (path: string) => {
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, `${path}: горизонтальная прокрутка`).toBeLessThanOrEqual(0);
  };
  await page.goto("/booking/samarkand-bukhara");
  await check("/booking");
  await page.getByLabel("Телефон").fill("+7 700 000 11 22");
  await page.getByRole("checkbox", { name: /Принимаю/ }).check();
  await page.getByRole("button", { name: "Оплатить и забронировать" }).click();
  await expect(page).toHaveURL(/confirmation/);
  await check("/booking/confirmation");
  for (const path of ["/account", "/account/favorites", "/account/profile", "/mailbox"]) {
    await page.goto(path);
    await check(path);
  }
});
