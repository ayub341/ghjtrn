import type { Metadata, Viewport } from "next";
// Шрифты из макета подключаются из npm-пакетов @fontsource — без запросов к Google Fonts
import "@fontsource/manrope/700.css";
import "@fontsource/manrope/800.css";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Тропа — туры и путешествия", template: "%s — Тропа" },
  description: "Подбирайте направления, сравнивайте туры и бронируйте поездку за несколько шагов. Учебный проект.",
};

export const viewport: Viewport = { themeColor: "#0a4a4c", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body className="flex min-h-dvh flex-col">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-white focus:px-4 focus:py-2">
          Перейти к содержимому
        </a>
        {children}
      </body>
    </html>
  );
}
