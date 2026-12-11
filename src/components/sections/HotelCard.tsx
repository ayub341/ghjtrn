import Link from "next/link";
import { Photo } from "@/components/ui/Photo";
import type { Hotel } from "@/lib/hotels";
import { formatPrice } from "@/lib/format";

export const stars = (n: number | null) => (n ? "★".repeat(n) : null);

/** Проживание: крупное фото, место и цена тура, в который оно входит. */
export function HotelCard({ hotel, place, price, wide = false }: { hotel: Hotel; place: string; price: number | null; wide?: boolean }) {
  return (
    <Link href={`/hotels/${hotel.slug}`} className="group flex h-full flex-col overflow-hidden rounded-xl border border-divider bg-card" data-testid="hotel-card">
      <span className={wide ? "relative block h-[240px] md:h-[300px]" : "relative block h-[190px]"}>
        <Photo id={hotel.photos[0]} alt="" sizes={wide ? "(min-width: 768px) 600px, 100vw" : "(min-width: 768px) 380px, 100vw"} className="transition-opacity group-hover:opacity-90" />
      </span>
      <span className="flex flex-1 flex-col p-4 md:p-5">
        <span className="flex flex-wrap items-baseline justify-between gap-x-3 text-[13px] text-muted">
          <span>{place}</span>
          {hotel.stars ? <span className="text-warn" aria-label={`${hotel.stars} звёзд`}>{stars(hotel.stars)}</span> : <span>{hotel.kind}</span>}
        </span>
        <span className="mt-1 text-[18px] leading-snug font-bold group-hover:text-primary">{hotel.title}</span>
        <span className="mt-1 text-[14px] text-muted">{hotel.amenities.slice(0, 3).join(" · ")}</span>
        {price !== null && <span className="mt-auto pt-4 text-[15px]">Тур с проживанием <b className="whitespace-nowrap">от {formatPrice(price)}</b></span>}
      </span>
    </Link>
  );
}
