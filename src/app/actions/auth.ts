"use server";

import { redirect } from "next/navigation";
import {
  completePasswordReset, createPasswordReset, createSession, createUser, destroySession,
  findUserByEmail, safeNext, verifyPassword,
} from "@/server/auth";
import { sendEmail } from "@/server/mail";
import {
  fieldErrors, forgotSchema, loginSchema, registerSchema, resetSchema, safeValues, type FormState,
} from "@/lib/validation";

export async function registerAction(_prev: FormState, form: FormData): Promise<FormState> {
  const parsed = registerSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { errors: fieldErrors(parsed.error), values: safeValues(form) };

  const { name, email, password } = parsed.data;
  if (findUserByEmail(email)) {
    return { errors: { email: "Этот email уже зарегистрирован. Попробуйте войти." }, values: safeValues(form) };
  }
  const user = await createUser(name, email, password);
  await createSession(user.id, true);
  sendEmail(user.email, "Добро пожаловать в Тропу", `Здравствуйте, ${user.name}! Аккаунт создан. Сохраняйте понравившиеся туры и бронируйте в пару кликов.`, "/tours");
  redirect(safeNext(form.get("next"), "/account"));
}

export async function loginAction(_prev: FormState, form: FormData): Promise<FormState> {
  const parsed = loginSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { errors: fieldErrors(parsed.error), values: safeValues(form) };

  const user = findUserByEmail(parsed.data.email);
  // Одинаковое сообщение для «нет пользователя» и «неверный пароль» — не подсказываем, какие email зарегистрированы
  if (!user || !(await verifyPassword(parsed.data.password, user.passwordHash))) {
    return { message: "Неверный email или пароль", values: safeValues(form) };
  }
  await createSession(user.id, parsed.data.remember === "on");
  redirect(safeNext(form.get("next"), "/account"));
}

export async function logoutAction(): Promise<void> {
  await destroySession();
  redirect("/");
}

export async function forgotPasswordAction(_prev: FormState, form: FormData): Promise<FormState> {
  const parsed = forgotSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { errors: fieldErrors(parsed.error), values: safeValues(form) };

  const user = findUserByEmail(parsed.data.email);
  if (user) {
    const token = createPasswordReset(user.id);
    sendEmail(user.email, "Восстановление пароля", "Чтобы задать новый пароль, перейдите по ссылке. Ссылка действует 1 час. Если вы не запрашивали сброс — просто проигнорируйте письмо.", `/reset-password/${token}`);
  }
  // Ответ одинаковый, есть ли такой email или нет
  return { ok: true, message: "Если такой email зарегистрирован, мы отправили на него ссылку для сброса пароля.", values: safeValues(form) };
}

export async function resetPasswordAction(_prev: FormState, form: FormData): Promise<FormState> {
  const parsed = resetSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };
  const done = await completePasswordReset(parsed.data.token, parsed.data.password);
  if (!done) return { message: "Ссылка устарела или уже использована. Запросите новую." };
  redirect("/login?reset=1");
}
