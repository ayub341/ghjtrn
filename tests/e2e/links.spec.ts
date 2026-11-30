import { test, expect } from "@playwright/test";
import { register } from "./helpers";

/** Обходит страницы сайта и проверяет, что ни одна внутренняя ссылка не ведёт в никуда. */
async function crawl(page: import("@playwright/test").Page, start: string[]) {
  const seen = new Set<string>();
  const queue = [...start];
  const broken: string[] = [];
  while (queue.length && seen.size < 80) {
    const url = queue.shift()!;
    if (seen.has(url)) continue;
    seen.add(url);
    const res = await page.goto(url);
    const status = res?.status() ?? 0;
    if (status >= 400) { broken.push(`${url} → ${status}`); continue; }
    const hrefs = await page.locator("a[href^='/']").evaluateAll((els) => els.map((e) => e.getAttribute("href")!));
    for (const h of hrefs) {
      const clean = h.split("#")[0];
      if (clean && !seen.has(clean) && !clean.startsWith("/reset-password/")) queue.push(clean);
    }
  }
  return { seen, broken };
}

test("гость: все внутренние ссылки открываются", async ({ page }) => {
  const { seen, broken } = await crawl(page, ["/"]);
  expect(broken).toEqual([]);
  expect(seen.size).toBeGreaterThan(20);
});

test("пользователь с бронью: все внутренние ссылки открываются", async ({ page }) => {
  await register(page);
  await page.goto("/booking/baku-gabala");
  await page.getByLabel("Телефон").fill("+7 700 000 11 22");
  await page.getByRole("checkbox", { name: /Принимаю/ }).check();
  await page.getByRole("button", { name: "Оплатить и забронировать" }).click();
  await expect(page).toHaveURL(/confirmation/);
  const { broken } = await crawl(page, ["/account", "/account/favorites", "/account/profile", new URL(page.url()).pathname]);
  expect(broken).toEqual([]);
});
