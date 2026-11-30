"use client";

import { useState } from "react";
import { calcTotal, MAX_ADULTS, MAX_CHILDREN } from "@/lib/booking-rules";
import { formatPrice, plural, travelersLabel } from "@/lib/format";
import { Field, Select } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";

type Departure = { value: string; label: string };

/** Карточка «Забронировать» на странице тура: выбор даты и состава, итог считается сразу. */
export function BookingStarter({
  slug, price, departures, defaultDate, defaultAdults,
}: { slug: string; price: number; departures: Departure[]; defaultDate: string; defaultAdults: number }) {
  const [adults, setAdults] = useState(defaultAdults);
  const [children, setChildren] = useState(0);
  const total = calcTotal(price, adults, children);

  return (
    <form action={`/booking/${slug}`} method="get" className="flex flex-col gap-4">
      <Field label="Дата вылета" name="date" tone="muted">
        {(p) => (
          <Select {...p} name="date" defaultValue={defaultDate}>
            {departures.map((d) => <option key={d.value} value={d.value}>{d.label}</option>)}
          </Select>
        )}
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Взрослые" name="adults" tone="muted">
          {(p) => (
            <Select {...p} name="adults" value={adults} onChange={(e) => setAdults(Number(e.target.value))}>
              {Array.from({ length: MAX_ADULTS }, (_, i) => i + 1).map((n) => <option key={n} value={n}>{n}</option>)}
            </Select>
          )}
        </Field>
        <Field label="Дети 2–11 лет" name="children" tone="muted">
          {(p) => (
            <Select {...p} name="children" value={children} onChange={(e) => setChildren(Number(e.target.value))}>
              {Array.from({ length: MAX_CHILDREN + 1 }, (_, i) => i).map((n) => <option key={n} value={n}>{n}</option>)}
            </Select>
          )}
        </Field>
      </div>
      <div className="flex items-end justify-between border-t border-divider pt-4">
        <div>
          <p className="text-[14px] text-muted">Итого за {travelersLabel(adults, children)}</p>
          {children > 0 && <p className="text-[13px] text-muted">детский тариф — 70 % ({plural(children, ["ребёнок", "ребёнка", "детей"])})</p>}
        </div>
        <p className="font-display text-[24px] font-extrabold text-ink" data-testid="starter-total">{formatPrice(total)}</p>
      </div>
      <Button type="submit" variant="accent" size="lg" className="w-full">Забронировать</Button>
    </form>
  );
}
