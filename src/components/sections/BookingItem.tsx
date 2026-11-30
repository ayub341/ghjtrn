"use client";

import Link from "next/link";
import { useActionState, useEffect, useState } from "react";
import { cancelBookingAction, changeDateAction, payBookingAction } from "@/app/actions/booking";
import type { FormState } from "@/lib/validation";
import { Alert, Select } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { cn } from "@/lib/cn";

export type BookingView = {
  code: string;
  title: string;
  tourSlug: string;
  dates: string;
  travelers: string;
  total: string;
  status: "confirmed" | "cancelled";
  statusLabel: string;
  paymentStatus: "pending" | "paid" | "refunded";
  paymentLabel: string;
  canModify: boolean;
  past: boolean;
  departures: { value: string; label: string }[];
  startDate: string;
  art: React.ReactNode;
};

/** Карточка брони в кабинете с действиями: оплатить, изменить даты, отменить. */
export function BookingItem({ b }: { b: BookingView }) {
  const [mode, setMode] = useState<"idle" | "dates" | "cancel">("idle");
  const [payState, payAction] = useActionState<FormState, FormData>(payBookingAction, {});
  const [dateState, dateAction] = useActionState<FormState, FormData>(changeDateAction, {});
  const [cancelState, cancelAction] = useActionState<FormState, FormData>(cancelBookingAction, {});
  const feedback = [payState, dateState, cancelState].find((s) => s.message);

  // После успешного действия закрываем панель изменения дат / отмены
  useEffect(() => {
    if (dateState.ok || cancelState.ok) setMode("idle");
  }, [dateState, cancelState]);

  const badge = b.status === "cancelled"
    ? "bg-surface text-muted"
    : b.paymentStatus === "paid" ? "bg-brand-100 text-brand-900" : "bg-accent-500/20 text-[#8a5a12]";

  return (
    <article className={cn("flex flex-col gap-5 rounded-xl bg-white p-4 md:flex-row md:p-5", b.status === "cancelled" && "opacity-75")} data-testid="booking-item">
      <div className="h-[140px] shrink-0 overflow-hidden rounded-lg md:h-auto md:w-[200px]">{b.art}</div>
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-display text-[15px] font-extrabold tracking-[1px]">{b.code}</span>
          <span className={cn("rounded-full px-3 py-1 text-[13px] font-semibold", badge)} data-testid="booking-status">
            {b.status === "cancelled" ? b.statusLabel : b.paymentLabel}
          </span>
          {b.past && b.status === "confirmed" && <span className="rounded-full bg-surface px-3 py-1 text-[13px] font-semibold text-muted">поездка прошла</span>}
        </div>
        <h3 className="font-display text-[20px] font-bold">
          <Link href={`/tours/${b.tourSlug}`} className="hover:text-brand-700">{b.title}</Link>
        </h3>
        <p className="text-[15px] text-muted">{b.dates} · {b.travelers}</p>
        <p className="font-display text-[20px] font-extrabold">{b.total}</p>

        {feedback && <Alert tone={feedback.ok ? "success" : "error"}>{feedback.message}</Alert>}

        <div className="flex flex-wrap gap-2 pt-1">
          <Link href={`/booking/confirmation/${b.code}`} className="inline-flex min-h-10 items-center rounded-md px-3 text-[14px] font-semibold text-brand-700 hover:bg-brand-100">
            Подробнее
          </Link>
          {b.status === "confirmed" && b.paymentStatus === "pending" && !b.past && (
            <form action={payAction}>
              <input type="hidden" name="code" value={b.code} />
              <SubmitButton variant="accent" size="sm" pendingText="Оплачиваем…">Оплатить (учебная оплата)</SubmitButton>
            </form>
          )}
          {b.canModify && mode === "idle" && (
            <>
              <Button variant="outline" size="sm" onClick={() => setMode("dates")}>Изменить даты</Button>
              <Button variant="danger" size="sm" onClick={() => setMode("cancel")}>Отменить</Button>
            </>
          )}
        </div>

        {mode === "dates" && b.canModify && (
          <form action={dateAction} className="flex flex-col gap-3 rounded-lg bg-surface p-4 sm:flex-row sm:items-end">
            <input type="hidden" name="code" value={b.code} />
            <label className="flex flex-1 flex-col gap-1.5 text-[13px] font-semibold text-muted">
              Новая дата вылета
              <Select name="date" defaultValue={b.startDate}>
                {b.departures.map((d) => <option key={d.value} value={d.value}>{d.label}</option>)}
              </Select>
            </label>
            <div className="flex gap-2">
              <SubmitButton size="md" pendingText="Сохраняем…">Сохранить</SubmitButton>
              <Button variant="outline" onClick={() => setMode("idle")}>Отмена</Button>
            </div>
          </form>
        )}
        {mode === "cancel" && b.canModify && (
          <form action={cancelAction} className="flex flex-col gap-3 rounded-lg bg-danger-bg p-4">
            <input type="hidden" name="code" value={b.code} />
            <p className="text-[15px] font-medium text-danger">
              Отменить бронь {b.code}?{b.paymentStatus === "paid" && " Деньги вернутся на карту в течение 5 рабочих дней."}
            </p>
            <div className="flex gap-2">
              <SubmitButton variant="danger" size="md" pendingText="Отменяем…">Да, отменить</SubmitButton>
              <Button variant="outline" onClick={() => setMode("idle")}>Не отменять</Button>
            </div>
          </form>
        )}
      </div>
    </article>
  );
}
