import type { Metadata } from "next";
import { requireUser } from "@/server/auth";
import { listBookings } from "@/server/bookings";
import { BookingItem } from "@/components/sections/BookingItem";
import { Photo } from "@/components/ui/Photo";
import { tourPhotos } from "@/lib/gallery";
import { ButtonLink } from "@/components/ui/Button";
import { formatDate, formatDateRange, formatPrice, formatWeekday, travelersLabel } from "@/lib/format";
import { toISODate, upcomingDepartures } from "@/lib/booking-rules";
import { PAYMENT_LABELS, STATUS_LABELS } from "@/lib/labels";

export const metadata: Metadata = { title: "Мои поездки" };

export default async function AccountPage() {
  const user = await requireUser("/account");
  const bookings = listBookings(user.id);
  const today = toISODate(new Date());

  if (bookings.length === 0) {
    return (
      <div className="rounded-xl bg-card p-8 text-center md:p-12">
        <h2 className="font-display text-[24px] font-bold">Пока нет поездок</h2>
        <p className="mx-auto mt-2 max-w-md text-muted">Выберите тур в каталоге — после бронирования он появится здесь.</p>
        <ButtonLink href="/tours" variant="accent" size="lg" className="mt-6">Выбрать тур</ButtonLink>
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-5">
      <h2 className="font-display text-[24px] font-bold">Мои поездки</h2>
      {bookings.map((b) => (
        <BookingItem
          key={b.code}
          b={{
            code: b.code,
            title: b.tour.title,
            tourSlug: b.tour.slug,
            dates: formatDateRange(b.startDate, b.endDate),
            travelers: travelersLabel(b.adults, b.children),
            total: formatPrice(b.total),
            status: b.status,
            statusLabel: STATUS_LABELS[b.status],
            paymentStatus: b.paymentStatus,
            paymentLabel: PAYMENT_LABELS[b.paymentStatus],
            canModify: b.canModify,
            past: b.endDate < today,
            startDate: b.startDate,
            departures: Array.from(new Set([b.startDate, ...upcomingDepartures(b.tour.weekday)]))
              .sort()
              .map((d) => ({ value: d, label: `${formatDate(d)}, ${formatWeekday(d)}` })),
            art: <Photo id={tourPhotos(b.tour.slug, b.tour.destination.slug)[0]} alt="" sizes="(min-width: 768px) 200px, 100vw" />,
          }}
        />
      ))}
    </div>
  );
}
