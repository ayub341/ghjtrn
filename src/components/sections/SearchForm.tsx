import { Field, Input, Select } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { addDays, MIN_DAYS_BEFORE_DEPARTURE, toISODate } from "@/lib/booking-rules";
import { TOUR_TYPES } from "@/lib/catalog";
import { travelersLabel } from "@/lib/format";

/**
 * Форма поиска из первого экрана. Обычная HTML-форма с методом GET:
 * параметры попадают в адрес /tours?q=…&date=…&adults=…, поэтому ссылкой на поиск можно поделиться.
 * Ряд «чипов» сверху (в макете — Туры/Отели/Авиабилеты) выбирает тип отдыха.
 */
export function SearchForm({ destinations }: { destinations: { name: string; country: string }[] }) {
  const minDate = addDays(toISODate(new Date()), MIN_DAYS_BEFORE_DEPARTURE);
  const chips = [["", "Все туры"], ...Object.entries(TOUR_TYPES)] as [string, string][];
  return (
    <form action="/tours" method="get" role="search" aria-label="Поиск туров" className="rounded-xl border border-divider bg-card p-4 shadow-card md:p-5">
      {/* min-w-0: у fieldset по умолчанию min-width: min-content — без этого ряд чипов растягивал страницу */}
      <fieldset className="min-w-0">
        <legend className="sr-only">Тип отдыха</legend>
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:px-0">
          {chips.map(([value, label]) => (
            <label key={value || "all"} className="relative shrink-0 cursor-pointer">
              <input type="radio" name="type" value={value} defaultChecked={value === ""} className="peer sr-only" />
              <span className="inline-flex min-h-11 items-center rounded-md bg-surface px-4 py-2.5 text-[15px] font-medium text-ink transition-colors peer-checked:bg-primary peer-checked:text-on-primary peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary hover:bg-primary-soft peer-checked:hover:bg-primary">
                {label}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-3 pt-4 sm:grid-cols-3 sm:items-end lg:grid-cols-[1.14fr_1fr_0.93fr_auto]">
        <Field label="Куда" name="q" tone="muted">
          {(p) => (
            <>
              <Input {...p} name="q" placeholder="Город или страна" list="destination-list" autoComplete="off" />
              <datalist id="destination-list">
                {destinations.map((d) => <option key={d.name} value={d.name}>{d.country}</option>)}
              </datalist>
            </>
          )}
        </Field>
        <Field label="Даты" name="date" tone="muted">
          {(p) => <Input {...p} name="date" type="date" min={minDate} aria-label="Дата вылета не раньше" />}
        </Field>
        <Field label="Путешественники" name="adults" tone="muted">
          {(p) => (
            <Select {...p} name="adults" defaultValue="2">
              {[1, 2, 3, 4, 5, 6].map((n) => <option key={n} value={n}>{travelersLabel(n)}</option>)}
            </Select>
          )}
        </Field>
        <Button type="submit" variant="accent" size="lg" className="w-full sm:col-span-3 lg:col-span-1 lg:w-auto">Найти туры</Button>
      </div>
    </form>
  );
}
