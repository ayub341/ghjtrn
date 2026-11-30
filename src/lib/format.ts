/** Форматирование чисел, дат и русских окончаний. Без зависимостей — удобно тестировать. */

const priceFormatter = new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 0 });

/** 289000 → «289 000 ₸» */
export function formatPrice(value: number): string {
  return `${priceFormatter.format(Math.round(value))} ₸`;
}

/**
 * Русское склонение по числу: plural(5, ["ночь", "ночи", "ночей"]) → «ночей».
 */
export function plural(n: number, forms: [string, string, string]): string {
  const abs = Math.abs(n) % 100;
  const last = abs % 10;
  if (abs > 10 && abs < 20) return forms[2];
  if (last > 1 && last < 5) return forms[1];
  if (last === 1) return forms[0];
  return forms[2];
}

export const nightsLabel = (n: number) => `${n} ${plural(n, ["ночь", "ночи", "ночей"])}`;

export function travelersLabel(adults: number, children = 0): string {
  const parts = [`${adults} ${plural(adults, ["взрослый", "взрослых", "взрослых"])}`];
  if (children > 0) parts.push(`${children} ${plural(children, ["ребёнок", "ребёнка", "детей"])}`);
  return parts.join(", ");
}

const dateFormatter = new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const shortDateFormatter = new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "long", timeZone: "UTC" });
const weekdayFormatter = new Intl.DateTimeFormat("ru-RU", { weekday: "short", timeZone: "UTC" });

/** Даты храним строками ISO «2026-12-05» и считаем в UTC, чтобы не зависеть от часового пояса сервера. */
export function parseISODate(iso: string): Date {
  return new Date(`${iso}T00:00:00Z`);
}

export function formatDate(iso: string): string {
  return dateFormatter.format(parseISODate(iso)).replace(" г.", "");
}

export function formatDateShort(iso: string): string {
  return shortDateFormatter.format(parseISODate(iso));
}

export function formatWeekday(iso: string): string {
  return weekdayFormatter.format(parseISODate(iso));
}

export function formatDateRange(startISO: string, endISO: string): string {
  return `${formatDateShort(startISO)} – ${formatDate(endISO)}`;
}

export function formatDateTime(value: string): string {
  return new Intl.DateTimeFormat("ru-RU", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Almaty",
  }).format(new Date(value));
}
