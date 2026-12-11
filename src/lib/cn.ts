import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Склеивает CSS-классы; при конфликте побеждает последний (p-2 + p-4 → p-4). */
export function cn(...classes: ClassValue[]): string {
  return twMerge(clsx(classes));
}
