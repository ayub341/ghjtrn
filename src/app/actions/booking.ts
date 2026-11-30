"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/server/auth";
import { BookingError, cancelBooking, changeBookingDate, createBooking, payBooking } from "@/server/bookings";
import { getTour } from "@/server/tours";
import { bookingSchema, fieldErrors, safeValues, type FormState } from "@/lib/validation";

export async function createBookingAction(_prev: FormState, form: FormData): Promise<FormState> {
  const tourSlug = String(form.get("tour") ?? "");
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(`/booking/${tourSlug}`)}`);

  const parsed = bookingSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { errors: fieldErrors(parsed.error), values: safeValues(form) };

  const tour = getTour(parsed.data.tour);
  if (!tour) return { message: "Тур не найден", values: safeValues(form) };

  let code: string;
  try {
    const booking = createBooking({
      userId: user.id,
      tour,
      startDate: parsed.data.date,
      adults: parsed.data.adults,
      children: parsed.data.children,
      contactName: parsed.data.name,
      contactPhone: parsed.data.phone,
      contactEmail: parsed.data.email,
      comment: parsed.data.comment,
      payNow: parsed.data.payment === "now",
    });
    code = booking.code;
  } catch (e) {
    if (e instanceof BookingError) return { errors: { date: e.message }, values: safeValues(form) };
    throw e;
  }
  revalidatePath("/account");
  redirect(`/booking/confirmation/${code}`);
}

async function withBooking(form: FormData, run: (code: string, userId: number) => void, success: string): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/account");
  const code = String(form.get("code") ?? "");
  try {
    run(code, user.id);
  } catch (e) {
    if (e instanceof BookingError) return { message: e.message };
    throw e;
  }
  revalidatePath("/account");
  revalidatePath(`/booking/confirmation/${code}`);
  return { ok: true, message: success };
}

export async function cancelBookingAction(_prev: FormState, form: FormData): Promise<FormState> {
  return withBooking(form, (code, userId) => cancelBooking(code, userId), "Бронь отменена");
}

export async function changeDateAction(_prev: FormState, form: FormData): Promise<FormState> {
  const date = String(form.get("date") ?? "");
  return withBooking(form, (code, userId) => changeBookingDate(code, userId, date), "Даты изменены, письмо отправлено");
}

export async function payBookingAction(_prev: FormState, form: FormData): Promise<FormState> {
  return withBooking(form, (code, userId) => payBooking(code, userId), "Оплата прошла");
}
