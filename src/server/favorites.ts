import "server-only";
import { db } from "./db";
import { getTourById, type Tour } from "./tours";

export function favoriteIds(userId: number | undefined): Set<number> {
  if (!userId) return new Set();
  const rows = db.prepare("SELECT tour_id FROM favorites WHERE user_id = ?").all(userId) as { tour_id: number }[];
  return new Set(rows.map((r) => r.tour_id));
}

export function toggleFavorite(userId: number, tourId: number): boolean {
  const exists = db.prepare("SELECT 1 FROM favorites WHERE user_id = ? AND tour_id = ?").get(userId, tourId);
  if (exists) {
    db.prepare("DELETE FROM favorites WHERE user_id = ? AND tour_id = ?").run(userId, tourId);
    return false;
  }
  db.prepare("INSERT INTO favorites (user_id, tour_id) VALUES (?, ?)").run(userId, tourId);
  return true;
}

export function listFavorites(userId: number): Tour[] {
  const rows = db.prepare("SELECT tour_id FROM favorites WHERE user_id = ? ORDER BY created_at DESC").all(userId) as { tour_id: number }[];
  return rows.map((r) => getTourById(r.tour_id)).filter((t): t is Tour => t !== null);
}
