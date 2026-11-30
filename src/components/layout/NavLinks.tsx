"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { CloseIcon, MenuIcon } from "@/components/icons";
import { logoutAction } from "@/app/actions/auth";

export const NAV = [
  { href: "/tours", label: "Туры" },
  { href: "/destinations", label: "Направления" },
  { href: "/about", label: "О сервисе" },
];

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** Ссылки меню для компьютера: активный раздел — жирным, как «Туры» в макете каталога. */
export function DesktopNav({ userName }: { userName: string | null }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Основное меню" className="hidden items-center gap-8 md:flex">
      {NAV.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={isActive(pathname, item.href) ? "page" : undefined}
          className={cn(
            "text-[16px] text-white transition-opacity hover:opacity-80",
            isActive(pathname, item.href) ? "font-bold" : "font-medium",
          )}
        >
          {item.label}
        </Link>
      ))}
      <Link
        href={userName ? "/account" : "/login"}
        className="inline-flex min-h-11 items-center rounded-full bg-white px-6 py-3 text-[15px] font-semibold text-brand-900 transition-colors hover:bg-brand-100"
      >
        {userName ? "Кабинет" : "Войти"}
      </Link>
    </nav>
  );
}

/** Мобильное меню: кнопка-«бургер» и выезжающая панель. */
export function MobileNav({ userName }: { userName: string | null }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="-mr-2 flex size-11 items-center justify-center rounded-full text-white hover:bg-white/10"
        aria-label="Открыть меню"
        aria-expanded={open}
        aria-controls="mobile-menu"
      >
        <MenuIcon className="size-7" />
      </button>
      {open && (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Меню" id="mobile-menu">
          <button type="button" className="absolute inset-0 bg-ink/50" aria-label="Закрыть меню" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 right-0 flex w-[min(320px,86vw)] flex-col bg-brand-900 p-6 text-white shadow-2xl">
            <div className="flex items-center justify-between">
              <span className="font-display text-[22px] font-extrabold tracking-[-0.5px]">Тропа</span>
              <button type="button" onClick={() => setOpen(false)} className="-mr-2 flex size-11 items-center justify-center rounded-full hover:bg-white/10" aria-label="Закрыть меню">
                <CloseIcon className="size-7" />
              </button>
            </div>
            <nav aria-label="Мобильное меню" className="mt-8 flex flex-col">
              <Link href="/" className="border-b border-white/10 py-4 text-[18px] font-medium">Главная</Link>
              {NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive(pathname, item.href) ? "page" : undefined}
                  className={cn("border-b border-white/10 py-4 text-[18px]", isActive(pathname, item.href) ? "font-bold" : "font-medium")}
                >
                  {item.label}
                </Link>
              ))}
              {userName && (
                <>
                  <Link href="/account" className="border-b border-white/10 py-4 text-[18px] font-medium">Мои поездки</Link>
                  <Link href="/account/favorites" className="border-b border-white/10 py-4 text-[18px] font-medium">Избранное</Link>
                </>
              )}
            </nav>
            <div className="mt-auto flex flex-col gap-3">
              {userName ? (
                <form action={logoutAction}>
                  <button type="submit" className="w-full rounded-md border border-white/40 px-6 py-3 font-semibold">Выйти</button>
                </form>
              ) : (
                <>
                  <Link href="/login" className="rounded-full bg-white px-6 py-3 text-center font-semibold text-brand-900">Войти</Link>
                  <Link href="/register" className="rounded-md bg-accent-500 px-6 py-3 text-center font-bold text-ink">Создать аккаунт</Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
