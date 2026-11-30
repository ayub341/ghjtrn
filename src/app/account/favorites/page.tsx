import type { Metadata } from "next";
import { requireUser } from "@/server/auth";
import { listFavorites } from "@/server/favorites";
import { TourCard } from "@/components/sections/TourCard";
import { ButtonLink } from "@/components/ui/Button";

export const metadata: Metadata = { title: "Избранное" };

export default async function FavoritesPage() {
  const user = await requireUser("/account/favorites");
  const tours = listFavorites(user.id);
  if (tours.length === 0) {
    return (
      <div className="rounded-xl bg-white p-8 text-center md:p-12">
        <h2 className="font-display text-[24px] font-bold">В избранном пусто</h2>
        <p className="mx-auto mt-2 max-w-md text-muted">Нажмите на сердечко на карточке тура, чтобы сохранить его и вернуться позже.</p>
        <ButtonLink href="/tours" variant="accent" size="lg" className="mt-6">Перейти в каталог</ButtonLink>
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-5">
      <h2 className="font-display text-[24px] font-bold">Избранное · {tours.length}</h2>
      {tours.map((t) => <TourCard key={t.id} tour={t} favorite />)}
    </div>
  );
}
