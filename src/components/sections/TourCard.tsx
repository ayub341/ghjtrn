import Link from "next/link";
import type { Tour } from "@/server/tours";
import { TOUR_TYPES } from "@/lib/catalog";
import { formatDateShort, formatPrice, nightsLabel } from "@/lib/format";
import { upcomingDepartures } from "@/lib/booking-rules";
import { tourPhotos } from "@/lib/gallery";
import { ButtonLink } from "@/components/ui/Button";
import { Photo } from "@/components/ui/Photo";
import { FavoriteButton } from "./FavoriteButton";

/** Карточка тура в списке: фото, условия и отдельная колонка с ценой. */
export function TourCard({ tour, favorite, query = "" }: { tour: Tour; favorite: boolean; query?: string }) {
  // query — параметры поиска (дата, число взрослых), чтобы на странице тура они уже были выбраны
  const href = `/tours/${tour.slug}${query ? `?${query}` : ""}`;
  return (
    <article className="grid overflow-hidden rounded-xl border border-divider bg-card sm:grid-cols-[220px_1fr] md:grid-cols-[250px_1fr_190px]" data-testid="tour-card">
      <div className="relative h-[200px] sm:h-auto sm:min-h-[220px]">
        <Link href={href} className="absolute inset-0" tabIndex={-1} aria-hidden>
          <Photo id={tourPhotos(tour.slug, tour.destination.slug)[0]} alt="" sizes="(min-width: 640px) 250px, 100vw" />
        </Link>
        <div className="absolute top-3 right-3"><FavoriteButton tourSlug={tour.slug} initial={favorite} title={tour.title} /></div>
      </div>
      <div className="flex min-w-0 flex-col gap-2 p-4 md:p-5">
        <p className="text-[13px] font-medium text-muted">{TOUR_TYPES[tour.type]}</p>
        <h3 className="text-[19px] leading-snug font-bold"><Link href={href} className="hover:text-primary">{tour.title}</Link></h3>
        <dl className="mt-1 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-[14px]">
          <dt className="text-muted">Вылет</dt><dd>{formatDateShort(upcomingDepartures(tour.weekday)[0])}, {nightsLabel(tour.nights)}</dd>
          <dt className="text-muted">Жильё</dt><dd>{tour.hotel}</dd>
          <dt className="text-muted">Входит</dt><dd>{tour.includes.join(", ")}</dd>
        </dl>
      </div>
      <div className="flex items-end justify-between gap-3 border-t border-divider p-4 sm:col-span-2 md:col-span-1 md:flex-col md:items-stretch md:justify-end md:border-t-0 md:border-l md:p-5">
        <div className="md:text-right">
          <p className="font-display text-[21px] leading-tight font-bold whitespace-nowrap tabular-nums">от {formatPrice(tour.price)}</p>
          <span className="text-[13px] text-muted">за взрослого</span>
        </div>
        <ButtonLink href={`${href}#booking`} variant="accent" size="md" className="px-4" aria-label={`Забронировать: ${tour.title}`}>Забронировать</ButtonLink>
      </div>
    </article>
  );
}
