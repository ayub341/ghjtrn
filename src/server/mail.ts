import "server-only";
import { db } from "./db";

/**
 * Учебная почта. Настоящий почтовый сервер для учебного проекта не нужен,
 * поэтому письма сохраняются в таблицу emails и видны на странице /mailbox.
 * Чтобы отправлять настоящие письма, достаточно заменить тело sendEmail
 * на вызов SMTP или сервиса рассылок — остальной код менять не придётся.
 */
export type Email = { id: number; to: string; subject: string; body: string; link: string | null; createdAt: string };

export function sendEmail(to: string, subject: string, body: string, link?: string): void {
  db.prepare("INSERT INTO emails (to_email, subject, body, link) VALUES (?, ?, ?, ?)").run(to, subject, body, link ?? null);
}

export function inbox(email: string): Email[] {
  return (db.prepare("SELECT * FROM emails WHERE to_email = ? ORDER BY id DESC LIMIT 50").all(email.trim()) as {
    id: number; to_email: string; subject: string; body: string; link: string | null; created_at: string;
  }[]).map((r) => ({ id: r.id, to: r.to_email, subject: r.subject, body: r.body, link: r.link, createdAt: r.created_at }));
}
