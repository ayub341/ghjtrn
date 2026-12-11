import { test, expect } from "@playwright/test";
import { money } from "./helpers";

test("главная: поиск ведёт в каталог с параметрами", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Туры с вылетом из Алматы" })).toBeVisible();
  await expect(page.locator('section[aria-labelledby="popular-title"] a[href^="/destinations/"]')).toHaveCount(6);
  await page.getByLabel("Куда").fill("Стамбул");
  await page.getByLabel("Путешественники").selectOption("3");
  await page.getByRole("button", { name: "Найти туры" }).click();
  await expect(page).toHaveURL(/\/tours\?.*q=%D0%A1/);
  await expect(page.getByText(/Подобрано под ваш запрос: «Стамбул»/)).toBeVisible();
  const cards = page.getByTestId("tour-card");
  await expect(cards).toHaveCount(2);
  for (const title of await cards.locator("h3").allTextContents()) expect(title).toContain("Стамбул");
});

test("главная: чип типа отдыха фильтрует каталог", async ({ page }) => {
  await page.goto("/");
  await page.getByText("Пляжный отдых", { exact: true }).click();
  await page.getByRole("button", { name: "Найти туры" }).click();
  const types = await page.getByTestId("tour-card").locator("p").filter({ hasText: /отдых|тур|природа|Экскурс/ }).allTextContents();
  expect(types.length).toBeGreaterThan(0);
  expect(new Set(types)).toEqual(new Set(["Пляжный отдых"]));
});

test("каталог: фильтры, сортировка и пустой результат", async ({ page }) => {
  await page.goto("/tours");
  const count = page.getByTestId("result-count");
  await expect(count).toHaveText("Найдено вариантов: 14");

  await page.getByLabel("Пляжный отдых").check();
  await page.getByLabel("Горы и природа").check();
  await page.getByRole("button", { name: "Применить" }).click();
  await expect(count).toHaveText("Найдено вариантов: 7");

  await page.getByLabel("Бюджет, ₸").fill("200000");
  await page.getByRole("button", { name: "Применить" }).click();
  await expect(count).toHaveText("Найдено вариантов: 3");

  // Сортировка применяется сразу при выборе (нужен загруженный JavaScript)
  await page.waitForLoadState("networkidle");
  await page.getByLabel("Сортировка").selectOption("price-asc");
  await expect(page).toHaveURL(/sort=price-asc/);
  const prices = (await page.getByTestId("tour-card").locator("p.font-display").allTextContents()).map(money);
  expect(prices).toEqual([...prices].sort((a, b) => a - b));
  expect(prices.every((p) => p <= 200000)).toBe(true);

  await page.getByLabel("Длительность").selectOption("long");
  await page.getByRole("button", { name: "Применить" }).click();
  await expect(page.getByRole("heading", { name: "Ничего не нашлось" })).toBeVisible();
  await page.getByRole("link", { name: "Сбросить фильтры" }).click();
  await expect(count).toHaveText("Найдено вариантов: 14");
});

test("страница тура: итог пересчитывается при смене состава", async ({ page }) => {
  await page.goto("/tours/istanbul-weekend");
  await expect(page.getByRole("heading", { level: 1, name: "Стамбул: выходные на двоих" })).toBeVisible();
  const total = page.getByTestId("starter-total");
  expect(money(await total.textContent())).toBe(578_000);
  await page.getByLabel("Взрослые").selectOption("3");
  await page.getByLabel("Дети 2–11 лет").selectOption("1");
  await expect(total).toHaveText(/1\s069\s300/); // 289 000 × 3 + 289 000 × 0,7
});

test("направления: список и страница направления с турами", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Все направления →" }).click();
  await expect(page).toHaveURL("/destinations");
  await expect(page.locator('main a[href^="/destinations/"]')).toHaveCount(8);
  await page.getByRole("link", { name: /Тбилиси/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Тбилиси" })).toBeVisible();
  await expect(page.getByTestId("tour-card")).toHaveCount(2);
});

test("несуществующая страница — 404", async ({ page }) => {
  const res = await page.goto("/tours/not-a-tour");
  expect(res?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "Эта тропа никуда не ведёт" })).toBeVisible();
});

test("дата и состав из поиска доходят до страницы тура", async ({ page }) => {
  // Выбираем дату через месяц от сегодняшнего дня
  const d = new Date(Date.now() + 30 * 86_400_000).toISOString().slice(0, 10);
  await page.goto(`/tours?q=${encodeURIComponent("Тбилиси")}&date=${d}&adults=3`);
  const card = page.getByTestId("tour-card").first();
  await expect(card.getByRole("link", { name: /Забронировать/ })).toHaveAttribute("href", new RegExp(`date=${d}&adults=3#booking$`));
  await card.getByRole("link", { name: /Забронировать/ }).click();
  await expect(page.getByLabel("Взрослые")).toHaveValue("3");
  const chosen = await page.getByLabel("Дата вылета").inputValue();
  expect(chosen >= d).toBe(true); // ближайший вылет не раньше выбранной даты
});
