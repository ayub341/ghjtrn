/** Справочники и разбор параметров каталога. */

export const TOUR_TYPES = {
  beach: "Пляжный отдых",
  city: "Городской тур",
  nature: "Горы и природа",
  excursion: "Экскурсионный",
} as const;

export type TourType = keyof typeof TOUR_TYPES;
export const TOUR_TYPE_KEYS = Object.keys(TOUR_TYPES) as TourType[];

export const SORT_OPTIONS = {
  popular: "По популярности",
  "price-asc": "Сначала дешевле",
  "price-desc": "Сначала дороже",
  nights: "По длительности",
} as const;

export type SortKey = keyof typeof SORT_OPTIONS;

export const DURATION_OPTIONS = {
  short: { label: "До 4 ночей", min: 1, max: 4 },
  week: { label: "5–7 ночей", min: 5, max: 7 },
  long: { label: "8 ночей и больше", min: 8, max: 60 },
} as const;

export type DurationKey = keyof typeof DURATION_OPTIONS;

export type TourFilters = {
  q: string;
  types: TourType[];
  maxPrice: number | null;
  duration: DurationKey | null;
  date: string | null;
  adults: number;
  sort: SortKey;
  destination: string | null;
};

type Params = Record<string, string | string[] | undefined>;

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
const all = (v: string | string[] | undefined) => (Array.isArray(v) ? v : v ? [v] : []);

function positiveInt(raw: string, max: number): number | null {
  const n = Number(raw.replace(/\s/g, ""));
  if (!Number.isFinite(n) || n <= 0) return null;
  return Math.min(Math.floor(n), max);
}

/** Превращает строку запроса (?type=beach&max=300000…) в проверенные фильтры. */
export function parseFilters(params: Params): TourFilters {
  const sortRaw = first(params.sort);
  const dateRaw = first(params.date);
  return {
    q: first(params.q).trim().slice(0, 60),
    types: all(params.type).filter((t): t is TourType => t in TOUR_TYPES),
    maxPrice: positiveInt(first(params.max), 100_000_000),
    duration: first(params.duration) in DURATION_OPTIONS ? (first(params.duration) as DurationKey) : null,
    date: /^\d{4}-\d{2}-\d{2}$/.test(dateRaw) ? dateRaw : null,
    adults: positiveInt(first(params.adults), 6) ?? 2,
    sort: sortRaw in SORT_OPTIONS ? (sortRaw as SortKey) : "popular",
    destination: first(params.destination) || null,
  };
}
