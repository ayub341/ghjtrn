import { test, expect } from "@playwright/test";

test("тема: переключается, действует на всех страницах и сохраняется", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  const html = page.locator("html");
  await expect(html).toHaveAttribute("data-theme", "light");
  await page.waitForLoadState("networkidle");
  await page.getByTestId("theme-toggle").click();
  await expect(html).toHaveAttribute("data-theme", "dark");
  await page.reload();
  await expect(html).toHaveAttribute("data-theme", "dark");
  for (const path of ["/tours", "/hotels", "/offers", "/destinations/almaty", "/login", "/about"]) {
    await page.goto(path);
    await expect(html).toHaveAttribute("data-theme", "dark");
    await expect(page.getByTestId("theme-toggle")).toBeVisible();
    // фон страницы действительно тёмный
    expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe("rgb(15, 18, 17)");
  }
});

test("тема: по умолчанию берётся из системы", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});

test("фотографии: нет битых", async ({ page }) => {
  for (const path of ["/", "/tours", "/destinations", "/hotels", "/offers", "/tours/istanbul-cappadocia", "/destinations/samarkand"]) {
    await page.goto(path);
    const images = page.locator("img");
    for (let i = 0; i < (await images.count()); i++) {
      const img = images.nth(i);
      if (!(await img.isVisible())) continue;
      await img.scrollIntoViewIfNeeded();
      await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0), { message: path }).toBe(true);
    }
  }
});

test("отели: фильтр по направлению, страница, галерея и туры", async ({ page }) => {
  await page.goto("/hotels");
  await expect(page.getByTestId("hotel-card")).toHaveCount(10);
  await page.getByRole("navigation", { name: "Отели по направлениям" }).getByRole("link", { name: "Анталья" }).click();
  await expect(page.getByTestId("hotel-card")).toHaveCount(2);
  await page.getByTestId("hotel-card").first().click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Курортный отель в Белеке");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: /Все фото/ }).click();
  const dialog = page.getByRole("dialog", { name: "Просмотр фотографий" });
  await expect(dialog.getByText("1 / 5")).toBeVisible();
  await dialog.getByRole("button", { name: "Следующее фото" }).click();
  await expect(dialog.getByText("2 / 5")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(page.getByTestId("tour-card")).toHaveCount(1);
});
