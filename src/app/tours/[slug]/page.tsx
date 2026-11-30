import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { TravelArt } from "@/components/sections/TravelArt";
import { TourCard } from "@/components/sections/TourCard";
import { FavoriteButton } from "@/components/sections/FavoriteButton";
import { BookingStarter } from "@/components/sections/BookingStarter";
import { StepNumber } from "@/components/ui/StepNumber";
import { ArrowLeftIcon, CalendarIcon, CheckIcon, HotelIcon, MoonIcon, PinIcon } from "@/components/icons";
import { getTour, similarTours } from "@/server/tours";
import { getCurrentUser } from "@/server/auth";
import { favoriteIds } from "@/server/favorites";
import { TOUR_TYPES } from "@/lib/catalog";
import { formatDate, formatPrice, formatWeekday, nightsLabel } from "@/lib/format";
import { firstDepartureFrom, upcomingDepartures } from "@/lib/booking-rules";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | undefined>> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const tour = getTour((await params).slug);
  return tour ? { title: tour.title, description: tour.description } : { title: "Тур не найден" };
}

const WEEKDAYS = ["воскресеньям", "понедельникам", "вторникам", "средам", "четвергам", "пятницам", "субботам"];

export default async function TourPage({ params, searchParams }: Props) {
  const tour = getTour((await params).slug);
  if (!tour) notFound();
  const query = await searchParams;
  const user = await getCurrentUser();
  const favorites = favoriteIds(user?.id);
  const departures = upcomingDepartures(tour.weekday);
  const wanted = query.date && /^\d{4}-\d{2}-\d{2}$/.test(query.date) ? firstDepartureFrom(tour.weekday, query.date) : departures[0];
  const options = (departures.includes(wanted) ? departures : [wanted, ...departures]).map((d) => ({
    value: d, label: `${formatDate(d)}, ${formatWeekday(d)}`,
  }));
  const adults = Math.min(Math.max(Number(query.adults) || 2, 1), 6);

  return (
    <>
      <Header />
      <main id="main" className="pb-16">
        <div className="bg-brand-900 pb-28 md:pb-32">
          <div className="container-page pt-2 md:pt-4">
            <Link href="/tours" className="inline-flex min-h-11 items-center gap-2 text-[15px] font-medium text-on-dark hover:text-white">
              <ArrowLeftIcon className="size-4" /> Все туры
            </Link>
          </div>
        </div>
        <div className="container-page -mt-24 md:-mt-28">
          <div className="relative h-[220px] overflow-hidden rounded-xl shadow-soft sm:h-[320px] md:h-[380px] md:rounded-2xl">
            <TravelArt scene={tour.destination.scene} gradient={tour.destination.gradient} label={`Иллюстрация: ${tour.destination.name}`} />
          </div>

          <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px] lg:items-start">
            <article className="flex flex-col gap-6">
              <div>
                <p className="text-[14px] font-semibold text-brand-700">{TOUR_TYPES[tour.type]}</p>
                <h1 className="mt-2 text-[32px] leading-tight font-extrabold tracking-[-1px] text-ink md:text-[44px]">{tour.title}</h1>
                <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-[15px] text-muted">
                  <li className="flex items-center gap-2">
                    <PinIcon className="size-5 text-brand-700" />
                    <Link href={`/destinations/${tour.destination.slug}`} className="hover:text-brand-700 hover:underline">
                      {tour.destination.name}, {tour.destination.country}
                    </Link>
                  </li>
                  <li className="flex items-center gap-2"><MoonIcon className="size-5 text-brand-700" /> {nightsLabel(tour.nights)}</li>
                  <li className="flex items-center gap-2"><CalendarIcon className="size-5 text-brand-700" /> вылеты по {WEEKDAYS[tour.weekday]}</li>
                  <li className="flex items-center gap-2"><HotelIcon className="size-5 text-brand-700" /> {tour.hotel}</li>
                </ul>
                <div className="mt-5">
                  <FavoriteButton tourSlug={tour.slug} initial={favorites.has(tour.id)} title={tour.title} variant="inline" />
                </div>
              </div>

              <section className="rounded-xl bg-white p-6 md:p-8">
                <h2 className="text-[22px] font-bold">О туре</h2>
                <p className="mt-3 text-[16px] leading-[1.6] text-muted">{tour.description}</p>
                <h3 className="mt-6 text-[18px] font-bold">Что входит</h3>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {tour.includes.map((item) => (
                    <li key={item} className="rounded-full bg-brand-100 px-4 py-2 text-[14px] font-semibold text-brand-900">{item}</li>
                  ))}
                </ul>
                <h3 className="mt-6 text-[18px] font-bold">Главное в поездке</h3>
                <ul className="mt-3 grid gap-3 sm:grid-cols-2">
                  {tour.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-3 text-[15px] text-ink">
                      <CheckIcon className="mt-0.5 size-5 shrink-0 text-brand-700" /> {h}
                    </li>
                  ))}
                </ul>
              </section>

              <section className="rounded-xl bg-white p-6 md:p-8">
                <h2 className="text-[22px] font-bold">Программа</h2>
                <ol className="mt-6 flex flex-col gap-6">
                  {tour.program.map((day, i) => (
                    <li key={i} className="flex gap-4">
                      <StepNumber n={i + 1} size="md" />
                      <div>
                        <p className="font-semibold text-ink">{day.title}</p>
                        <p className="mt-1 text-[15px] leading-[1.5] text-muted">{day.text}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </section>
            </article>

            <aside id="booking" className="scroll-mt-6 rounded-xl bg-white p-6 shadow-soft lg:sticky lg:top-6 md:p-7">
              <p className="text-[14px] text-muted">Цена за взрослого</p>
              <p className="font-display text-[30px] font-extrabold text-ink">{formatPrice(tour.price)}</p>
              <div className="mt-5">
                <BookingStarter slug={tour.slug} price={tour.price} departures={options} defaultDate={wanted} defaultAdults={adults} />
              </div>
              <p className="mt-4 text-[13px] leading-[1.5] text-muted">
                Бесплатная отмена и смена дат — не позднее чем за 3 дня до вылета.
              </p>
            </aside>
          </div>

          <section className="mt-16" aria-labelledby="similar">
            <h2 id="similar" className="text-[28px] font-extrabold tracking-[-0.8px] md:text-[32px]">Похожие туры</h2>
            <div className="mt-6 flex flex-col gap-5">
              {similarTours(tour).map((t) => <TourCard key={t.id} tour={t} favorite={favorites.has(t.id)} />)}
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
