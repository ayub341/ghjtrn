import "server-only";
import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { db } from "./db";

/**
 * Авторизация на сессиях:
 * 1. При входе создаём случайный токен и кладём его в httpOnly-cookie (JavaScript страницы его не видит).
 * 2. В базе храним только SHA-256 от токена — даже утечка базы не даст войти под пользователем.
 * 3. Пароли храним только в виде bcrypt-хеша.
 */

export const SESSION_COOKIE = "tropa_session";
const LONG_SESSION_DAYS = 30;
const SHORT_SESSION_HOURS = 12;

export type User = { id: number; name: string; email: string; phone: string | null; createdAt: string };

const sha256 = (value: string) => crypto.createHash("sha256").update(value).digest("hex");
const randomToken = () => crypto.randomBytes(32).toString("base64url");

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

type UserRow = { id: number; name: string; email: string; phone: string | null; created_at: string; password_hash: string };
const toUser = (r: UserRow): User => ({ id: r.id, name: r.name, email: r.email, phone: r.phone, createdAt: r.created_at });

export function findUserByEmail(email: string): (User & { passwordHash: string }) | null {
  const r = db.prepare("SELECT * FROM users WHERE email = ?").get(email.trim()) as UserRow | undefined;
  return r ? { ...toUser(r), passwordHash: r.password_hash } : null;
}

export async function createUser(name: string, email: string, password: string): Promise<User> {
  const hash = await hashPassword(password);
  const r = db.prepare("INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?) RETURNING *")
    .get(name.trim(), email.trim().toLowerCase(), hash) as UserRow;
  return toUser(r);
}

export async function createSession(userId: number, remember: boolean): Promise<void> {
  const token = randomToken();
  const expires = remember
    ? new Date(Date.now() + LONG_SESSION_DAYS * 86_400_000)
    : new Date(Date.now() + SHORT_SESSION_HOURS * 3_600_000);
  db.prepare("DELETE FROM sessions WHERE expires_at < ?").run(new Date().toISOString());
  db.prepare("INSERT INTO sessions (id, user_id, expires_at) VALUES (?, ?, ?)").run(sha256(token), userId, expires.toISOString());
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    // Флаг Secure ставим, только если сайт открыт по HTTPS (за прокси хостинга),
    // иначе вход не работал бы при локальном запуске по http://
    secure: (await headers()).get("x-forwarded-proto") === "https",
    path: "/",
    // Без «Запомнить меня» cookie живёт до закрытия браузера
    ...(remember ? { expires } : {}),
  });
}

export async function destroySession(): Promise<void> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) db.prepare("DELETE FROM sessions WHERE id = ?").run(sha256(token));
  jar.delete(SESSION_COOKIE);
}

/** Текущий пользователь или null. cache() — один запрос к базе на одну отрисовку страницы. */
export const getCurrentUser = cache(async (): Promise<User | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const r = db.prepare(`SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id
    WHERE s.id = ? AND s.expires_at > ?`).get(sha256(token), new Date().toISOString()) as UserRow | undefined;
  return r ? toUser(r) : null;
});

/** Для закрытых страниц: если не вошли — отправляем на вход и потом возвращаем обратно. */
export async function requireUser(returnTo: string): Promise<User> {
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(returnTo)}`);
  return user;
}

/** Защита от «открытого редиректа»: разрешаем возвращаться только на свои страницы. */
export function safeNext(raw: unknown, fallback = "/account"): string {
  const value = typeof raw === "string" ? raw : "";
  return value.startsWith("/") && !value.startsWith("//") && !value.startsWith("/\\") ? value : fallback;
}

export function updateProfile(userId: number, name: string, phone: string | null): void {
  db.prepare("UPDATE users SET name = ?, phone = ? WHERE id = ?").run(name.trim(), phone, userId);
}

export async function changePassword(userId: number, password: string): Promise<void> {
  db.prepare("UPDATE users SET password_hash = ? WHERE id = ?").run(await hashPassword(password), userId);
}

export function getPasswordHash(userId: number): string {
  return (db.prepare("SELECT password_hash FROM users WHERE id = ?").get(userId) as { password_hash: string }).password_hash;
}

// ---------- Восстановление пароля ----------

const RESET_TTL_MINUTES = 60;

export function createPasswordReset(userId: number): string {
  const token = randomToken();
  db.prepare("UPDATE password_resets SET used = 1 WHERE user_id = ?").run(userId);
  db.prepare("INSERT INTO password_resets (id, user_id, expires_at) VALUES (?, ?, ?)")
    .run(sha256(token), userId, new Date(Date.now() + RESET_TTL_MINUTES * 60_000).toISOString());
  return token;
}

export function findValidReset(token: string): { userId: number } | null {
  const r = db.prepare("SELECT user_id FROM password_resets WHERE id = ? AND used = 0 AND expires_at > ?")
    .get(sha256(token), new Date().toISOString()) as { user_id: number } | undefined;
  return r ? { userId: r.user_id } : null;
}

export async function completePasswordReset(token: string, password: string): Promise<boolean> {
  const reset = findValidReset(token);
  if (!reset) return false;
  await changePassword(reset.userId, password);
  db.prepare("UPDATE password_resets SET used = 1 WHERE id = ?").run(sha256(token));
  // Выходим со всех устройств — на случай, если пароль сбрасывали из-за взлома
  db.prepare("DELETE FROM sessions WHERE user_id = ?").run(reset.userId);
  return true;
}
