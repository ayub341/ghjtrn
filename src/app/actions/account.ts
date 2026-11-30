"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { changePassword, getCurrentUser, getPasswordHash, updateProfile, verifyPassword } from "@/server/auth";
import { toggleFavorite } from "@/server/favorites";
import { getTour } from "@/server/tours";
import { db } from "@/server/db";
import {
  feedbackSchema, fieldErrors, passwordChangeSchema, profileSchema, safeValues, type FormState,
} from "@/lib/validation";

export async function updateProfileAction(_prev: FormState, form: FormData): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/account/profile");
  const parsed = profileSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { errors: fieldErrors(parsed.error), values: safeValues(form) };
  updateProfile(user.id, parsed.data.name, parsed.data.phone || null);
  revalidatePath("/", "layout");
  return { ok: true, message: "Профиль сохранён", values: safeValues(form) };
}

export async function changePasswordAction(_prev: FormState, form: FormData): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/account/profile");
  const parsed = passwordChangeSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };
  if (!(await verifyPassword(parsed.data.current, getPasswordHash(user.id)))) {
    return { errors: { current: "Неверный текущий пароль" } };
  }
  await changePassword(user.id, parsed.data.password);
  return { ok: true, message: "Пароль изменён" };
}

/** Кнопка «сердечко». Возвращает новое состояние; без входа — отправляет на страницу входа. */
export async function toggleFavoriteAction(tourSlug: string, returnTo: string): Promise<{ favorite: boolean }> {
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(returnTo)}`);
  const tour = getTour(tourSlug);
  if (!tour) throw new Error("Тур не найден");
  const favorite = toggleFavorite(user.id, tour.id);
  revalidatePath("/account/favorites");
  return { favorite };
}

export async function feedbackAction(_prev: FormState, form: FormData): Promise<FormState> {
  const parsed = feedbackSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { errors: fieldErrors(parsed.error), values: safeValues(form) };
  db.prepare("INSERT INTO feedback (name, email, message) VALUES (?, ?, ?)").run(parsed.data.name, parsed.data.email, parsed.data.message);
  return { ok: true, message: "Спасибо! Мы ответим на указанный email в течение рабочего дня." };
}
