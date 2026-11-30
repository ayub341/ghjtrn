import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

/**
 * Кнопки из макета Figma:
 * accent  — оранжевая (#f2a541): «Найти туры», «Забронировать», «Создать аккаунт»
 * primary — бирюзовая (#0b6e6e): «Применить», «Войти», «На главную»
 * outline — белая с рамкой: «Смотреть другие туры», «Показать»
 * light   — белая «таблетка» в шапке: «Войти»
 * soft    — мятная (#eaf1f0): неактивные чипы
 */
export type ButtonVariant = "accent" | "primary" | "outline" | "light" | "soft" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

const variants: Record<ButtonVariant, string> = {
  accent: "bg-accent-500 text-ink font-bold hover:bg-accent-600",
  primary: "bg-brand-700 text-white font-semibold hover:bg-brand-900",
  outline: "bg-white text-brand-700 font-semibold border border-brand-700 hover:bg-brand-100",
  light: "bg-white text-brand-900 font-semibold rounded-full! hover:bg-brand-100",
  soft: "bg-brand-50 text-ink font-semibold hover:bg-brand-100",
  danger: "bg-white text-danger font-semibold border border-danger/40 hover:bg-danger-bg",
};

const sizes: Record<ButtonSize, string> = {
  sm: "min-h-10 px-4 py-2 text-[14px]",
  md: "min-h-11 px-6 py-3 text-[15px]",
  lg: "min-h-[52px] px-8 py-4 text-[16px]",
};

export function buttonClass(variant: ButtonVariant = "primary", size: ButtonSize = "md", extra?: string) {
  return cn(
    "inline-flex items-center justify-center gap-2 rounded-md text-center leading-none transition-colors duration-150",
    "disabled:cursor-not-allowed disabled:opacity-60",
    variants[variant],
    sizes[size],
    extra,
  );
}

type Common = { variant?: ButtonVariant; size?: ButtonSize };

export function Button({ variant, size, className, type = "button", ...props }: Common & ComponentProps<"button">) {
  return <button type={type} className={buttonClass(variant, size, className)} {...props} />;
}

export function ButtonLink({ variant, size, className, ...props }: Common & ComponentProps<typeof Link>) {
  return <Link className={buttonClass(variant, size, className)} {...props} />;
}
