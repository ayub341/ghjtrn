import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/layout/PageHero";
import { Footer } from "@/components/layout/Footer";
import { HotelCard } from "@/components/sections/HotelCard";
import { HOTELS } from "@/lib/hotels";
import { getTour, listDestinations } from "@/server/tours";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "Отели", description: "Где жить в поездке: отели, гостевые дома и пансионаты, которые входят в туры." };

type Props = { searchParams: Promise<{ place?: string | string[] }> };

export default async function HotelsPage({ searchParams }: Props) {
  const raw = (await searchParams).place;
  const destinations = listDestinations().filter((d) => HOTELS.some((h) => h.destination === d.slug));
  const place = destinations.find((d) => d.slug === raw)?.slug ?? null;
  const hotels = HOTELS.filter((h) => !place || h.destination === place);
  const name = (slug: string) => destinations.find((d) => d.slug === slug)?.name ?? "";
  const chip = (active: boolean) => cn("inline-flex min-h-11 shrink-0 items-center rounded-md px-4 text-[15px] font-medium", active ? "bg-primary text-on-primary" : "bg-surface hover:bg-primary-soft");
  return (
    <>
      <PageHero title="Отели" subtitle="Проживание входит в цену тура. Отдельно от тура отели не бронируются.">
        <nav aria-label="Отели по направлениям" className="-mx-4 mt-5 flex gap-2 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0">
          <Link href="/hotels" aria-current={!place ? "page" : undefined} className={chip(!place)}>Все</Link>
          {destinations.map((d) => <Link key={d.slug} href={`/hotels?place=${d.slug}`} aria-current={place === d.slug ? "page" : undefined} className={chip(place === d.slug)}>{d.name}</Link>)}
        </nav>
      </PageHero>
      <main id="main" className="container-page pt-8 pb-16">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-6">
          {hotels.map((h, i) => {
            // первый ряд крупный; если в последнем ряду остаются двое — они тоже крупные
            const tail = (hotels.length - 2) % 3 === 2 && i >= hotels.length - 2;
            const wide = hotels.length > 2 && (i < 2 || tail);
            return (
              <div key={h.slug} className={wide || hotels.length <= 2 ? "lg:col-span-3" : "lg:col-span-2"}>
                <HotelCard hotel={h} wide={wide} place={name(h.destination)} price={Math.min(...h.tours.map((t) => getTour(t)?.price ?? Infinity))} />
              </div>
            );
          })}
        </div>
        <p className="mt-6 text-[14px] text-muted">Отели учебные, фотографии показывают тип размещения, а не конкретную гостиницу.</p>
      </main>
      <Footer />
    </>
  );
}
