import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { SearchForm } from "@/components/sections/SearchForm";
import { DestinationCard } from "@/components/sections/DestinationCard";
import { DepartureBoard } from "@/components/sections/DepartureBoard";
import { SeasonCalendar } from "@/components/sections/SeasonCalendar";
import { HotelCard } from "@/components/sections/HotelCard";
import { Photo } from "@/components/ui/Photo";
import { ButtonLink } from "@/components/ui/Button";
import { parseFilters } from "@/lib/catalog";
import { upcomingDepartures } from "@/lib/booking-rules";
import { HOTELS } from "@/lib/hotels";
import { destinationNames, getTour, listDestinations, searchTours } from "@/server/tours";
import { getCurrentUser } from "@/server/auth";

export const dynamic = "force-dynamic";

// Мозаика: крупный слева, широкий сверху, два малых, снизу два широких
const MOSAIC = ["md:col-span-2 md:row-span-2", "md:col-span-2", "", "", "md:col-span-2", "md:col-span-2"];

const TERMS = [
  ["Дети 2–11 лет", "70 % стоимости тура"],
  ["Перенос и отмена", "бесплатно за 3 дня до вылета"],
  ["Оплата", "сразу или позже, из кабинета"],
];

const h2 = "text-[24px] leading-tight font-bold tracking-[-0.4px] md:text-[30px]";

export default async function HomePage() {
  const user = await getCurrentUser();
  const destinations = listDestinations();
  const tours = searchTours(parseFilters({}));
  const departures = tours
    .map((tour) => ({ tour, date: upcomingDepartures(tour.weekday)[0] }))
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 6);
  const cheap = searchTours(parseFilters({ max: "200000" })).length;
  const month = new Date().getUTCMonth() + 1;
  return (
    <>
      <Header />
      <section className="relative">
        <div className="relative h-[400px] md:h-[500px]">
          <Photo id="kolsai" sizes="100vw" priority />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/35 to-black/20" aria-hidden />
          <div className="container-page relative flex h-full flex-col justify-end pb-28 text-white md:pb-36">
            <h1 className="max-w-[18ch] text-[34px] leading-[1.08] font-bold tracking-[-0.8px] md:text-[52px]">Туры с вылетом из Алматы</h1>
            <p className="mt-3 max-w-[52ch] text-[17px] text-white/95 md:text-[18px]">Море, горы и города в {destinations.length} направлениях. Даты, отель и полная цена видны до бронирования.</p>
          </div>
        </div>
        <div className="container-page relative -mt-20 md:-mt-24"><SearchForm destinations={destinationNames()} /></div>
      </section>

      <main id="main">
        <dl className="container-page grid gap-x-8 gap-y-2 pt-6 text-[15px] md:grid-cols-3">
          {TERMS.map(([k, v]) => <div key={k} className="flex flex-wrap gap-x-2 border-l-2 border-cta pl-3"><dt className="font-semibold">{k}</dt><dd className="text-muted">{v}</dd></div>)}
        </dl>

        <section className="container-page pt-14 md:pt-20" aria-labelledby="dep">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 id="dep" className={h2}>Ближайшие вылеты</h2>
            <Link href="/tours" className="font-semibold text-primary hover:underline">Весь каталог</Link>
          </div>
          <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_340px]">
            <DepartureBoard rows={departures} />
            <Link href="/offers#budget" className="group relative flex min-h-[260px] flex-col justify-end overflow-hidden rounded-xl">
              <Photo id="charyn" alt="" sizes="(min-width: 1024px) 340px, 100vw" />
              <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" aria-hidden />
              <span className="relative p-5 text-white">
                <span className="block text-[21px] leading-tight font-bold">До 200 000 ₸ за взрослого</span>
                <span className="mt-1 block text-[15px] text-white/90">Вариантов: {cheap} — Чарын, Кольсай, Иссык-Куль</span>
              </span>
            </Link>
          </div>
        </section>

        <section className="container-page pt-14 md:pt-20" aria-labelledby="popular-title">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 id="popular-title" className={h2}>Популярные направления</h2>
            <Link href="/destinations" className="font-semibold text-primary hover:underline">Все направления →</Link>
          </div>
          <div className="mt-6 grid gap-3 sm:grid-cols-2 md:auto-rows-[230px] md:grid-cols-4">
            {destinations.slice(0, 6).map((d, i) => <DestinationCard key={d.slug} destination={d} className={MOSAIC[i]} sizes={i === 0 ? "(min-width: 768px) 600px, 100vw" : "(min-width: 768px) 600px, 50vw"} />)}
          </div>
        </section>

        <section className="mt-14 border-y border-divider bg-card py-12 md:mt-20 md:py-16" aria-labelledby="season">
          <div className="container-page">
            <h2 id="season" className={h2}>Лучшие месяцы для поездки</h2>
            <p className="mt-2 max-w-[60ch] text-muted">Закрашены месяцы с лучшей погодой. Текущий месяц выделен в шапке таблицы.</p>
            <div className="mt-6"><SeasonCalendar destinations={destinations} month={month} /></div>
          </div>
        </section>

        <section className="container-page pt-14 md:pt-20" aria-labelledby="hotels">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="hotels" className={h2}>Где вы будете жить</h2>
              <p className="mt-2 text-muted">Проживание уже входит в цену тура</p>
            </div>
            <Link href="/hotels" className="font-semibold text-primary hover:underline">Все отели</Link>
          </div>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {[HOTELS[0], HOTELS[1], HOTELS[8]].map((h) => (
              <HotelCard key={h.slug} hotel={h} place={destinations.find((d) => d.slug === h.destination)?.name ?? ""} price={Math.min(...h.tours.map((t) => getTour(t)?.price ?? Infinity))} />
            ))}
          </div>
        </section>

        {!user && (
          <section className="container-page pt-14 md:pt-20">
            <div className="flex flex-col gap-4 border-t border-line pt-8 md:flex-row md:items-center md:justify-between">
              <p className="max-w-[60ch] text-[17px]"><b>Сохраняйте туры и следите за бронями.</b> <span className="text-muted">В кабинете можно оплатить поездку, перенести даты или отменить её.</span></p>
              <ButtonLink href="/register" variant="outline" size="lg">Создать аккаунт</ButtonLink>
            </div>
          </section>
        )}
      </main>
      <Footer />
    </>
  );
}
