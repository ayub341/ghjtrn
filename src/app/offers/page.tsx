import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/layout/PageHero";
import { Footer } from "@/components/layout/Footer";
import { Photo } from "@/components/ui/Photo";
import { parseFilters } from "@/lib/catalog";
import { formatPrice, nightsLabel } from "@/lib/format";
import { searchTours } from "@/server/tours";
import type { PhotoId } from "@/lib/photos";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "Подборки туров", description: "Туры до 200 000 ₸, короткие поездки и отдых у воды." };
export const dynamic = "force-dynamic";

const COLLECTIONS: { id: string; title: string; text: string; photo: PhotoId; query: Record<string, string>; href: string }[] = [
  { id: "budget", title: "До 200 000 ₸", text: "Поездки рядом с домом: горы, каньоны и озеро. Цена за взрослого.", photo: "kaindy", query: { max: "200000", sort: "price-asc" }, href: "/tours?max=200000&sort=price-asc" },
  { id: "short", title: "До четырёх ночей", text: "Короткие поездки, на которые хватит пары дней отпуска.", photo: "istanbul-sunset", query: { duration: "short", sort: "price-asc" }, href: "/tours?duration=short&sort=price-asc" },
  { id: "water", title: "К воде", text: "Море зимой и летом, озеро в горах и отели с бассейном.", photo: "antalya", query: { type: "beach" }, href: "/tours?type=beach" },
  { id: "story", title: "За историей", text: "Экскурсионные туры с программой на каждый день.", photo: "shahizinda", query: { type: "excursion" }, href: "/tours?type=excursion" },
];

export default function OffersPage() {
  return (
    <>
      <PageHero title="Подборки туров" subtitle="Готовые списки под бюджет, сроки и настроение. Дети 2–11 лет едут за 70 % стоимости в любом туре." />
      <main id="main" className="container-page flex flex-col gap-12 pt-10 pb-16 md:gap-16">
        {COLLECTIONS.map((c, i) => {
          const tours = searchTours(parseFilters(c.query));
          return (
            <section key={c.id} id={c.id} className="grid scroll-mt-24 gap-5 md:grid-cols-2 md:gap-10" aria-labelledby={`${c.id}-t`}>
              <div className={cn("relative min-h-[240px] overflow-hidden rounded-xl md:min-h-[340px]", i % 2 === 1 && "md:order-2")}><Photo id={c.photo} sizes="(min-width: 768px) 580px, 100vw" priority={i === 0} /></div>
              <div className="flex flex-col">
                <h2 id={`${c.id}-t`} className="text-[26px] font-bold tracking-[-0.4px]">{c.title}</h2>
                <p className="mt-1 text-muted">{c.text}</p>
                <ul className="mt-4 divide-y divide-divider border-y border-divider">
                  {tours.slice(0, 5).map((t) => (
                    <li key={t.id}>
                      <Link href={`/tours/${t.slug}`} className="group flex items-baseline justify-between gap-4 py-3">
                        <span><span className="font-semibold group-hover:text-primary">{t.title}</span> <span className="block text-[14px] text-muted">{nightsLabel(t.nights)}, {t.destination.country}</span></span>
                        <span className="font-bold whitespace-nowrap tabular-nums">{formatPrice(t.price)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
                <Link href={c.href} className="mt-4 font-semibold text-primary hover:underline">Открыть в каталоге ({tours.length})</Link>
              </div>
            </section>
          );
        })}
      </main>
      <Footer />
    </>
  );
}
