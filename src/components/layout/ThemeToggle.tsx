"use client";

import { Moon, Sun } from "lucide-react";

/** Переключатель темы: солнце — светлая, луна — тёмная. Выбор хранится в localStorage. */
export function ThemeToggle() {
  const toggle = () => {
    const root = document.documentElement;
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    try { localStorage.setItem("tropa-theme", next); } catch { /* приватный режим: тема действует до перезагрузки */ }
  };
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Переключить тему: светлая или тёмная"
      title="Светлая / тёмная тема"
      data-testid="theme-toggle"
      className="flex h-11 shrink-0 items-center"
    >
      <span className="relative flex h-9 w-[68px] items-center rounded-full border border-line bg-surface p-[3px]">
        <span className="theme-knob absolute left-[2px] size-[30px] rounded-full bg-primary transition-transform duration-200" aria-hidden />
        <span className="theme-sun relative flex w-1/2 justify-center"><Sun className="size-[17px]" aria-hidden /></span>
        <span className="theme-moon relative flex w-1/2 justify-center"><Moon className="size-[17px]" aria-hidden /></span>
      </span>
    </button>
  );
}
