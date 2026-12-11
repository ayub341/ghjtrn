import { expect, type Page } from "@playwright/test";

let counter = 0;
export function uniqueEmail(prefix = "user") {
  return `${prefix}.${Date.now()}.${counter++}@example.com`;
}

export async function register(page: Page, opts: { name?: string; email?: string; password?: string } = {}) {
  const email = opts.email ?? uniqueEmail();
  const password = opts.password ?? "travel2026";
  await page.goto("/register");
  await page.getByLabel("Имя").fill(opts.name ?? "Айгерим Тестова");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Пароль", { exact: true }).fill(password);
  await page.getByLabel("Повторите пароль").fill(password);
  await page.getByRole("checkbox", { name: /Принимаю/ }).check();
  await page.getByRole("button", { name: "Создать аккаунт" }).click();
  await expect(page).toHaveURL(/\/account$/);
  return { email, password };
}

export async function login(page: Page, email: string, password: string) {
  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Пароль", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Войти", exact: true }).click();
}

export async function logout(page: Page) {
  await page.goto("/account");
  await page.getByRole("button", { name: "Выйти" }).click();
  await expect(page).toHaveURL("/");
}

/** Число из строки «578 000 ₸». */
export function money(text: string | null): number {
  return Number((text ?? "").replace(/[^\d]/g, ""));
}

/**
 * Сообщения консоли, которые означают только прерванную фоновую подгрузку ссылок Next.js
 * (prefetch): тест перешёл на другую страницу раньше, чем подгрузка закончилась.
 * Next.js сам откатывается на обычную навигацию, пользователь ничего не замечает.
 * Chromium такие отмены не логирует, Safari (WebKit) — пишет как ошибки: в консоль или как pageerror.
 * Все остальные ошибки консоли по-прежнему считаются провалом теста.
 */
export function isAbortedPrefetch(message: string): boolean {
  return (
    /^Failed to fetch RSC payload for .+ Falling back to browser navigation\. TypeError: Load failed$/.test(message) ||
    /\?_rsc=[\w-]+ due to access control checks\.$/.test(message)
  );
}
