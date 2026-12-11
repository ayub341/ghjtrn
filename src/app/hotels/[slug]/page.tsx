import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Gallery } from "@/components/sections/Gallery";
import { TourCard } from "@/components/sections/TourCard";
import { stars } from "@/components/sections/HotelCard";
import { Photo } from "@/components/ui/Photo";
import { ButtonLink } from "@/components/ui/Button";
import { ArrowLeftIcon, CheckIcon, PinIcon } from "@/components/icons";
import { getHotel } from "@/lib/hotels";
import { formatPrice } from "@/lib/format";
import { getDestination, getTour, type Tour } from "@/server/tours";
import { getCurrentUser } from "@/server/auth";
import { favoriteIds } from "@/server/favorites";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const h = getHotel((await params).slug);
  return h ? { title: h.title, description: h.text } : { title: "Отель не найден" };
}

export default async function HotelPage({ params }: Props) {
  const hotel = getHotel((await params).slug);
  if (!hotel) notFound();
  const destination = getDestination(hotel.destination);
  const user = await getCurrentUser();
  const favorites = favoriteIds(user?.id);
  const tours = hotel.tours.map(getTour).filter((t): t is Tour => t !== null);
  const price = Math.min(...tours.map((t) => t.price));
  return (
    <>
      <Header />
      <main id="main" className="container-page pt-4 pb-16">
        <Link href="/hotels" className="inline-flex min-h-11 items-center gap-2 text-[15px] font-medium text-muted hover:text-ink"><ArrowLeftIcon className="size-4" /> Все отели</Link>
        <div className="mt-2 mb-5 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-[28px] leading-tight font-bold tracking-[-0.6px] md:text-[36px]">{hotel.title} {hotel.stars && <span className="text-[20px] whitespace-nowrap text-warn" aria-label={`${hotel.stars} звёзд`}>{stars(hotel.stars)}</span>}</h1>
            <p className="mt-2 flex items-center gap-2 text-muted"><PinIcon className="size-5 shrink-0" /> {hotel.area}, {destination?.name}</p>
          </div>
          <ButtonLink href="#tours" variant="accent" size="lg">Туры от {formatPrice(price)}</ButtonLink>
        </div>
        <Gallery photos={hotel.photos} />
        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_300px]">
          <section>
            <h2 className="text-[22px] font-bold">Об отеле</h2>
            <p className="mt-2 max-w-[65ch] text-[16px] leading-[1.65] text-muted">{hotel.text}</p>
            <h2 className="mt-8 text-[22px] font-bold">Номера</h2>
            <ul className="mt-4 divide-y divide-divider rounded-xl border border-divider bg-card">
              {hotel.rooms.map((r) => (
                <li key={r.name} className="flex items-center gap-4 p-4">
                  <span className="relative h-20 w-28 shrink-0 overflow-hidden rounded-md"><Photo id={r.photo} sizes="112px" /></span>
                  <span><span className="block font-semibold">{r.name}</span><span className="block text-[15px] text-muted">{r.text}</span></span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-[14px] text-muted">Отель учебный: фотографии показывают тип размещения, а не конкретную гостиницу.</p>
          </section>
          <aside>
            <h2 className="text-[22px] font-bold">Что есть</h2>
            <ul className="mt-4 flex flex-col gap-3">
              {hotel.amenities.map((a) => <li key={a} className="flex items-center gap-3"><CheckIcon className="size-5 text-primary" /> {a}</li>)}
            </ul>
          </aside>
        </div>
        <section id="tours" className="scroll-mt-20 pt-12">
          <h2 className="text-[24px] font-bold">Туры с этим проживанием</h2>
          <div className="mt-5 flex flex-col gap-4">{tours.map((t) => <TourCard key={t.id} tour={t} favorite={favorites.has(t.id)} />)}</div>
        </section>
      </main>
      <Footer />
    </>
  );
}
