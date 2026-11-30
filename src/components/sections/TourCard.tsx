import Link from "next/link";
import type { Tour } from "@/server/tours";
import { TOUR_TYPES } from "@/lib/catalog";
import { formatPrice } from "@/lib/format";
import { ButtonLink } from "@/components/ui/Button";
import { TravelArt } from "./TravelArt";
import { FavoriteButton } from "./FavoriteButton";

/**
 * Карточка тура из макета каталога: картинка 240×180 слева, справа тип, название,
 * краткие условия, цена и оранжевая кнопка «Забронировать». На телефоне — вертикально.
 */
export function TourCard({ tour, favorite, query = "" }: { tour: Tour; favorite: boolean; query?: string }) {
  // query — параметры поиска (дата, число взрослых), чтобы на странице тура они уже были выбраны
  const href = `/tours/${tour.slug}${query ? `?${query}` : ""}`;
  return (
    <article className="relative flex flex-col gap-4 rounded-xl bg-white p-3 sm:flex-row sm:gap-6 sm:p-4" data-testid="tour-card">
      <Link
        href={href}
        className="relative block h-[180px] shrink-0 overflow-hidden rounded-lg sm:w-[240px]"
        tabIndex={-1}
        aria-hidden
      >
        <TravelArt scene={tour.destination.scene} gradient={tour.destination.gradient} />
      </Link>
      <div className="absolute top-5 right-5 sm:top-6 sm:right-6">
        <FavoriteButton tourSlug={tour.slug} initial={favorite} title={tour.title} />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-2.5 px-1 pb-1 sm:py-2 sm:pr-14">
        <p className="text-[13px] font-semibold text-brand-700">{TOUR_TYPES[tour.type]}</p>
        <h3 className="font-display text-[20px] leading-tight font-bold text-ink sm:text-[22px]">
          <Link href={href} className="hover:text-brand-700">{tour.title}</Link>
        </h3>
        <p className="text-[15px] text-muted">{tour.summary}</p>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-3">
          <p className="font-display text-[20px] font-extrabold text-ink">от {formatPrice(tour.price)}</p>
          <ButtonLink href={`${href}#booking`} variant="accent" size="md" aria-label={`Забронировать: ${tour.title}`}>
            Забронировать
          </ButtonLink>
        </div>
      </div>
    </article>
  );
}
