import Image from "next/image";
import { PHOTOS, type PhotoId } from "@/lib/photos";
import { cn } from "@/lib/cn";

/**
 * Фотография из public/photos: заполняет родителя (он должен быть relative).
 * next/image выбирает готовый WebP нужной ширины (scripts/photos.mjs) и грузит его лениво.
 */
export function Photo({ id, sizes, className, priority, alt }: { id: PhotoId; sizes: string; className?: string; priority?: boolean; alt?: string }) {
  const p = PHOTOS[id];
  return <Image src={p.src} alt={alt ?? p.alt} fill sizes={sizes} priority={priority} className={cn("bg-photo object-cover", className)} style={{ objectPosition: p.focus }} />;
}
