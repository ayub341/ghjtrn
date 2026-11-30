import { test, expect } from "@playwright/test";
import { login, logout, register, uniqueEmail } from "./helpers";

test("регистрация: ошибки показываются у полей", async ({ page }) => {
  await page.goto("/register");
  await page.getByLabel("Email").fill("не-email");
  await page.getByLabel("Пароль", { exact: true }).fill("123");
  await page.getByLabel("Повторите пароль").fill("456");
  await page.getByRole("button", { name: "Создать аккаунт" }).click();
  await expect(page.getByText("Укажите имя (от 2 символов)")).toBeVisible();
  await expect(page.getByText("Проверьте email: например, user@example.com")).toBeVisible();
  await expect(page.getByText("Не менее 8 символов").last()).toBeVisible();
  await expect(page.getByText("Пароли не совпадают")).toBeVisible();
  await expect(page.getByText("Нужно принять условия использования")).toBeVisible();
  await expect(page.getByLabel("Email")).toHaveValue("не-email"); // введённое не теряется
});

test("регистрация → выход → вход с неверным и верным паролем", async ({ page }) => {
  const { email, password } = await register(page, { name: "Данияр" });
  await expect(page.getByRole("heading", { name: "Здравствуйте, Данияр" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Кабинет" })).toBeVisible();
  await logout(page);
  await expect(page.getByRole("link", { name: "Войти" })).toBeVisible();

  // Повторная регистрация на тот же email запрещена
  await page.goto("/register");
  await page.getByLabel("Имя").fill("Данияр");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Пароль", { exact: true }).fill(password);
  await page.getByLabel("Повторите пароль").fill(password);
  await page.getByRole("checkbox", { name: /Принимаю/ }).check();
  await page.getByRole("button", { name: "Создать аккаунт" }).click();
  await expect(page.getByText("Этот email уже зарегистрирован")).toBeVisible();

  await login(page, email, "wrong-password");
  await expect(page.getByText("Неверный email или пароль")).toBeVisible();
  await page.getByRole("button", { name: "Показать пароль" }).click();
  await expect(page.getByLabel("Пароль", { exact: true })).toHaveAttribute("type", "text");

  await login(page, email, password);
  await expect(page).toHaveURL(/\/account$/);
});

test("закрытые страницы требуют входа и возвращают обратно", async ({ page }) => {
  await page.goto("/account/favorites");
  await expect(page).toHaveURL(/\/login\?next=%2Faccount/);
  await expect(page.getByText("Чтобы продолжить, войдите в аккаунт")).toBeVisible();
  await page.getByRole("link", { name: "Зарегистрироваться" }).click();
  await expect(page).toHaveURL(/\/register\?next=/);
});

test("восстановление пароля через учебную почту", async ({ page }) => {
  const { email } = await register(page);
  await logout(page);
  await page.goto("/login");
  await page.getByRole("link", { name: "Забыли пароль?" }).click();
  await expect(page).toHaveURL("/forgot-password");
  await page.getByLabel("Email").fill(email);
  await page.getByRole("button", { name: "Отправить ссылку" }).click();
  await expect(page.getByText("мы отправили на него ссылку")).toBeVisible();

  // Для неизвестного email ответ такой же — не раскрываем, кто зарегистрирован
  await page.getByLabel("Email").fill(uniqueEmail("nobody"));
  await page.getByRole("button", { name: "Отправить ссылку" }).click();
  await expect(page.getByText("мы отправили на него ссылку")).toBeVisible();

  await page.goto(`/mailbox?email=${encodeURIComponent(email)}`);
  await expect(page.getByRole("heading", { name: "Восстановление пароля" })).toBeVisible();
  await page.getByTestId("email").filter({ hasText: "Восстановление пароля" }).getByRole("link").click();
  await expect(page.getByRole("heading", { name: "Задайте новый пароль" })).toBeVisible();
  const resetUrl = page.url();
  await page.getByLabel("Новый пароль", { exact: true }).fill("newpass2026");
  await page.getByLabel("Повторите пароль").fill("newpass2026");
  await page.getByRole("button", { name: "Сохранить пароль" }).click();
  await expect(page.getByText("Пароль обновлён")).toBeVisible();

  await login(page, email, "newpass2026");
  await expect(page).toHaveURL(/\/account$/);
  // Ссылка одноразовая
  await page.goto(resetUrl);
  await expect(page.getByText("Ссылка устарела или уже использована.")).toBeVisible();
});

test("профиль: изменение имени и пароля", async ({ page }) => {
  const { email, password } = await register(page, { name: "Мария" });
  await page.getByRole("link", { name: "Профиль" }).click();
  await page.getByLabel("Имя").fill("Мария Ким");
  await page.getByLabel("Телефон").fill("+7 701 555 44 33");
  await page.getByRole("button", { name: "Сохранить", exact: true }).click();
  await expect(page.getByText("Профиль сохранён")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Здравствуйте, Мария Ким" })).toBeVisible();

  await page.getByLabel("Текущий пароль").fill("wrong-one");
  await page.getByLabel("Новый пароль", { exact: true }).fill("another2026");
  await page.getByLabel("Повторите новый пароль").fill("another2026");
  await page.getByRole("button", { name: "Изменить пароль" }).click();
  await expect(page.getByText("Неверный текущий пароль")).toBeVisible();
  await page.getByLabel("Текущий пароль").fill(password);
  await page.getByLabel("Новый пароль", { exact: true }).fill("another2026");
  await page.getByLabel("Повторите новый пароль").fill("another2026");
  await page.getByRole("button", { name: "Изменить пароль" }).click();
  await expect(page.getByText("Пароль изменён")).toBeVisible();
  await logout(page);
  await login(page, email, "another2026");
  await expect(page).toHaveURL(/\/account$/);
});
