import "server-only";
import type { DatabaseSync as DatabaseSyncType } from "node:sqlite";
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { initDatabase } from "./schema";

/**
 * Подключение к SQLite. Используется встроенный в Node.js модуль node:sqlite —
 * не нужно ничего устанавливать, база — это один файл data/tropa.db.
 * При первом запуске таблицы создаются и заполняются учебными данными автоматически.
 */

// node:sqlite помечен в Node 22 как «экспериментальный» и печатает предупреждение.
// Модуль стабильно работает, поэтому скрываем только это одно предупреждение.
const originalEmitWarning = process.emitWarning;
process.emitWarning = ((warning: string | Error, ...rest: unknown[]) => {
  const text = typeof warning === "string" ? warning : warning.message;
  if (text.includes("SQLite is an experimental feature")) return;
  return (originalEmitWarning as (...args: unknown[]) => void).call(process, warning, ...rest);
}) as typeof process.emitWarning;
const { DatabaseSync } = createRequire(import.meta.url)("node:sqlite") as typeof import("node:sqlite");
type DatabaseSync = DatabaseSyncType;

const globalForDb = globalThis as unknown as { tropaDb?: DatabaseSync };

function open(): DatabaseSync {
  const file = process.env.TROPA_DB_PATH ?? path.join(process.cwd(), "data", "tropa.db");
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;");
  initDatabase(db);
  return db;
}

// В режиме разработки Next.js перезагружает модули — храним одно соединение в globalThis.
export const db: DatabaseSync = globalForDb.tropaDb ?? (globalForDb.tropaDb = open());

/** Выполняет функцию в транзакции: либо все изменения, либо ни одного. */
export function transaction<T>(fn: () => T): T {
  db.exec("BEGIN IMMEDIATE");
  try {
    const result = fn();
    db.exec("COMMIT");
    return result;
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}
