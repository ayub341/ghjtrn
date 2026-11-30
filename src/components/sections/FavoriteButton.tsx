"use client";

import { useOptimistic, useTransition } from "react";
import { usePathname } from "next/navigation";
import { HeartIcon } from "@/components/icons";
import { toggleFavoriteAction } from "@/app/actions/account";
import { cn } from "@/lib/cn";

/**
 * «Сердечко» для избранного. Состояние меняется сразу (оптимистично),
 * а запрос к серверу выполняется в фоне. Без входа — переход на страницу входа.
 */
export function FavoriteButton({
  tourSlug, initial, title, variant = "floating",
}: { tourSlug: string; initial: boolean; title: string; variant?: "floating" | "inline" }) {
  const pathname = usePathname();
  const [favorite, setFavorite] = useOptimistic(initial);
  const [pending, startTransition] = useTransition();

  const toggle = () =>
    startTransition(async () => {
      setFavorite(!favorite);
      await toggleFavoriteAction(tourSlug, pathname);
    });

  const label = favorite ? `Убрать «${title}» из избранного` : `Добавить «${title}» в избранное`;
  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={favorite}
      aria-label={label}
      title={favorite ? "В избранном" : "В избранное"}
      data-testid="favorite"
      disabled={pending}
      className={cn(
        "flex items-center justify-center gap-2 transition-colors",
        variant === "floating"
          ? "size-11 rounded-full bg-white/95 text-brand-700 shadow-md hover:bg-white"
          : "min-h-11 rounded-md border border-brand-700 bg-white px-4 font-semibold text-brand-700 hover:bg-brand-100",
        favorite && "text-[#d9663f]",
      )}
    >
      <HeartIcon className="size-5" filled={favorite} />
      {variant === "inline" && <span>{favorite ? "В избранном" : "В избранное"}</span>}
    </button>
  );
}
