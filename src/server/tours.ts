import "server-only";
import { db } from "./db";
import { DURATION_OPTIONS, type TourFilters, type TourType } from "@/lib/catalog";
import { firstDepartureFrom } from "@/lib/booking-rules";
import type { SceneKind } from "./seed-data";

export type Destination = {
  id: number;
  slug: string;
  name: string;
  country: string;
  scene: SceneKind;
  gradient: [string, string];
  popular: number;
  summary: string;
  description: string;
  bestSeason: string;
  flightTime: string;
  visa: string;
  minPrice: number | null;
  tourCount: number;
};

export type Tour = {
  id: number;
  slug: string;
  title: string;
  type: TourType;
  nights: number;
  price: number;
  includes: string[];
  summary: string;
  description: string;
  highlights: string[];
  program: { title: string; text: string }[];
  weekday: number;
  popularity: number;
  hotel: string;
  destination: Pick<Destination, "slug" | "name" | "country" | "scene" | "gradient">;
};

type Row = Record<string, string | number | null>;

const DEST_SELECT = `
  SELECT d.*, MIN(t.price) AS min_price, COUNT(t.id) AS tour_count
  FROM destinations d LEFT JOIN tours t ON t.destination_id = d.id`;

function mapDestination(r: Row): Destination {
  return {
    id: Number(r.id),
    slug: String(r.slug),
    name: String(r.name),
    country: String(r.country),
    scene: String(r.scene) as SceneKind,
    gradient: [String(r.gradient_from), String(r.gradient_to)],
    popular: Number(r.popular),
    summary: String(r.summary),
    description: String(r.description),
    bestSeason: String(r.best_season),
    flightTime: String(r.flight_time),
    visa: String(r.visa),
    minPrice: r.min_price === null ? null : Number(r.min_price),
    tourCount: Number(r.tour_count),
  };
}

const TOUR_SELECT = `
  SELECT t.*, d.slug AS d_slug, d.name AS d_name, d.country AS d_country, d.scene AS d_scene,
         d.gradient_from AS d_from, d.gradient_to AS d_to
  FROM tours t JOIN destinations d ON d.id = t.destination_id`;

function mapTour(r: Row): Tour {
  return {
    id: Number(r.id),
    slug: String(r.slug),
    title: String(r.title),
    type: String(r.type) as TourType,
    nights: Number(r.nights),
    price: Number(r.price),
    includes: JSON.parse(String(r.includes)),
    summary: String(r.summary),
    description: String(r.description),
    highlights: JSON.parse(String(r.highlights)),
    program: JSON.parse(String(r.program)),
    weekday: Number(r.weekday),
    popularity: Number(r.popularity),
    hotel: String(r.hotel),
    destination: {
      slug: String(r.d_slug),
      name: String(r.d_name),
      country: String(r.d_country),
      scene: String(r.d_scene) as SceneKind,
      gradient: [String(r.d_from), String(r.d_to)],
    },
  };
}

export function listDestinations(): Destination[] {
  return (db.prepare(`${DEST_SELECT} GROUP BY d.id ORDER BY CASE WHEN d.popular = 0 THEN 99 ELSE d.popular END, d.name`).all() as Row[])
    .map(mapDestination);
}

export function popularDestinations(limit = 4): Destination[] {
  return listDestinations().slice(0, limit);
}

export function getDestination(slug: string): Destination | null {
  const r = db.prepare(`${DEST_SELECT} WHERE d.slug = ? GROUP BY d.id`).get(slug) as Row | undefined;
  return r && r.id !== null ? mapDestination(r) : null;
}

export function getTour(slug: string): Tour | null {
  const r = db.prepare(`${TOUR_SELECT} WHERE t.slug = ?`).get(slug) as Row | undefined;
  return r ? mapTour(r) : null;
}

export function getTourById(id: number): Tour | null {
  const r = db.prepare(`${TOUR_SELECT} WHERE t.id = ?`).get(id) as Row | undefined;
  return r ? mapTour(r) : null;
}

/** Поиск по каталогу. Все значения передаются параметрами «?» — это защищает от SQL-инъекций. */
export function searchTours(filters: TourFilters): Tour[] {
  const where: string[] = [];
  const params: (string | number)[] = [];

  if (filters.types.length) {
    where.push(`t.type IN (${filters.types.map(() => "?").join(",")})`);
    params.push(...filters.types);
  }
  if (filters.maxPrice) {
    where.push("t.price <= ?");
    params.push(filters.maxPrice);
  }
  if (filters.duration) {
    const { min, max } = DURATION_OPTIONS[filters.duration];
    where.push("t.nights BETWEEN ? AND ?");
    params.push(min, max);
  }
  if (filters.destination) {
    where.push("d.slug = ?");
    params.push(filters.destination);
  }

  const order = {
    popular: "t.popularity DESC",
    "price-asc": "t.price ASC",
    "price-desc": "t.price DESC",
    nights: "t.nights ASC, t.price ASC",
  }[filters.sort];

  const sql = `${TOUR_SELECT} ${where.length ? `WHERE ${where.join(" AND ")}` : ""} ORDER BY ${order}`;
  let result = (db.prepare(sql).all(...params) as Row[]).map(mapTour);

  // Текстовый поиск делаем в JS: функция LOWER в SQLite не понимает кириллицу.
  if (filters.q) {
    const q = filters.q.toLocaleLowerCase("ru");
    result = result.filter((t) =>
      [t.title, t.destination.name, t.destination.country].some((s) => s.toLocaleLowerCase("ru").includes(q)),
    );
  }
  return result;
}

export function toursByDestination(slug: string): Tour[] {
  return (db.prepare(`${TOUR_SELECT} WHERE d.slug = ? ORDER BY t.popularity DESC`).all(slug) as Row[]).map(mapTour);
}

export function similarTours(tour: Tour, limit = 3): Tour[] {
  return (db.prepare(`${TOUR_SELECT} WHERE t.id != ? ORDER BY (t.type = ?) DESC, (d.slug = ?) DESC, t.popularity DESC LIMIT ?`)
    .all(tour.id, tour.type, tour.destination.slug, limit) as Row[]).map(mapTour);
}

export function nearestDeparture(tour: Tour, from?: string | null): string {
  return firstDepartureFrom(tour.weekday, from ?? "");
}

export function destinationNames(): { slug: string; name: string; country: string }[] {
  return db.prepare("SELECT slug, name, country FROM destinations ORDER BY name").all() as {
    slug: string; name: string; country: string;
  }[];
}
