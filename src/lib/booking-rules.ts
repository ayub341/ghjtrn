/**
 * Правила бронирования: цена, даты вылета, номер брони.
 * Чистые функции без базы данных — их проверяют unit-тесты (tests/unit).
 */

export const CHILD_PRICE_RATIO = 0.7; // дети 2–11 лет — 70 % стоимости
export const MAX_ADULTS = 6;
export const MAX_CHILDREN = 4;
export const MIN_DAYS_BEFORE_DEPARTURE = 3; // бронировать можно не позже чем за 3 дня
export const DEPARTURES_SHOWN = 10;

export function calcTotal(pricePerAdult: number, adults: number, children: number): number {
  return Math.round(pricePerAdult * adults + pricePerAdult * CHILD_PRICE_RATIO * children);
}

export function toISODate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function addDays(iso: string, days: number): string {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return toISODate(d);
}

/**
 * Ближайшие даты вылета: тур отправляется раз в неделю в определённый день
 * (weekday: 0 — воскресенье … 6 — суббота).
 */
export function upcomingDepartures(
  weekday: number,
  today: string = toISODate(new Date()),
  count: number = DEPARTURES_SHOWN,
): string[] {
  let cursor = addDays(today, MIN_DAYS_BEFORE_DEPARTURE);
  const cursorDay = new Date(`${cursor}T00:00:00Z`).getUTCDay();
  cursor = addDays(cursor, (weekday - cursorDay + 7) % 7);
  const result: string[] = [];
  for (let i = 0; i < count; i++) result.push(addDays(cursor, i * 7));
  return result;
}

/** Ближайший вылет не раньше указанной даты (для поиска «Даты» на главной). */
export function firstDepartureFrom(weekday: number, fromISO: string, today?: string): string {
  const base = today ?? toISODate(new Date());
  const start = fromISO > base ? fromISO : base;
  const minDay = addDays(base, MIN_DAYS_BEFORE_DEPARTURE);
  const from = start > minDay ? start : minDay;
  const day = new Date(`${from}T00:00:00Z`).getUTCDay();
  return addDays(from, (weekday - day + 7) % 7);
}

export function isValidDeparture(weekday: number, dateISO: string, today?: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateISO)) return false;
  const base = today ?? toISODate(new Date());
  if (dateISO < addDays(base, MIN_DAYS_BEFORE_DEPARTURE)) return false;
  return new Date(`${dateISO}T00:00:00Z`).getUTCDay() === weekday;
}

const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // без похожих 0/O, 1/I

export function generateBookingCode(random: () => number = Math.random): string {
  let code = "";
  for (let i = 0; i < 6; i++) code += CODE_ALPHABET[Math.floor(random() * CODE_ALPHABET.length)];
  return `TR-${code}`;
}

/** Отменить или изменить бронь можно, пока до вылета больше MIN_DAYS_BEFORE_DEPARTURE дней. */
export function canModifyBooking(startISO: string, status: string, today: string = toISODate(new Date())): boolean {
  return status === "confirmed" && startISO >= addDays(today, MIN_DAYS_BEFORE_DEPARTURE);
}
