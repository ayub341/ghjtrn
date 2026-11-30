import type { ReactNode } from "react";
import { Logo } from "./Header";

/**
 * Раскладка страниц входа и регистрации из макета: слева бирюзовая панель
 * с оранжевым кругом, справа форма. На телефоне панель сворачивается в шапку.
 */
export function AuthLayout({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-surface lg:flex-row">
      <aside
        className="relative overflow-hidden px-4 py-6 md:px-12 md:py-12 lg:sticky lg:top-0 lg:h-dvh lg:w-1/2"
        style={{ backgroundImage: "linear-gradient(130deg, #0a4a4c 0%, #0b6e6e 60%, #3fa39a 100%)" }}
      >
        <div className="absolute -top-20 -right-20 size-44 rounded-full bg-accent-500 opacity-90 lg:top-auto lg:-right-[84px] lg:-bottom-[140px] lg:size-[440px]" aria-hidden />
        <div className="relative flex h-full flex-col">
          <Logo />
          <div className="mt-8 max-w-[440px] lg:mt-auto">
            <h2 className="font-display text-[28px] leading-[1.1] font-extrabold tracking-[-1px] text-white md:text-[44px]">{title}</h2>
            <p className="mt-3 text-[16px] leading-[1.5] text-on-dark-strong md:mt-5 md:text-[18px]">{text}</p>
          </div>
        </div>
      </aside>
      <main className="flex flex-1 items-center justify-center px-4 py-10 md:px-8 md:py-12">
        <div className="w-full max-w-[420px]">{children}</div>
      </main>
    </div>
  );
}
