import { test, expect, type Page } from "@playwright/test";
import { isAbortedPrefetch, register } from "./helpers";

/**
 * Матрица устройств: телефоны iPhone и Android, iPad, ноутбуки и большие мониторы,
 * в портретной и альбомной ориентации. Для каждой страницы проверяем:
 * - нет горизонтальной прокрутки;
 * - ни один видимый элемент не вылезает за правый край экрана;
 * - навигация доступна (меню-«бургер» на узких экранах или ссылки в шапке).
 */
const DEVICES = [
  { name: "iPhone SE", width: 375, height: 667, mobile: true },
  { name: "iPhone 15 Pro", width: 393, height: 852, mobile: true },
  { name: "iPhone 15 Pro Max", width: 430, height: 932, mobile: true },
  { name: "iPhone альбомная", width: 852, height: 393, mobile: true },
  { name: "Android Pixel 7", width: 412, height: 915, mobile: true },
  { name: "Android Galaxy S20", width: 360, height: 800, mobile: true },
  { name: "Android альбомная", width: 915, height: 412, mobile: true },
  { name: "iPad mini", width: 768, height: 1024, mobile: true },
  { name: "iPad Air", width: 820, height: 1180, mobile: true },
  { name: "iPad Air альбомная", width: 1180, height: 820, mobile: true },
  { name: "iPad Pro 12.9", width: 1024, height: 1366, mobile: true },
  { name: "iPad Pro альбомная", width: 1366, height: 1024, mobile: true },
  { name: "Ноутбук", width: 1366, height: 768, mobile: false },
  { name: "Монитор Full HD", width: 1920, height: 1080, mobile: false },
  { name: "Монитор 2K", width: 2560, height: 1440, mobile: false },
];

const PUBLIC = ["/", "/tours", "/tours/tbilisi-kakheti", "/destinations", "/destinations/dubai", "/hotels", "/hotels/jumeirah-beach", "/offers", "/credits", "/about", "/login", "/register", "/forgot-password", "/terms", "/mailbox"];
const PRIVATE = ["/booking/antalya-family", "/account", "/account/favorites", "/account/profile"];

async function audit(page: Page, path: string, label: string) {
  const res = await page.goto(path);
  expect(res?.status(), `${label} ${path}: код ответа`).toBeLessThan(400);
  // Ждём, пока Next.js закончит фоновую подгрузку ссылок: иначе следующий переход её
  // обрывает, и Safari (WebKit) пишет прерванные запросы в консоль как ошибки
  await page.waitForLoadState("networkidle");
  const problems = await page.evaluate(() => {
    const out: string[] = [];
    const vw = document.documentElement.clientWidth;
    if (document.documentElement.scrollWidth > vw) out.push(`scrollWidth ${document.documentElement.scrollWidth} > ${vw}`);
    for (const el of Array.from(document.querySelectorAll("body *"))) {
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) continue;
      const style = getComputedStyle(el);
      if (style.visibility === "hidden" || style.display === "none") continue;
      // элементы внутри контейнеров с прокруткой/обрезкой (чипы, вкладки) допустимы
      let clipped = false;
      for (let p = el.parentElement; p; p = p.parentElement) {
        const s = getComputedStyle(p);
        if (["auto", "scroll", "hidden", "clip"].includes(s.overflowX)) { clipped = true; break; }
      }
      if (!clipped && r.right > vw + 1) out.push(`${el.tagName.toLowerCase()}.${(el.className || "").toString().slice(0, 40)} right=${Math.round(r.right)}`);
    }
    return out.slice(0, 5);
  });
  expect(problems, `${label} ${path}`).toEqual([]);
  // Навигация: на узком экране — кнопка меню, на широком — ссылки шапки
  const burger = page.getByRole("button", { name: "Открыть меню" });
  const nav = page.getByRole("navigation", { name: "Основное меню" });
  if (!["/login", "/register", "/forgot-password"].includes(path)) {
    expect((await burger.isVisible()) || (await nav.isVisible()), `${label} ${path}: нет навигации`).toBe(true);
  }
}

for (const d of DEVICES) {
  test(`устройство: ${d.name} ${d.width}×${d.height}`, async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: d.width, height: d.height }, isMobile: d.mobile, hasTouch: d.mobile, locale: "ru-RU" });
    const page = await context.newPage();
    const errors: string[] = [];
    page.on("pageerror", (e) => !isAbortedPrefetch(e.message) && errors.push(e.message));
    page.on("console", (m) => m.type() === "error" && !isAbortedPrefetch(m.text()) && errors.push(m.text()));
    for (const p of PUBLIC) await audit(page, p, d.name);
    await register(page);
    for (const p of PRIVATE) await audit(page, p, d.name);
    expect(errors, `${d.name}: ошибки в консоли браузера`).toEqual([]);
    await context.close();
  });
}
