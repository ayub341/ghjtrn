import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { TravelArt } from "@/components/sections/TravelArt";
import { TourCard } from "@/components/sections/TourCard";
import { ArrowLeftIcon, PassportIcon, PlaneIcon, SunIcon } from "@/components/icons";
import { getDestination, toursByDestination } from "@/server/tours";
import { getCurrentUser } from "@/server/auth";
import { favoriteIds } from "@/server/favorites";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const d = getDestination((await params).slug);
  return d ? { title: `${d.name}, ${d.country}`, description: d.summary } : { title: "Направление не найдено" };
}

export default async function DestinationPage({ params }: Props) {
  const destination = getDestination((await params).slug);
  if (!destination) notFound();
  const tours = toursByDestination(destination.slug);
  const user = await getCurrentUser();
  const favorites = favoriteIds(user?.id);
  const facts = [
    { icon: SunIcon, label: "Лучшее время", value: destination.bestSeason },
    { icon: PlaneIcon, label: "В пути", value: destination.flightTime },
    { icon: PassportIcon, label: "Виза для граждан РК", value: destination.visa },
  ];

  return (
    <>
      <section className="relative isolate overflow-hidden">
        <div className="absolute inset-0 -z-10"><TravelArt scene={destination.scene} gradient={destination.gradient} /></div>
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-brand-900/70 via-brand-900/20 to-brand-900/70" />
        <Header transparent />
        <div className="container-page pt-6 pb-14 md:pt-16 md:pb-24">
          <Link href="/destinations" className="inline-flex min-h-11 items-center gap-2 text-[15px] font-medium text-white/90 hover:text-white">
            <ArrowLeftIcon className="size-4" /> Все направления
          </Link>
          <h1 className="mt-4 text-[40px] leading-tight font-extrabold tracking-[-1.5px] text-white md:text-[64px]">{destination.name}</h1>
          <p className="mt-2 text-[18px] font-medium text-white/90 md:text-[20px]">{destination.country}</p>
          <p className="mt-4 max-w-[560px] text-[17px] leading-[1.5] text-white md:text-[18px]">{destination.summary}</p>
        </div>
      </section>
      <main id="main" className="container-page pt-10 pb-16 md:pt-16">
        <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
          <section className="rounded-xl bg-white p-6 md:p-8">
            <h2 className="text-[22px] font-bold">О направлении</h2>
            <p className="mt-3 text-[16px] leading-[1.6] text-muted">{destination.description}</p>
          </section>
          <ul className="flex flex-col gap-3 rounded-xl bg-white p-6 md:p-8">
            {facts.map(({ icon: Icon, label, value }) => (
              <li key={label} className="flex items-start gap-4">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-brand-100 text-brand-700"><Icon className="size-5" /></span>
                <span>
                  <span className="block text-[13px] font-semibold text-muted">{label}</span>
                  <span className="block font-semibold text-ink">{value}</span>
                </span>
              </li>
            ))}
            <li className="pt-1 text-[13px] text-muted">Правила въезда могут меняться — проверяйте их перед поездкой.</li>
          </ul>
        </div>
        <section className="mt-12" aria-labelledby="tours-title">
          <h2 id="tours-title" className="text-[28px] font-extrabold tracking-[-0.8px] md:text-[32px]">Туры: {destination.name}</h2>
          <div className="mt-6 flex flex-col gap-5">
            {tours.map((t) => <TourCard key={t.id} tour={t} favorite={favorites.has(t.id)} />)}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
