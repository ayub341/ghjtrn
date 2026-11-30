import Link from "next/link";
import { getCurrentUser } from "@/server/auth";
import { cn } from "@/lib/cn";
import { DesktopNav, MobileNav } from "./NavLinks";

/** Логотип «Тропа» — Manrope ExtraBold 26 px, трекинг −0,5 px. */
export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn("font-display text-[22px] font-extrabold tracking-[-0.5px] text-white md:text-[26px]", className)}>
      Тропа
    </Link>
  );
}

/**
 * Шапка сайта. На главной лежит поверх градиента (transparent),
 * на остальных страницах — на тёмно-бирюзовом фоне (#0a4a4c), как в макете каталога.
 */
export async function Header({ transparent = false }: { transparent?: boolean }) {
  const user = await getCurrentUser();
  const name = user?.name ?? null;
  return (
    <header className={cn("relative z-20", !transparent && "bg-brand-900")}>
      <div className={cn("container-page flex items-center justify-between", transparent ? "py-5 md:py-7" : "py-4 md:py-6")}>
        <Logo />
        <DesktopNav userName={name} />
        <MobileNav userName={name} />
      </div>
    </header>
  );
}
