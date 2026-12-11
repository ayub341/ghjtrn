import Link from "next/link";
import type { Tour } from "@/server/tours";
import { formatDateShort, formatPrice, formatWeekday, nightsLabel } from "@/lib/format";

/** Табло ближайших вылетов: плотный список «когда — куда — сколько». */
export function DepartureBoard({ rows }: { rows: { tour: Tour; date: string }[] }) {
  return (
    <ol className="divide-y divide-divider overflow-hidden rounded-xl border border-divider bg-card">
      {rows.map(({ tour, date }) => (
        <li key={tour.id}>
          <Link href={`/tours/${tour.slug}?date=${date}`} className="grid grid-cols-[84px_1fr_auto] items-center gap-x-3 px-4 py-3.5 hover:bg-surface sm:grid-cols-[110px_1fr_120px_130px] md:px-5">
            <span>
              <span className="block text-[15px] font-semibold">{formatDateShort(date)}</span>
              <span className="block text-[13px] text-muted">{formatWeekday(date)}</span>
            </span>
            <span className="min-w-0">
              <span className="block font-semibold">{tour.title}</span>
              <span className="block text-[13px] text-muted">{tour.destination.country}<span className="sm:hidden"> · {nightsLabel(tour.nights)}</span></span>
            </span>
            <span className="hidden text-[14px] text-muted sm:block">{nightsLabel(tour.nights)}</span>
            <span className="text-right font-bold whitespace-nowrap tabular-nums">{formatPrice(tour.price)}</span>
          </Link>
        </li>
      ))}
    </ol>
  );
}
