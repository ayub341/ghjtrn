import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/layout/PageHero";
import { Footer } from "@/components/layout/Footer";
import { TourCard } from "@/components/sections/TourCard";
import { AutoSubmitSelect } from "@/components/sections/AutoSubmitSelect";
import { FiltersPanel } from "@/components/sections/FiltersPanel";
import { Checkbox, Field, Input, Select } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { FilterIcon } from "@/components/icons";
import { DURATION_OPTIONS, parseFilters, SORT_OPTIONS, TOUR_TYPES, TOUR_TYPE_KEYS, type TourFilters } from "@/lib/catalog";
import { formatDate, travelersLabel } from "@/lib/format";
import { getDestination, searchTours } from "@/server/tours";
import { getCurrentUser } from "@/server/auth";
import { favoriteIds } from "@/server/favorites";

export const metadata: Metadata = { title: "Туры", description: "Каталог туров с фильтрами по типу отдыха, бюджету и длительности." };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

function subtitle(f: TourFilters, destinationName: string | null): string {
  const parts: string[] = [];
  if (destinationName) parts.push(destinationName);
  else if (f.q) parts.push(`«${f.q}»`);
  if (f.date) parts.push(`вылет с ${formatDate(f.date)}`);
  if (f.date || f.q) parts.push(travelersLabel(f.adults));
  return parts.length ? `Подобрано под ваш запрос: ${parts.join(", ")}` : "Подобрано под ваш запрос";
}

/** Каталог туров — экран «Каталог туров» из Figma с работающими фильтрами. */
export default async function ToursPage({ searchParams }: Props) {
  const params = await searchParams;
  const filters = parseFilters(params);
  const tours = searchTours(filters);
  const user = await getCurrentUser();
  const favorites = favoriteIds(user?.id);
  const destination = filters.destination ? getDestination(filters.destination) : null;
  const activeCount = filters.types.length + (filters.maxPrice ? 1 : 0) + (filters.duration ? 1 : 0);
  const hasAnyFilter = activeCount > 0 || filters.q || filters.destination || filters.date;
  // Дата и состав из поиска передаются дальше, на страницу тура
  const carry = new URLSearchParams();
  if (filters.date) carry.set("date", filters.date);
  if (filters.date || filters.adults !== 2) carry.set("adults", String(filters.adults));
  const carryQuery = carry.toString();

  return (
    <>
      <PageHero title="Туры" subtitle={subtitle(filters, destination?.name ?? null)} />
      <main id="main" className="container-page flex flex-col gap-6 pt-6 pb-16 md:pt-10 md:pb-20 lg:flex-row lg:items-start lg:gap-8">
        {/* Фильтры: на компьютере — колонка слева, на телефоне — раскрывающийся блок */}
        <FiltersPanel className="group rounded-xl border border-divider bg-card lg:w-[270px] lg:shrink-0">
          <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between px-6 py-4 lg:hidden [&::-webkit-details-marker]:hidden">
            <span className="flex items-center gap-2 font-display text-[18px] font-bold">
              <FilterIcon className="size-5" /> Фильтры{activeCount > 0 && ` · ${activeCount}`}
            </span>
            <span className="text-[14px] font-semibold text-primary group-open:hidden">Показать</span>
            <span className="hidden text-[14px] font-semibold text-primary group-open:inline">Скрыть</span>
          </summary>
          <form id="filters" action="/tours" method="get" className="flex flex-col gap-6 px-6 pb-6 lg:p-6">
            <h2 className="hidden font-display text-[20px] font-bold text-ink lg:block">Фильтры</h2>
            {/* Параметры поиска с главной сохраняются при смене фильтров */}
            {filters.q && <input type="hidden" name="q" value={filters.q} />}
            {filters.date && <input type="hidden" name="date" value={filters.date} />}
            {filters.destination && <input type="hidden" name="destination" value={filters.destination} />}
            <input type="hidden" name="adults" value={filters.adults} />
            <fieldset className="flex flex-col gap-2.5">
              <legend className="mb-2.5 text-[13px] font-semibold text-muted">Тип отдыха</legend>
              {TOUR_TYPE_KEYS.map((key) => (
                <Checkbox key={key} name="type" value={key} defaultChecked={filters.types.includes(key)} label={TOUR_TYPES[key]} />
              ))}
            </fieldset>
            <Field label="Бюджет, ₸" name="max" tone="muted" hint="Цена за одного взрослого">
              {(p) => (
                <Input {...p} name="max" type="number" inputMode="numeric" min={10000} step={10000}
                  placeholder="до 300 000" defaultValue={filters.maxPrice ?? ""} />
              )}
            </Field>
            <Field label="Длительность" name="duration" tone="muted">
              {(p) => (
                <Select {...p} name="duration" defaultValue={filters.duration ?? ""}>
                  <option value="">Любая</option>
                  {Object.entries(DURATION_OPTIONS).map(([k, o]) => <option key={k} value={k}>{o.label}</option>)}
                </Select>
              )}
            </Field>
            <div className="flex flex-col gap-3">
              <Button type="submit" variant="primary" className="w-full">Применить</Button>
              {hasAnyFilter && (
                <Link href="/tours" className="text-center text-[15px] font-semibold text-primary hover:underline">Сбросить фильтры</Link>
              )}
            </div>
          </form>
        </FiltersPanel>

        <section className="flex min-w-0 flex-1 flex-col gap-5" aria-label="Результаты поиска">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-[16px] text-muted" aria-live="polite" data-testid="result-count">
              Найдено вариантов: {tours.length}
            </p>
            <div className="flex items-center gap-2.5">
              <label htmlFor="sort" className="text-[15px] text-muted">Сортировка</label>
              <AutoSubmitSelect id="sort" name="sort" form="filters" defaultValue={filters.sort} className="w-[200px]">
                {Object.entries(SORT_OPTIONS).map(([k, label]) => <option key={k} value={k}>{label}</option>)}
              </AutoSubmitSelect>
            </div>
          </div>
          {tours.length > 0 ? (
            tours.map((t) => <TourCard key={t.id} tour={t} favorite={favorites.has(t.id)} query={carryQuery} />)
          ) : (
            <div className="rounded-xl bg-card p-8 text-center md:p-12">
              <h2 className="font-display text-[22px] font-bold">Ничего не нашлось</h2>
              <p className="mx-auto mt-2 max-w-md text-muted">Попробуйте увеличить бюджет, выбрать другую длительность или снять часть фильтров.</p>
              <Link href="/tours" className="mt-6 inline-block font-semibold text-primary hover:underline">Показать все туры</Link>
            </div>
          )}
        </section>
      </main>
      <Footer />
    </>
  );
}
