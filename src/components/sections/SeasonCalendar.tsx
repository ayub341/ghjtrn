import Link from "next/link";
import { MONTHS, SEASONS } from "@/lib/seasons";
import type { Destination } from "@/server/tours";
import { cn } from "@/lib/cn";

/** Календарь сезонов: когда в каком направлении лучшее время. Текущий месяц выделен. */
export function SeasonCalendar({ destinations, month }: { destinations: Destination[]; month: number }) {
  return (
    <div className="relative overflow-x-auto rounded-xl border border-divider bg-card" tabIndex={0} role="region" aria-label="Календарь сезонов по направлениям">
      <table className="w-full min-w-[680px] border-collapse text-[14px]">
        <thead>
          <tr className="border-b border-divider text-muted">
            <th scope="col" className="sticky left-0 bg-card px-4 py-3 text-left font-medium">Направление</th>
            {MONTHS.map((m, i) => (
              <th key={m} scope="col" className={cn("px-1 py-3 text-center font-medium", i + 1 === month && "font-bold text-cta")}>{m}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {destinations.map((d) => (
            <tr key={d.slug} className="border-b border-divider last:border-0">
              <th scope="row" className="sticky left-0 bg-card px-4 py-2.5 text-left font-semibold whitespace-nowrap">
                <Link href={`/destinations/${d.slug}`} className="hover:text-primary hover:underline">{d.name}</Link>
              </th>
              {MONTHS.map((m, i) => {
                const good = SEASONS[d.slug]?.includes(i + 1);
                return (
                  <td key={m} className="px-0.5 py-2.5">
                    <span className={cn("block h-5 rounded-sm", good ? "bg-primary" : "bg-surface")} />
                    <span className="sr-only">{good ? "лучшее время" : "не сезон"}</span>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
