import { defineConfig, devices } from "@playwright/test";

/**
 * Сквозные тесты: настоящий браузер проходит сценарии пользователя.
 * Запуск: npm run test:e2e  (первый раз: npx playwright install chromium)
 */
export default defineConfig({
  testDir: "tests/e2e",
  timeout: 60_000,
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [["list"]],
  use: {
    baseURL: "http://localhost:3100",
    locale: "ru-RU",
    timezoneId: "Asia/Almaty",
    trace: "off",
    // В облачной среде разработки браузер уже установлен по этому пути
    launchOptions: process.env.PW_CHROMIUM_PATH ? { executablePath: process.env.PW_CHROMIUM_PATH } : {},
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
  ],
  webServer: {
    command: "node scripts/e2e-server.mjs",
    url: "http://localhost:3100",
    reuseExistingServer: false,
    timeout: 300_000,
  },
});
