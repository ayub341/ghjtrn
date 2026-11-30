import { defineConfig, devices } from "@playwright/test";

/**
 * Сквозные тесты: настоящий браузер проходит сценарии пользователя.
 * Запуск: npm run test:e2e  (первый раз: npx playwright install chromium)
 * Проверка уже запущенного сайта (Docker, опубликованный адрес):
 *   E2E_BASE_URL=https://ваш-сайт.onrender.com npm run test:e2e
 */
const externalUrl = process.env.E2E_BASE_URL;
export default defineConfig({
  testDir: "tests/e2e",
  timeout: 60_000,
  fullyParallel: false,
  workers: 1,
  retries: 0,
  // В CI ошибки тестов дополнительно выводятся аннотациями GitHub
  reporter: process.env.CI ? [["list"], ["github"]] : [["list"]],
  use: {
    baseURL: externalUrl ?? "http://localhost:3100",
    locale: "ru-RU",
    timezoneId: "Asia/Almaty",
    trace: "off",
    // В облачной среде разработки браузер уже установлен по этому пути
    launchOptions: process.env.PW_CHROMIUM_PATH ? { executablePath: process.env.PW_CHROMIUM_PATH } : {},
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
    // Движок Safari (WebKit): запускается в CI, локально — E2E_WEBKIT=1 после `npx playwright install webkit`
    ...(process.env.E2E_WEBKIT
      ? [{ name: "safari", use: { ...devices["Desktop Safari"], viewport: { width: 1440, height: 900 } } }]
      : []),
  ],
  webServer: externalUrl ? undefined : {
    command: "node scripts/e2e-server.mjs",
    url: "http://localhost:3100",
    reuseExistingServer: false,
    timeout: 300_000,
  },
});
