/** Сезоны направлений (месяцы 1–12). Соответствуют полю bestSeason в seed-data.ts. */
export const MONTHS = ["янв", "фев", "мар", "апр", "май", "июн", "июл", "авг", "сен", "окт", "ноя", "дек"];

export const SEASONS: Record<string, number[]> = {
  istanbul: [4, 5, 6, 9, 10, 11],
  dubai: [10, 11, 12, 1, 2, 3, 4],
  tbilisi: [5, 6, 7, 8, 9, 10],
  almaty: [6, 7, 8, 9, 12, 1, 2, 3],
  baku: [4, 5, 6, 9, 10],
  antalya: [5, 6, 7, 8, 9, 10],
  samarkand: [4, 5, 9, 10],
  "issyk-kul": [7, 8],
};
