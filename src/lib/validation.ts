import { z } from "zod";
import { MAX_ADULTS, MAX_CHILDREN } from "./booking-rules";

/**
 * Правила проверки форм. Одни и те же схемы используются на сервере (обязательно)
 * и для подсказок в браузере (атрибуты required, minLength и т. п. в разметке).
 */

const email = z.string().trim().min(1, "Укажите email").max(120, "Слишком длинный email").email("Проверьте email: например, user@example.com");
const password = z.string().min(8, "Не менее 8 символов").max(72, "Не более 72 символов");
const name = z.string().trim().min(2, "Укажите имя (от 2 символов)").max(60, "Не более 60 символов");
export const phoneRegex = /^\+?[0-9\s()-]{10,20}$/;
const phone = z.string().trim().regex(phoneRegex, "Телефон в формате +7 700 123 45 67");

/**
 * Проверка «пароли совпадают». Опция when заставляет zod проверять совпадение,
 * даже если в других полях есть ошибки, — так пользователь видит все ошибки сразу.
 */
const passwordsMatch = {
  path: ["confirm"],
  message: "Пароли не совпадают",
  when: (payload: { value: unknown }) => {
    const v = payload.value as { password?: unknown; confirm?: unknown };
    return typeof v?.password === "string" && typeof v?.confirm === "string";
  },
};
const same = (d: { password: string; confirm: string }) => d.password === d.confirm;

export const registerSchema = z
  .object({
    name,
    email,
    password,
    confirm: z.string(),
    terms: z.literal("on", { message: "Нужно принять условия использования" }),
  })
  .refine(same, passwordsMatch);

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Введите пароль"),
  remember: z.string().optional(),
});

export const forgotSchema = z.object({ email });

export const resetSchema = z
  .object({ token: z.string().min(10), password, confirm: z.string() })
  .refine(same, passwordsMatch);

export const bookingSchema = z.object({
  tour: z.string().min(1),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Выберите дату вылета"),
  adults: z.coerce.number().int().min(1, "Минимум 1 взрослый").max(MAX_ADULTS, `Не более ${MAX_ADULTS} взрослых`),
  children: z.coerce.number().int().min(0).max(MAX_CHILDREN, `Не более ${MAX_CHILDREN} детей`),
  name,
  phone,
  email,
  comment: z.string().trim().max(500, "Не более 500 символов").default(""),
  payment: z.enum(["now", "later"], { message: "Выберите способ оплаты" }),
  agree: z.literal("on", { message: "Подтвердите согласие с условиями" }),
});

export const profileSchema = z.object({
  name,
  phone: z.union([z.literal(""), phone]),
});

export const passwordChangeSchema = z
  .object({ current: z.string().min(1, "Введите текущий пароль"), password, confirm: z.string() })
  .refine(same, passwordsMatch);

export const feedbackSchema = z.object({
  name,
  email,
  message: z.string().trim().min(10, "Напишите хотя бы пару слов (от 10 символов)").max(1000, "Не более 1000 символов"),
});

/** Результат отправки формы, который получает компонент через useActionState. */
export type FormState = {
  ok?: boolean;
  message?: string;
  errors?: Record<string, string>;
  values?: Record<string, string>;
};

/** Превращает ошибки zod в объект «поле → первая ошибка». */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const result: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!result[key]) result[key] = issue.message;
  }
  return result;
}

/** Значения формы без паролей — чтобы вернуть их в поля после ошибки. */
export function safeValues(form: FormData): Record<string, string> {
  const values: Record<string, string> = {};
  for (const [key, value] of form.entries()) {
    if (typeof value === "string" && !/password|confirm|current/.test(key)) values[key] = value;
  }
  return values;
}
