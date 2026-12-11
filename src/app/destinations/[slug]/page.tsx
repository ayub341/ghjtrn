import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { TourCard } from "@/components/sections/TourCard";
import { HotelCard } from "@/components/sections/HotelCard";
import { Photo } from "@/components/ui/Photo";
import { ArrowLeftIcon } from "@/components/icons";
import { destinationPhotos } from "@/lib/gallery";
import { HOTELS } from "@/lib/hotels";
import { MONTHS, SEASONS } from "@/lib/seasons";
import { getDestination, getTour, toursByDestination } from "@/server/tours";
import { getCurrentUser } from "@/server/auth";
import { favoriteIds } from "@/server/favorites";
import { cn } from "@/lib/cn";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const d = getDestination((await params).slug);
  return d ? { title: `${d.name}, ${d.country}`, description: d.summary } : { title: "Направление не найдено" };
}

export default async function DestinationPage({ params }: Props) {
  const destination = getDestination((await params).slug);
  if (!destination) notFound();
  const tours = toursByDestination(destination.slug);
  const hotels = HOTELS.filter((h) => h.destination === destination.slug);
  const user = await getCurrentUser();
  const favorites = favoriteIds(user?.id);
  const [cover, ...rest] = destinationPhotos(destination.slug);
  const facts = [["Лучшее время", destination.bestSeason], ["В пути", destination.flightTime], ["Виза для граждан РК", destination.visa]];

  return (
    <>
      <Header />
      <section className="relative h-[340px] md:h-[440px]">
        <Photo id={cover} sizes="100vw" priority />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/30" aria-hidden />
        <div className="container-page relative flex h-full flex-col justify-between py-4 text-white md:pb-8">
          <Link href="/destinations" className="inline-flex min-h-11 items-center gap-2 self-start text-[15px] font-medium hover:underline"><ArrowLeftIcon className="size-4" /> Все направления</Link>
          <div>
            <h1 className="text-[38px] leading-none font-bold tracking-[-0.8px] md:text-[56px]">{destination.name}</h1>
            <p className="mt-3 max-w-[56ch] text-[17px] text-white/95">{destination.country}. {destination.summary}</p>
          </div>
        </div>
      </section>
      <main id="main" className="pb-16">
        <dl className="border-b border-divider bg-card">
          <div className="container-page grid sm:grid-cols-3 sm:divide-x sm:divide-divider">
            {facts.map(([k, v]) => <div key={k} className="py-4 sm:px-6 sm:first:pl-0"><dt className="text-[13px] text-muted">{k}</dt><dd className="font-semibold">{v}</dd></div>)}
          </div>
        </dl>
        <div className="container-page grid gap-8 pt-10 lg:grid-cols-[1fr_1.1fr] lg:gap-12">
          <section>
            <h2 className="text-[24px] font-bold">О направлении</h2>
            <p className="mt-3 max-w-[62ch] text-[17px] leading-[1.65]">{destination.description}</p>
            <h3 className="mt-7 text-[15px] font-semibold">Сезон</h3>
            <ol className="mt-2 grid grid-cols-12 gap-1">
              {MONTHS.map((m, i) => {
                const good = SEASONS[destination.slug]?.includes(i + 1);
                return <li key={m} className="relative text-center text-[12px] text-muted"><span className={cn("mb-1 block h-4 rounded-sm", good ? "bg-primary" : "bg-surface")} /><span aria-hidden>{m}</span><span className="sr-only">{m}: {good ? "лучшее время" : "не сезон"}</span></li>;
              })}
            </ol>
            <p className="mt-4 text-[14px] text-muted">Правила въезда могут меняться — проверяйте их перед поездкой.</p>
          </section>
          <div className="grid h-[300px] grid-cols-3 grid-rows-2 gap-2 overflow-hidden rounded-xl md:h-[380px]">
            {rest.slice(0, 3).map((id, i) => <div key={id} className={cn("relative", i === 0 ? "col-span-2 row-span-2" : "")}><Photo id={id} sizes={i === 0 ? "420px" : "210px"} /></div>)}
          </div>
        </div>
        <section className="container-page pt-12" aria-labelledby="tours-title">
          <h2 id="tours-title" className="text-[24px] font-bold">Туры: {destination.name}</h2>
          <div className="mt-5 flex flex-col gap-4">{tours.map((t) => <TourCard key={t.id} tour={t} favorite={favorites.has(t.id)} />)}</div>
        </section>
        {hotels.length > 0 && (
          <section className="container-page pt-12">
            <h2 className="text-[24px] font-bold">Где жить</h2>
            <div className={cn("mt-5 grid gap-4", hotels.length > 1 && "md:grid-cols-2")}>{hotels.map((h) => <HotelCard key={h.slug} hotel={h} wide place={h.area} price={Math.min(...h.tours.map((t) => getTour(t)?.price ?? Infinity))} />)}</div>
          </section>
        )}
      </main>
      <Footer />
    </>
  );
}
