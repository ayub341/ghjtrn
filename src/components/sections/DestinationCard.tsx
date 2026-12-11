import Link from "next/link";
import type { Destination } from "@/server/tours";
import { formatPrice, plural } from "@/lib/format";
import { destinationPhotos } from "@/lib/gallery";
import { Photo } from "@/components/ui/Photo";
import { cn } from "@/lib/cn";

/** Направление: фотография с подписью поверх. Размер задаёт сетка страницы через className. */
export function DestinationCard({ destination: d, className, sizes = "(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw" }: { destination: Destination; className?: string; sizes?: string }) {
  return (
    <Link href={`/destinations/${d.slug}`} className={cn("group relative flex min-h-[220px] flex-col justify-end overflow-hidden rounded-xl", className)}>
      <Photo id={destinationPhotos(d.slug)[0]} sizes={sizes} alt="" className="transition-transform duration-500 group-hover:scale-[1.03]" />
      <span className="absolute inset-x-0 bottom-0 h-3/4 bg-gradient-to-t from-black/80 to-transparent" aria-hidden />
      <span className="relative flex flex-wrap items-end justify-between gap-x-3 gap-y-1 p-4 text-white md:p-5">
        <span>
          <span className="block text-[20px] leading-tight font-bold">{d.name}</span>
          <span className="block text-[14px] text-white/90">{d.country} · {d.tourCount} {plural(d.tourCount, ["тур", "тура", "туров"])}</span>
        </span>
        {d.minPrice !== null && <span className="shrink-0 text-[15px] font-semibold">от {formatPrice(d.minPrice)}</span>}
      </span>
    </Link>
  );
}
