import { test, expect } from "@playwright/test";
import { money, register } from "./helpers";

test("полный путь: тур → вход → оформление → подтверждение → кабинет", async ({ page }) => {
  // Начинаем без аккаунта: «Забронировать» отправляет на вход и возвращает обратно
  await page.goto("/tours");
  await page.getByRole("link", { name: "Забронировать: Тбилиси и Кахетия" }).click();
  await expect(page).toHaveURL(/\/tours\/tbilisi-kakheti#booking/);
  await page.getByLabel("Взрослые").selectOption("2");
  await page.getByLabel("Дети 2–11 лет").selectOption("1");
  await page.getByRole("button", { name: "Забронировать" }).click();
  await expect(page).toHaveURL(/\/login\?next=%2Fbooking%2Ftbilisi-kakheti/);

  await page.getByRole("link", { name: "Зарегистрироваться" }).click();
  const email = `book.${Date.now()}@example.com`;
  await page.getByLabel("Имя").fill("Алия Сериккызы");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Пароль", { exact: true }).fill("travel2026");
  await page.getByLabel("Повторите пароль").fill("travel2026");
  await page.getByRole("checkbox", { name: /Принимаю/ }).check();
  await page.getByRole("button", { name: "Создать аккаунт" }).click();

  // После регистрации — сразу оформление с сохранёнными параметрами
  await expect(page).toHaveURL(/\/booking\/tbilisi-kakheti\?/);
  await expect(page.getByLabel("Имя и фамилия")).toHaveValue("Алия Сериккызы");
  await expect(page.getByLabel("Email")).toHaveValue(email);
  const total = page.getByTestId("checkout-total");
  expect(money(await total.textContent())).toBe(239_000 * 2 + 239_000 * 0.7);

  // Ошибки проверки
  await page.getByLabel("Телефон").fill("123");
  await page.getByRole("button", { name: "Оплатить и забронировать" }).click();
  await expect(page.getByText("Телефон в формате +7 700 123 45 67")).toBeVisible();
  await expect(page.getByText("Подтвердите согласие с условиями")).toBeVisible();

  await page.getByLabel("Телефон").fill("+7 701 222 33 44");
  await page.getByLabel("Пожелания").fill("Номер с видом на город");
  await page.getByRole("checkbox", { name: /Принимаю/ }).check();
  await page.getByRole("button", { name: "Оплатить и забронировать" }).click();

  await expect(page).toHaveURL(/\/booking\/confirmation\/TR-/);
  await expect(page.getByRole("heading", { name: "Поездка забронирована" })).toBeVisible();
  await expect(page.getByText(`Мы отправили подтверждение на ${email}`)).toBeVisible();
  const code = (await page.getByTestId("booking-code").textContent())!;
  expect(code).toMatch(/^TR-[A-Z0-9]{6}$/);
  await expect(page.getByText("оплачено", { exact: true })).toBeVisible();
  expect(money(await page.getByTestId("booking-total").textContent())).toBe(645_300);

  // Письмо-подтверждение в учебной почте
  await page.goto(`/mailbox?email=${encodeURIComponent(email)}`);
  await expect(page.getByRole("heading", { name: `Бронь ${code}: Тбилиси и Кахетия` })).toBeVisible();

  // Кабинет: изменить даты и отменить
  await page.goto("/account");
  const item = page.getByTestId("booking-item").filter({ hasText: code });
  await expect(item.getByTestId("booking-status")).toHaveText("оплачено");
  const datesBefore = await item.locator("p.text-muted").first().textContent();
  await item.getByRole("button", { name: "Изменить даты" }).click();
  const select = item.getByLabel("Новая дата вылета");
  const options = await select.locator("option").evaluateAll((els) => els.map((e) => (e as HTMLOptionElement).value));
  await select.selectOption(options[options.length - 1]);
  await item.getByRole("button", { name: "Сохранить" }).click();
  await expect(item.getByText("Даты изменены, письмо отправлено")).toBeVisible();
  await expect(item.locator("p.text-muted").first()).not.toHaveText(datesBefore!);

  await item.getByRole("button", { name: "Отменить" }).click();
  await item.getByRole("button", { name: "Да, отменить" }).click();
  await expect(item.getByTestId("booking-status")).toHaveText("отменена");
  await expect(item.getByRole("button", { name: "Изменить даты" })).toHaveCount(0);

  await page.goto(`/booking/confirmation/${code}`);
  await expect(page.getByRole("heading", { name: "Бронь отменена" })).toBeVisible();
  await expect(page.getByText("возвращено")).toBeVisible();
});

test("оплата позже и учебная оплата из кабинета", async ({ page }) => {
  await register(page);
  await page.goto("/booking/kolsai-charyn?adults=1");
  await page.getByLabel("Телефон").fill("+7 700 000 11 22");
  await page.getByText("Оплатить позже").click();
  await page.getByRole("checkbox", { name: /Принимаю/ }).check();
  await page.getByRole("button", { name: "Забронировать", exact: true }).click();
  await expect(page.getByText("ожидает оплаты")).toBeVisible();
  expect(money(await page.getByTestId("booking-total").textContent())).toBe(99_000);

  await page.getByRole("link", { name: "Открыть кабинет →" }).click();
  const item = page.getByTestId("booking-item").first();
  await expect(item.getByTestId("booking-status")).toHaveText("ожидает оплаты");
  await item.getByRole("button", { name: "Оплатить (учебная оплата)" }).click();
  await expect(item.getByTestId("booking-status")).toHaveText("оплачено");
});

test("чужую бронь посмотреть нельзя", async ({ page, browser }) => {
  await register(page);
  await page.goto("/booking/baku-city-coast");
  await page.getByLabel("Телефон").fill("+7 700 000 11 22");
  await page.getByRole("checkbox", { name: /Принимаю/ }).check();
  await page.getByRole("button", { name: "Оплатить и забронировать" }).click();
  await expect(page).toHaveURL(/confirmation/);
  const url = page.url();

  const other = await browser.newPage();
  await register(other);
  const res = await other.goto(url);
  expect(res?.status()).toBe(404);
  await other.close();
});

test("избранное: без входа — на вход, после входа — сохраняется", async ({ page }) => {
  await page.goto("/tours");
  await page.getByRole("button", { name: "Добавить «Дубай: неделя у моря» в избранное" }).click();
  await expect(page).toHaveURL(/\/login\?next=%2Ftours/);

  await register(page);
  await page.goto("/tours");
  await page.getByRole("button", { name: "Добавить «Дубай: неделя у моря» в избранное" }).click();
  // Ждём ответа сервера: пока запрос идёт, кнопка заблокирована
  await expect(page.getByRole("button", { name: "Убрать «Дубай: неделя у моря» из избранного" })).toBeEnabled();
  await page.goto("/tours/samarkand-bukhara");
  await page.getByRole("button", { name: "Добавить «Самарканд и Бухара» в избранное" }).click();
  await expect(page.getByRole("button", { name: "Убрать «Самарканд и Бухара» из избранного" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("button", { name: "Убрать «Самарканд и Бухара» из избранного" })).toBeEnabled();

  await page.goto("/account/favorites");
  await expect(page.getByRole("heading", { name: "Избранное · 2" })).toBeVisible();
  await page.getByRole("button", { name: "Убрать «Самарканд и Бухара» из избранного" }).click();
  // Карточка исчезает из списка сразу после ответа сервера
  await expect(page.getByRole("heading", { name: "Избранное · 1" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("heading", { name: "Избранное · 1" })).toBeVisible();
});

test("обратная связь на странице «О сервисе»", async ({ page }) => {
  await page.goto("/about");
  await page.getByRole("button", { name: "Отправить" }).click();
  await expect(page.getByText("Укажите имя (от 2 символов)")).toBeVisible();
  await page.getByLabel("Имя").fill("Ерлан");
  await page.getByLabel("Email").fill("erlan@example.com");
  await page.getByLabel("Сообщение").fill("Добавьте, пожалуйста, туры в Шымкент и Туркестан.");
  await page.getByRole("button", { name: "Отправить" }).click();
  await expect(page.getByText("Спасибо! Мы ответим")).toBeVisible();
});
