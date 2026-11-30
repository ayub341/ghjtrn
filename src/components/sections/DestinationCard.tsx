import Link from "next/link";
import type { Destination } from "@/server/tours";
import { formatPrice } from "@/lib/format";
import { TravelArt } from "./TravelArt";

/** Карточка направления из макета: иллюстрация 320 px, белая плашка снизу, «от … ₸». */
export function DestinationCard({ destination }: { destination: Destination }) {
  return (
    <Link
      href={`/destinations/${destination.slug}`}
      className="group relative flex min-h-[260px] flex-col justify-end overflow-hidden rounded-xl p-5 transition-transform duration-200 hover:-translate-y-1 md:min-h-[320px]"
    >
      <div className="absolute inset-0 transition-transform duration-500 group-hover:scale-105">
        <TravelArt scene={destination.scene} gradient={destination.gradient} />
      </div>
      <div className="relative rounded-lg bg-white p-4">
        <h3 className="font-display text-[20px] font-bold text-ink">{destination.name}</h3>
        <p className="pt-1 text-[14px] text-muted">{destination.country}</p>
        {destination.minPrice !== null && (
          <p className="pt-3 text-[14px] font-semibold text-brand-700">от {formatPrice(destination.minPrice)}</p>
        )}
      </div>
    </Link>
  );
}
