"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { CloseIcon, MenuIcon } from "@/components/icons";
import { logoutAction } from "@/app/actions/auth";

export const NAV = [
  { href: "/tours", label: "Туры" },
  { href: "/hotels", label: "Отели" },
  { href: "/destinations", label: "Направления" },
  { href: "/offers", label: "Подборки" },
  { href: "/about", label: "О сервисе" },
];

const isActive = (pathname: string, href: string) => pathname === href || pathname.startsWith(`${href}/`);

export function DesktopNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Основное меню" className="ml-4 hidden h-full items-stretch gap-6 lg:flex">
      {NAV.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={isActive(pathname, item.href) ? "page" : undefined}
          className={cn(
            "flex items-center border-b-2 border-transparent pt-0.5 text-[15px] font-medium text-muted transition-colors hover:text-ink",
            isActive(pathname, item.href) && "border-cta text-ink",
          )}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}

/** Меню телефона и планшета: кнопка и выезжающая панель. */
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

  const row = "border-b border-divider py-3.5 text-[17px]";
  return (
    <div className="lg:hidden">
      <button type="button" onClick={() => setOpen(true)} className="-mr-2 flex size-11 items-center justify-center rounded-md hover:bg-surface" aria-label="Открыть меню" aria-expanded={open} aria-controls="mobile-menu">
        <MenuIcon className="size-6" />
      </button>
      {open && (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Меню" id="mobile-menu">
          <button type="button" className="absolute inset-0 bg-black/55" aria-label="Закрыть меню" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 right-0 flex w-[min(320px,86vw)] flex-col overflow-y-auto bg-card p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <span className="font-display text-[20px] font-bold">Меню</span>
              <button type="button" onClick={() => setOpen(false)} className="-mr-2 flex size-11 items-center justify-center rounded-md hover:bg-surface" aria-label="Закрыть меню">
                <CloseIcon className="size-6" />
              </button>
            </div>
            <nav aria-label="Мобильное меню" className="mt-4 flex flex-col">
              <Link href="/" className={row}>Главная</Link>
              {NAV.map((item) => (
                <Link key={item.href} href={item.href} aria-current={isActive(pathname, item.href) ? "page" : undefined} className={cn(row, isActive(pathname, item.href) && "font-bold text-primary")}>
                  {item.label}
                </Link>
              ))}
              {userName && (
                <>
                  <Link href="/account" className={row}>Мои поездки</Link>
                  <Link href="/account/favorites" className={row}>Избранное</Link>
                </>
              )}
            </nav>
            <div className="mt-auto flex flex-col gap-3 pt-6">
              {userName ? (
                <form action={logoutAction}>
                  <button type="submit" className="w-full rounded-md border border-line px-6 py-3 font-semibold">Выйти</button>
                </form>
              ) : (
                <>
                  <Link href="/login" className="rounded-md border border-line px-6 py-3 text-center font-semibold">Войти</Link>
                  <Link href="/register" className="rounded-md bg-cta px-6 py-3 text-center font-semibold text-on-cta">Создать аккаунт</Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
