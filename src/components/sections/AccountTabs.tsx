"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";

const TABS = [
  { href: "/account", label: "Мои поездки" },
  { href: "/account/favorites", label: "Избранное" },
  { href: "/account/profile", label: "Профиль" },
];

export function AccountTabs() {
  const pathname = usePathname();
  return (
    <nav aria-label="Разделы кабинета" className="-mx-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:px-0">
      {TABS.map((t) => (
        <Link
          key={t.href}
          href={t.href}
          aria-current={pathname === t.href ? "page" : undefined}
          className={cn(
            "inline-flex min-h-11 shrink-0 items-center rounded-md px-4 text-[14px] font-semibold transition-colors sm:px-5 sm:text-[15px]",
            pathname === t.href ? "bg-primary text-on-primary" : "bg-surface text-ink hover:bg-primary-soft",
          )}
        >
          {t.label}
        </Link>
      ))}
    </nav>
  );
}
