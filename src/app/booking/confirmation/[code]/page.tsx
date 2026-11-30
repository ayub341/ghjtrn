import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ButtonLink } from "@/components/ui/Button";
import { StepNumber } from "@/components/ui/StepNumber";
import { CheckIcon } from "@/components/icons";
import { requireUser } from "@/server/auth";
import { getBookingForUser } from "@/server/bookings";
import { formatDateRange, formatPrice, travelersLabel } from "@/lib/format";
import { PAYMENT_LABELS } from "@/lib/labels";

export const metadata: Metadata = { title: "Поездка забронирована" };

const NEXT_STEPS = [
  { title: "Проверьте почту", text: "В письме будут документы по поездке и контакты поддержки." },
  { title: "Подготовьте документы", text: "Паспорта должны быть действительны на дату поездки." },
  { title: "Следите за бронью в кабинете", text: "Там можно изменить даты или отменить поездку." },
];

/** Подтверждение брони — экран «Подтверждение брони» из Figma с реальными данными. */
export default async function ConfirmationPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const user = await requireUser(`/booking/confirmation/${code}`);
  const booking = getBookingForUser(code, user.id);
  if (!booking) notFound();
  const cancelled = booking.status === "cancelled";

  const rows: [string, string][] = [
    ["Тур", booking.tour.title],
    ["Даты", formatDateRange(booking.startDate, booking.endDate)],
    ["Путешественники", travelersLabel(booking.adults, booking.children)],
    ["Что входит", booking.tour.includes.join(", ")],
    ["Статус оплаты", PAYMENT_LABELS[booking.paymentStatus]],
  ];

  return (
    <>
      <div className="bg-brand-900 pb-[88px] md:pb-[120px]">
        <Header />
      </div>
      <main id="main" className="mx-auto -mt-[72px] w-full max-w-[1000px] px-4 pb-16 md:-mt-[88px] md:px-8 md:pb-24">
        <section className="rounded-2xl bg-white px-6 py-10 text-center shadow-soft md:px-12 md:py-14">
          <div className="mx-auto flex size-[88px] items-center justify-center rounded-full bg-brand-100 text-brand-700">
            {cancelled ? <span className="text-[40px] font-bold text-muted" aria-hidden>×</span> : <CheckIcon className="size-11" />}
          </div>
          <h1 className="pt-7 text-[30px] leading-[1.1] font-extrabold tracking-[-1px] text-ink md:text-[44px]">
            {cancelled ? "Бронь отменена" : "Поездка забронирована"}
          </h1>
          <p className="mx-auto max-w-[520px] pt-4 text-[17px] leading-[1.5] text-muted md:text-[18px]">
            {cancelled
              ? "Мы отправили уведомление об отмене на почту. Если поездка была оплачена, деньги вернутся на карту."
              : <>Мы отправили подтверждение на {booking.contactEmail}. Сохраните номер брони, он понадобится при заселении.</>}
          </p>
          <div className="mt-7 inline-flex items-center gap-3 rounded-full bg-surface px-6 py-3">
            <span className="text-[14px] text-muted">Номер брони</span>
            <span className="font-display text-[18px] font-extrabold tracking-[1px] text-ink" data-testid="booking-code">{booking.code}</span>
          </div>
        </section>

        <div className="grid gap-6 pt-8 md:grid-cols-[442fr_342fr]">
          <section className="rounded-xl bg-white p-6 md:p-8">
            <h2 className="text-[22px] font-bold">Детали поездки</h2>
            <dl className="pt-6">
              {rows.map(([k, val]) => (
                <div key={k} className="flex justify-between gap-4 border-t border-divider py-4">
                  <dt className="shrink-0 text-[15px] text-muted">{k}</dt>
                  <dd className="text-right text-[16px] font-semibold text-ink">{val}</dd>
                </div>
              ))}
            </dl>
            <div className="flex items-center justify-between border-t-[1.6px] border-ink pt-5">
              <span className="font-semibold">{booking.paymentStatus === "paid" ? "Итого оплачено" : "Итого к оплате"}</span>
              <span className="font-display text-[24px] font-extrabold" data-testid="booking-total">{formatPrice(booking.total)}</span>
            </div>
          </section>
          <section className="rounded-xl bg-white p-6 md:p-8">
            <h2 className="text-[22px] font-bold">Что дальше</h2>
            <ol className="flex flex-col gap-6 pt-6">
              {NEXT_STEPS.map((s, i) => (
                <li key={s.title} className="flex gap-4">
                  <StepNumber n={i + 1} size="md" />
                  <div>
                    <p className="font-semibold">{s.title}</p>
                    <p className="pt-1 text-[15px] leading-[1.5] text-muted">{s.text}</p>
                  </div>
                </li>
              ))}
            </ol>
            <Link href="/account" className="mt-6 inline-block font-semibold text-brand-700 hover:underline">Открыть кабинет →</Link>
          </section>
        </div>

        <div className="flex flex-col justify-center gap-4 pt-10 sm:flex-row">
          <ButtonLink href="/" variant="primary" size="lg">На главную</ButtonLink>
          <ButtonLink href="/tours" variant="outline" size="lg">Смотреть другие туры</ButtonLink>
        </div>
      </main>
      <Footer />
    </>
  );
}
