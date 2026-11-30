"use client";

import { useActionState, useState } from "react";
import { createBookingAction } from "@/app/actions/booking";
import { calcTotal, MAX_ADULTS, MAX_CHILDREN } from "@/lib/booking-rules";
import { formatDateRange, formatPrice, nightsLabel, travelersLabel } from "@/lib/format";
import { addDays } from "@/lib/booking-rules";
import type { FormState } from "@/lib/validation";
import { Alert, Checkbox, Field, Input, Select, Textarea } from "@/components/ui/Field";
import { SubmitButton } from "@/components/ui/SubmitButton";
import Link from "next/link";

type Props = {
  tour: { slug: string; title: string; price: number; nights: number; includes: string[] };
  departures: { value: string; label: string }[];
  defaults: { date: string; adults: number; children: number; name: string; email: string; phone: string };
};

/**
 * Форма оформления брони. Сумма пересчитывается в браузере для наглядности и ещё раз — на сервере.
 * Поля неуправляемые (defaultValue): после ошибки React 19 сбрасывает форму к значениям
 * по умолчанию, а ими становятся последние отправленные значения — ничего не теряется.
 */
export function CheckoutForm({ tour, departures, defaults }: Props) {
  const [state, action] = useActionState<FormState, FormData>(createBookingAction, {});
  const v = state.values ?? {};
  const e = state.errors ?? {};
  const [date, setDate] = useState(v.date ?? defaults.date);
  const [adults, setAdults] = useState(Number(v.adults ?? defaults.adults));
  const [children, setChildren] = useState(Number(v.children ?? defaults.children));
  const [payment, setPayment] = useState(v.payment ?? "now");
  const total = calcTotal(tour.price, adults, children);

  return (
    <form action={action} noValidate className="grid gap-6 lg:grid-cols-[1fr_380px] lg:items-start">
      <input type="hidden" name="tour" value={tour.slug} />
      <div className="flex flex-col gap-6">
        {state.message && <Alert tone="error">{state.message}</Alert>}
        {Object.keys(e).length > 0 && <Alert tone="error">Проверьте выделенные поля.</Alert>}

        <section className="rounded-xl bg-white p-6 md:p-8">
          <h2 className="text-[22px] font-bold">Поездка</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            <Field label="Дата вылета" name="date" error={e.date} className="sm:col-span-3">
              {(p) => (
                <Select {...p} name="date" defaultValue={v.date ?? defaults.date} onChange={(ev) => setDate(ev.target.value)}>
                  {departures.map((d) => <option key={d.value} value={d.value}>{d.label}</option>)}
                </Select>
              )}
            </Field>
            <Field label="Взрослые" name="adults" error={e.adults}>
              {(p) => (
                <Select {...p} name="adults" defaultValue={v.adults ?? defaults.adults} onChange={(ev) => setAdults(Number(ev.target.value))}>
                  {Array.from({ length: MAX_ADULTS }, (_, i) => i + 1).map((n) => <option key={n} value={n}>{n}</option>)}
                </Select>
              )}
            </Field>
            <Field label="Дети 2–11 лет" name="children" error={e.children} hint="70 % стоимости">
              {(p) => (
                <Select {...p} name="children" defaultValue={v.children ?? defaults.children} onChange={(ev) => setChildren(Number(ev.target.value))}>
                  {Array.from({ length: MAX_CHILDREN + 1 }, (_, i) => i).map((n) => <option key={n} value={n}>{n}</option>)}
                </Select>
              )}
            </Field>
          </div>
        </section>

        <section className="rounded-xl bg-white p-6 md:p-8">
          <h2 className="text-[22px] font-bold">Контактные данные</h2>
          <p className="mt-1 text-[15px] text-muted">На этот email придёт подтверждение и документы.</p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Field label="Имя и фамилия" name="name" error={e.name} className="sm:col-span-2">
              {(p) => <Input {...p} name="name" autoComplete="name" required defaultValue={v.name ?? defaults.name} />}
            </Field>
            <Field label="Телефон" name="phone" error={e.phone}>
              {(p) => <Input {...p} name="phone" type="tel" autoComplete="tel" placeholder="+7 700 123 45 67" required defaultValue={v.phone ?? defaults.phone} />}
            </Field>
            <Field label="Email" name="email" error={e.email}>
              {(p) => <Input {...p} name="email" type="email" autoComplete="email" required defaultValue={v.email ?? defaults.email} />}
            </Field>
            <Field label="Пожелания" name="comment" error={e.comment} className="sm:col-span-2" hint="Необязательно: например, кровати раздельно или детская кроватка">
              {(p) => <Textarea {...p} name="comment" maxLength={500} defaultValue={v.comment ?? ""} />}
            </Field>
          </div>
        </section>

        <section className="rounded-xl bg-white p-6 md:p-8">
          <h2 className="text-[22px] font-bold">Оплата</h2>
          <fieldset className="mt-5 grid gap-3 sm:grid-cols-2" aria-describedby={e.payment ? "payment-error" : undefined}>
            <legend className="sr-only">Способ оплаты</legend>
            {[
              { value: "now", title: "Оплатить сейчас", text: "Учебная оплата: имитация успешного платежа, данные карты не нужны." },
              { value: "later", title: "Оплатить позже", text: "Бронь сохранится, оплатить можно в личном кабинете до вылета." },
            ].map((o) => (
              <label key={o.value} className="flex cursor-pointer gap-3 rounded-lg border border-line p-4 has-[:checked]:border-brand-700 has-[:checked]:bg-brand-100">
                <input type="radio" name="payment" value={o.value} defaultChecked={(v.payment ?? "now") === o.value} onChange={() => setPayment(o.value)} className="mt-1 size-5 accent-brand-700" />
                <span>
                  <span className="block font-semibold">{o.title}</span>
                  <span className="mt-1 block text-[14px] text-muted">{o.text}</span>
                </span>
              </label>
            ))}
          </fieldset>
          {e.payment && <p id="payment-error" className="mt-2 text-[13px] text-danger">{e.payment}</p>}
          <div className="mt-4">
            <Checkbox name="agree" defaultChecked={v.agree === "on"} label={<>Принимаю <Link href="/terms" className="font-semibold text-brand-700 underline" target="_blank">условия бронирования</Link></>} />
            {e.agree && <p className="text-[13px] font-medium text-danger" role="alert">{e.agree}</p>}
          </div>
        </section>
      </div>

      <aside className="rounded-xl bg-white p-6 shadow-soft lg:sticky lg:top-6 md:p-7">
        <h2 className="text-[20px] font-bold">{tour.title}</h2>
        <dl className="mt-4 text-[15px]">
          {[
            ["Даты", formatDateRange(date, addDays(date, tour.nights))],
            ["Длительность", nightsLabel(tour.nights)],
            ["Путешественники", travelersLabel(adults, children)],
            ["Что входит", tour.includes.join(", ")],
          ].map(([k, val]) => (
            <div key={k} className="flex justify-between gap-4 border-t border-divider py-3">
              <dt className="shrink-0 text-muted">{k}</dt>
              <dd className="text-right font-semibold">{val}</dd>
            </div>
          ))}
        </dl>
        <div className="flex items-center justify-between border-t-[1.6px] border-ink pt-4">
          <span className="font-semibold">Итого к оплате</span>
          <span className="font-display text-[24px] font-extrabold" data-testid="checkout-total">{formatPrice(total)}</span>
        </div>
        <SubmitButton variant="accent" className="mt-6 w-full" pendingText="Бронируем…">
          {payment === "now" ? "Оплатить и забронировать" : "Забронировать"}
        </SubmitButton>
      </aside>
    </form>
  );
}
