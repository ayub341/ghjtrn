import type { DatabaseSync } from "node:sqlite";
import { destinations, tours } from "./seed-data";

/** Схема базы данных. Описана обычным SQL, чтобы её было легко читать. */
const SCHEMA = `
CREATE TABLE IF NOT EXISTS destinations (
  id INTEGER PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  country TEXT NOT NULL,
  scene TEXT NOT NULL,
  gradient_from TEXT NOT NULL,
  gradient_to TEXT NOT NULL,
  popular INTEGER NOT NULL DEFAULT 0,
  summary TEXT NOT NULL,
  description TEXT NOT NULL,
  best_season TEXT NOT NULL,
  flight_time TEXT NOT NULL,
  visa TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS tours (
  id INTEGER PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  destination_id INTEGER NOT NULL REFERENCES destinations(id),
  title TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('beach','city','nature','excursion')),
  nights INTEGER NOT NULL CHECK (nights > 0),
  price INTEGER NOT NULL CHECK (price > 0),
  includes TEXT NOT NULL,      -- JSON-массив строк
  summary TEXT NOT NULL,
  description TEXT NOT NULL,
  highlights TEXT NOT NULL,    -- JSON-массив строк
  program TEXT NOT NULL,       -- JSON-массив {title, text}
  weekday INTEGER NOT NULL CHECK (weekday BETWEEN 0 AND 6),
  popularity INTEGER NOT NULL DEFAULT 0,
  hotel TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  phone TEXT,
  password_hash TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,                -- SHA-256 от токена из cookie
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS password_resets (
  id TEXT PRIMARY KEY,                -- SHA-256 от токена из ссылки
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TEXT NOT NULL,
  used INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS favorites (
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  tour_id INTEGER NOT NULL REFERENCES tours(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  PRIMARY KEY (user_id, tour_id)
);

CREATE TABLE IF NOT EXISTS bookings (
  id INTEGER PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  tour_id INTEGER NOT NULL REFERENCES tours(id),
  start_date TEXT NOT NULL,
  end_date TEXT NOT NULL,
  adults INTEGER NOT NULL CHECK (adults BETWEEN 1 AND 6),
  children INTEGER NOT NULL DEFAULT 0 CHECK (children BETWEEN 0 AND 4),
  total INTEGER NOT NULL,
  contact_name TEXT NOT NULL,
  contact_phone TEXT NOT NULL,
  contact_email TEXT NOT NULL,
  comment TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'confirmed' CHECK (status IN ('confirmed','cancelled')),
  payment_status TEXT NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending','paid','refunded')),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS bookings_user ON bookings(user_id);

CREATE TABLE IF NOT EXISTS emails (
  id INTEGER PRIMARY KEY,
  to_email TEXT NOT NULL COLLATE NOCASE,
  subject TEXT NOT NULL,
  body TEXT NOT NULL,
  link TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE IF NOT EXISTS feedback (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
`;

/**
 * Настраивает только что открытое соединение и готовит базу к работе.
 * busy_timeout задаётся первым: смена режима журнала требует блокировки, и другие
 * процессы (например, воркеры `next build`) должны её подождать, а не падать
 * с ошибкой «database is locked».
 */
export function setupDatabase(db: DatabaseSync): void {
  db.exec("PRAGMA busy_timeout = 5000; PRAGMA foreign_keys = ON;");
  // busy_timeout не действует на смену режима журнала: SQLite сразу отвечает «database is locked».
  // Поэтому повторяем сами, пока соседний процесс не освободит базу.
  for (let attempt = 1; ; attempt++) {
    try {
      db.exec("PRAGMA journal_mode = WAL;");
      break;
    } catch (e) {
      if (attempt >= 50 || !String(e).includes("locked")) throw e;
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 100);
    }
  }
  initDatabase(db);
}

/**
 * Создаёт таблицы и при пустой базе заполняет её учебными данными.
 * Базу могут одновременно открыть несколько процессов (например, параллельные
 * воркеры `next build` при первом запуске). BEGIN IMMEDIATE сразу берёт блокировку
 * записи: второй процесс дождётся первого и увидит уже заполненную базу.
 */
export function initDatabase(db: DatabaseSync): void {
  db.exec("BEGIN IMMEDIATE");
  try {
    db.exec(SCHEMA);
    const { n } = db.prepare("SELECT COUNT(*) AS n FROM destinations").get() as { n: number };
    if (n === 0) seed(db);
    db.exec("COMMIT");
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
}

/** Заполняет справочники направлений и туров учебными данными (вызывать внутри транзакции). */
function seed(db: DatabaseSync): void {
  const insertDestination = db.prepare(`INSERT INTO destinations
    (slug, name, country, scene, gradient_from, gradient_to, popular, summary, description, best_season, flight_time, visa)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
  const ids = new Map<string, number>();
  for (const d of destinations) {
    const r = insertDestination.run(d.slug, d.name, d.country, d.scene, d.gradient[0], d.gradient[1],
      d.popular, d.summary, d.description, d.bestSeason, d.flightTime, d.visa);
    ids.set(d.slug, Number(r.lastInsertRowid));
  }
  const insertTour = db.prepare(`INSERT INTO tours
    (slug, destination_id, title, type, nights, price, includes, summary, description, highlights, program, weekday, popularity, hotel)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
  for (const t of tours) {
    const destinationId = ids.get(t.destination);
    if (!destinationId) throw new Error(`Неизвестное направление ${t.destination}`);
    insertTour.run(t.slug, destinationId, t.title, t.type, t.nights, t.price, JSON.stringify(t.includes),
      t.summary, t.description, JSON.stringify(t.highlights), JSON.stringify(t.program), t.weekday, t.popularity, t.hotel);
  }
}
