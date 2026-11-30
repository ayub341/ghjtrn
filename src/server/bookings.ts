import "server-only";
import { db, transaction } from "./db";
import { addDays, calcTotal, canModifyBooking, generateBookingCode, isValidDeparture } from "@/lib/booking-rules";
import { formatDateRange, formatPrice, travelersLabel } from "@/lib/format";
import { getTourById, type Tour } from "./tours";
import { sendEmail } from "./mail";

export type Booking = {
  id: number;
  code: string;
  userId: number;
  tour: Tour;
  startDate: string;
  endDate: string;
  adults: number;
  children: number;
  total: number;
  contactName: string;
  contactPhone: string;
  contactEmail: string;
  comment: string;
  status: "confirmed" | "cancelled";
  paymentStatus: "pending" | "paid" | "refunded";
  createdAt: string;
  canModify: boolean;
};

type Row = {
  id: number; code: string; user_id: number; tour_id: number; start_date: string; end_date: string;
  adults: number; children: number; total: number; contact_name: string; contact_phone: string;
  contact_email: string; comment: string; status: Booking["status"]; payment_status: Booking["paymentStatus"]; created_at: string;
};

function map(r: Row): Booking {
  const tour = getTourById(r.tour_id);
  if (!tour) throw new Error("Тур брони не найден");
  return {
    id: r.id, code: r.code, userId: r.user_id, tour, startDate: r.start_date, endDate: r.end_date,
    adults: r.adults, children: r.children, total: r.total, contactName: r.contact_name,
    contactPhone: r.contact_phone, contactEmail: r.contact_email, comment: r.comment,
    status: r.status, paymentStatus: r.payment_status, createdAt: r.created_at,
    canModify: canModifyBooking(r.start_date, r.status),
  };
}

export class BookingError extends Error {}

export type NewBooking = {
  userId: number;
  tour: Tour;
  startDate: string;
  adults: number;
  children: number;
  contactName: string;
  contactPhone: string;
  contactEmail: string;
  comment: string;
  payNow: boolean;
};

export function createBooking(input: NewBooking): Booking {
  if (!isValidDeparture(input.tour.weekday, input.startDate)) {
    throw new BookingError("На эту дату нет вылета. Выберите дату из списка.");
  }
  // Цена всегда пересчитывается на сервере — подделать сумму из браузера нельзя
  const total = calcTotal(input.tour.price, input.adults, input.children);
  const endDate = addDays(input.startDate, input.tour.nights);

  const booking = transaction(() => {
    let code = generateBookingCode();
    while (db.prepare("SELECT 1 FROM bookings WHERE code = ?").get(code)) code = generateBookingCode();
    const r = db.prepare(`INSERT INTO bookings
      (code, user_id, tour_id, start_date, end_date, adults, children, total, contact_name, contact_phone, contact_email, comment, payment_status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING *`).get(
      code, input.userId, input.tour.id, input.startDate, endDate, input.adults, input.children, total,
      input.contactName, input.contactPhone, input.contactEmail, input.comment, input.payNow ? "paid" : "pending",
    ) as Row;
    return map(r);
  });

  sendEmail(
    booking.contactEmail,
    `Бронь ${booking.code}: ${booking.tour.title}`,
    [
      `Здравствуйте, ${booking.contactName}!`,
      `Поездка «${booking.tour.title}» забронирована.`,
      `Даты: ${formatDateRange(booking.startDate, booking.endDate)}.`,
      `Путешественники: ${travelersLabel(booking.adults, booking.children)}.`,
      `Сумма: ${formatPrice(booking.total)} — ${booking.paymentStatus === "paid" ? "оплачено" : "ожидает оплаты"}.`,
      "Паспорта должны быть действительны на дату поездки. Изменить даты или отменить бронь можно в личном кабинете.",
    ].join("\n"),
    `/booking/confirmation/${booking.code}`,
  );
  return booking;
}

export function getBookingForUser(code: string, userId: number): Booking | null {
  const r = db.prepare("SELECT * FROM bookings WHERE code = ? AND user_id = ?").get(code, userId) as Row | undefined;
  return r ? map(r) : null;
}

export function listBookings(userId: number): Booking[] {
  return (db.prepare("SELECT * FROM bookings WHERE user_id = ? ORDER BY status = 'cancelled', start_date ASC").all(userId) as Row[]).map(map);
}

export function cancelBooking(code: string, userId: number): Booking {
  const booking = getBookingForUser(code, userId);
  if (!booking) throw new BookingError("Бронь не найдена.");
  if (!booking.canModify) throw new BookingError("Эту бронь уже нельзя отменить.");
  db.prepare("UPDATE bookings SET status = 'cancelled', payment_status = CASE WHEN payment_status = 'paid' THEN 'refunded' ELSE payment_status END WHERE id = ?")
    .run(booking.id);
  sendEmail(booking.contactEmail, `Бронь ${booking.code} отменена`,
    `Бронь «${booking.tour.title}» отменена.${booking.paymentStatus === "paid" ? ` Возврат ${formatPrice(booking.total)} поступит на карту в течение 5 рабочих дней.` : ""}`);
  return getBookingForUser(code, userId)!;
}

export function changeBookingDate(code: string, userId: number, newStart: string): Booking {
  const booking = getBookingForUser(code, userId);
  if (!booking) throw new BookingError("Бронь не найдена.");
  if (!booking.canModify) throw new BookingError("Даты этой брони уже нельзя изменить.");
  if (!isValidDeparture(booking.tour.weekday, newStart)) throw new BookingError("На эту дату нет вылета.");
  if (newStart === booking.startDate) throw new BookingError("Выбрана та же дата.");
  db.prepare("UPDATE bookings SET start_date = ?, end_date = ? WHERE id = ?")
    .run(newStart, addDays(newStart, booking.tour.nights), booking.id);
  const updated = getBookingForUser(code, userId)!;
  sendEmail(updated.contactEmail, `Бронь ${updated.code}: даты изменены`,
    `Новые даты поездки «${updated.tour.title}»: ${formatDateRange(updated.startDate, updated.endDate)}.`,
    `/booking/confirmation/${updated.code}`);
  return updated;
}

/** Учебная оплата: имитирует успешный платёж без ввода данных карты. */
export function payBooking(code: string, userId: number): Booking {
  const booking = getBookingForUser(code, userId);
  if (!booking) throw new BookingError("Бронь не найдена.");
  if (booking.status !== "confirmed" || booking.paymentStatus !== "pending") throw new BookingError("Эта бронь не ожидает оплаты.");
  db.prepare("UPDATE bookings SET payment_status = 'paid' WHERE id = ?").run(booking.id);
  sendEmail(booking.contactEmail, `Бронь ${booking.code} оплачена`, `Получили оплату ${formatPrice(booking.total)}. Хорошей поездки!`);
  return getBookingForUser(code, userId)!;
}
