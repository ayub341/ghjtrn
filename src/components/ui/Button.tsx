import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

/**
 * Кнопки из макета Figma:
 * accent  — цвет маркировки тропы (cta): «Найти туры», «Забронировать», «Создать аккаунт»
 * primary — основной (primary): «Применить», «Войти», «На главную»
 * outline — белая с рамкой: «Смотреть другие туры», «Показать»
 * light   — белая «таблетка» в шапке: «Войти»
 * soft    — мятная (#eaf1f0): неактивные чипы
 */
export type ButtonVariant = "accent" | "primary" | "outline" | "light" | "soft" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

const variants: Record<ButtonVariant, string> = {
  accent: "bg-cta text-on-cta font-semibold hover:bg-cta-hover",
  primary: "bg-primary text-on-primary font-semibold hover:bg-primary-strong",
  outline: "bg-card text-primary font-semibold border border-primary hover:bg-primary-soft",
  light: "bg-card text-ink font-semibold hover:bg-surface",
  soft: "bg-primary-soft text-ink font-semibold hover:bg-primary-soft",
  danger: "bg-card text-danger font-semibold border border-danger/40 hover:bg-danger-bg",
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
