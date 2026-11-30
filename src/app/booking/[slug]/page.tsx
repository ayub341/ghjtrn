import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/layout/PageHero";
import { Footer } from "@/components/layout/Footer";
import { CheckoutForm } from "@/components/sections/CheckoutForm";
import { ArrowLeftIcon } from "@/components/icons";
import { getTour } from "@/server/tours";
import { requireUser } from "@/server/auth";
import { firstDepartureFrom, upcomingDepartures } from "@/lib/booking-rules";
import { formatDate, formatWeekday } from "@/lib/format";

export const metadata: Metadata = { title: "Оформление брони" };

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | undefined>> };

/** Оформление брони: доступно только после входа. */
export default async function CheckoutPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const query = await searchParams;
  const tour = getTour(slug);
  if (!tour) notFound();
  const qs = new URLSearchParams(Object.entries(query).filter((e): e is [string, string] => typeof e[1] === "string")).toString();
  const user = await requireUser(`/booking/${slug}${qs ? `?${qs}` : ""}`);

  const departures = upcomingDepartures(tour.weekday);
  const wanted = query.date && /^\d{4}-\d{2}-\d{2}$/.test(query.date) ? firstDepartureFrom(tour.weekday, query.date) : departures[0];
  const dates = departures.includes(wanted) ? departures : [wanted, ...departures];
  const clamp = (raw: string | undefined, min: number, max: number, def: number) => Math.min(Math.max(Number(raw ?? def) || def, min), max);

  return (
    <>
      <PageHero title="Оформление брони" subtitle="Проверьте детали и укажите контакты — это займёт пару минут" />
      <main id="main" className="container-page pt-6 pb-16 md:pt-10">
        <Link href={`/tours/${tour.slug}`} className="mb-4 inline-flex min-h-11 items-center gap-2 text-[15px] font-semibold text-brand-700 hover:underline">
          <ArrowLeftIcon className="size-4" /> Вернуться к туру
        </Link>
        <CheckoutForm
          tour={{ slug: tour.slug, title: tour.title, price: tour.price, nights: tour.nights, includes: tour.includes }}
          departures={dates.map((d) => ({ value: d, label: `${formatDate(d)}, ${formatWeekday(d)}` }))}
          defaults={{
            date: wanted,
            adults: clamp(query.adults, 1, 6, 2),
            children: clamp(query.children, 0, 4, 0),
            name: user.name,
            email: user.email,
            phone: user.phone ?? "",
          }}
        />
      </main>
      <Footer />
    </>
  );
}
