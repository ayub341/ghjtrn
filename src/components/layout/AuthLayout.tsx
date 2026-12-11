import type { ReactNode } from "react";
import { Photo } from "@/components/ui/Photo";
import { Logo } from "./Header";
import { ThemeToggle } from "./ThemeToggle";

/** Вход и регистрация: форма слева, фотография справа (на телефоне — только форма). */
export function AuthLayout({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <div className="flex min-h-dvh bg-card">
      <div className="flex min-w-0 flex-1 flex-col px-4 md:px-10">
        <div className="flex h-16 items-center justify-between"><Logo /><ThemeToggle /></div>
        <main id="main" className="flex flex-1 items-center justify-center py-8">
          <div className="w-full max-w-[420px]">{children}</div>
        </main>
      </div>
      <aside className="relative hidden w-[46%] lg:block">
        <div className="sticky top-0 h-dvh">
          <Photo id="kolsai" sizes="46vw" priority />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent p-10 pt-32 text-white">
            <h2 className="text-[28px] font-bold">{title}</h2>
            <p className="mt-2 max-w-[42ch] text-[16px] text-white/90">{text}</p>
          </div>
        </div>
      </aside>
    </div>
  );
}
