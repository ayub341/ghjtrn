import Link from "next/link";
import { Heart } from "lucide-react";
import { getCurrentUser } from "@/server/auth";
import { cn } from "@/lib/cn";
import { DesktopNav, MobileNav } from "./NavLinks";
import { ThemeToggle } from "./ThemeToggle";

/** Логотип: знак — туристическая маркировка тропы (цветная полоса между двумя белыми). */
export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn("flex items-center gap-2.5 font-display text-[22px] font-bold tracking-[-0.4px] text-ink", className)}>
      <span className="flex h-6 w-[18px] flex-col overflow-hidden rounded-[3px] border border-line" aria-hidden>
        <span className="flex-1 bg-white" /><span className="flex-1 bg-cta" /><span className="flex-1 bg-white" />
      </span>
      Тропа
    </Link>
  );
}

/** Шапка: одинакова на всех страницах, закреплена сверху. */
export async function Header() {
  const user = await getCurrentUser();
  const name = user?.name ?? null;
  return (
    <header className="sticky top-0 z-30 border-b border-divider bg-card">
      <div className="container-page flex h-16 items-center gap-3 md:gap-5">
        <Logo />
        <DesktopNav />
        <div className="ml-auto flex items-center gap-2 md:gap-3">
          <Link href="/account/favorites" aria-label="Избранное" title="Избранное" className="hidden size-11 items-center justify-center rounded-md text-muted hover:bg-surface hover:text-ink sm:flex">
            <Heart className="size-5" aria-hidden />
          </Link>
          <ThemeToggle />
          <Link href={name ? "/account" : "/login"} className="hidden min-h-11 items-center rounded-md bg-primary px-5 text-[15px] font-semibold text-on-primary hover:bg-primary-strong sm:inline-flex">
            {name ? "Кабинет" : "Войти"}
          </Link>
          <MobileNav userName={name} />
        </div>
      </div>
    </header>
  );
}
