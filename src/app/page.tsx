import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { SearchForm } from "@/components/sections/SearchForm";
import { DestinationCard } from "@/components/sections/DestinationCard";
import { StepNumber } from "@/components/ui/StepNumber";
import { ButtonLink } from "@/components/ui/Button";
import { destinationNames, popularDestinations } from "@/server/tours";
import { getCurrentUser } from "@/server/auth";

export const dynamic = "force-dynamic";

const BENEFITS = [
  { title: "Всё в одном месте", text: "Туры, отели и билеты собраны на одном сайте, не нужно переключаться между вкладками." },
  { title: "Понятное сравнение", text: "Цены, даты и условия показаны в одном виде, чтобы выбрать вариант без лишних шагов." },
  { title: "Бронирование без стресса", text: "Подтверждение сразу на экране и на почте, а изменить поездку можно из личного кабинета." },
];

/** Главная страница — экран «Главная» из Figma. */
export default async function HomePage() {
  const [destinations, user] = [popularDestinations(4), await getCurrentUser()];
  return (
    <>
      {/* Первый экран: градиент 154° и два декоративных круга, как в макете */}
      <section
        className="relative overflow-hidden"
        style={{ backgroundImage: "linear-gradient(154deg, #0a4a4c 0%, #0b6e6e 55%, #3fa39a 100%)" }}
      >
        <div className="absolute -top-[120px] left-[calc(50%+456px)] hidden size-[420px] rounded-full bg-accent-500 opacity-90 lg:block" aria-hidden />
        <div className="absolute -top-16 -right-24 size-56 rounded-full bg-accent-500 opacity-90 md:-top-28 md:-right-28 lg:hidden" aria-hidden />
        <div className="absolute top-[406px] left-[calc(50%+116px)] hidden size-[520px] rounded-full bg-brand-900 opacity-55 md:block" aria-hidden />
        <Header transparent />
        <div className="container-page relative pb-16 md:pb-24">
          <div className="max-w-[720px] pt-8 md:pt-[72px]">
            <h1 className="font-display text-[40px] leading-[1.05] font-extrabold tracking-[-1.5px] text-white sm:text-[52px] md:text-[64px]">
              Найдите путь, который вам по душе
            </h1>
            <p className="mt-6 max-w-[560px] text-[18px] leading-[1.5] text-on-dark-strong md:text-[20px]">
              Подбирайте направления, сравнивайте туры и бронируйте поездку за несколько шагов.
            </p>
          </div>
          <div className="pt-10 md:pt-14">
            <SearchForm destinations={destinationNames()} />
          </div>
        </div>
      </section>

      <main id="main">
        <section className="container-page pt-16 md:pt-24" aria-labelledby="popular-title">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 id="popular-title" className="text-[30px] leading-tight font-extrabold tracking-[-1px] text-ink md:text-[40px]">
                Популярные направления
              </h2>
              <p className="pt-3 text-[16px] text-muted md:text-[18px]">Куда чаще всего отправляются наши путешественники</p>
            </div>
            <Link href="/destinations" className="shrink-0 text-[16px] font-semibold text-brand-700 hover:underline">
              Все направления →
            </Link>
          </div>
          <div className="grid gap-4 pt-8 sm:grid-cols-2 md:gap-6 md:pt-10 lg:grid-cols-4">
            {destinations.map((d) => <DestinationCard key={d.slug} destination={d} />)}
          </div>
        </section>

        <section className="container-page pt-16 md:pt-24" aria-labelledby="why-title">
          <h2 id="why-title" className="max-w-[640px] text-[30px] leading-tight font-extrabold tracking-[-1px] text-ink md:text-[40px]">
            Почему планировать поездку с Тропой удобно
          </h2>
          <div className="grid gap-4 pt-8 md:gap-6 md:pt-10 lg:grid-cols-3">
            {BENEFITS.map((b, i) => (
              <div key={b.title} className="rounded-xl bg-white p-6 md:p-8">
                <StepNumber n={i + 1} />
                <h3 className="pt-6 text-[20px] font-bold text-ink md:text-[22px]">{b.title}</h3>
                <p className="pt-2 text-[16px] leading-[1.6] text-muted">{b.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="container-page pt-16 md:pt-24">
          <div className="flex flex-col items-start gap-8 rounded-2xl bg-brand-900 p-8 md:flex-row md:items-center md:justify-between md:p-16">
            <div className="max-w-[560px]">
              <h2 className="text-[28px] leading-tight font-extrabold tracking-[-0.8px] text-white md:text-[36px]">
                Готовы выбрать следующую поездку?
              </h2>
              <p className="pt-4 text-[17px] leading-[1.5] text-on-dark md:text-[18px]">
                {user
                  ? "Сохраняйте понравившиеся туры в избранное и следите за бронированиями в личном кабинете."
                  : "Создайте аккаунт, сохраняйте понравившиеся туры и бронируйте в пару кликов."}
              </p>
            </div>
            {user ? (
              <ButtonLink href="/tours" variant="accent" size="lg">Смотреть туры</ButtonLink>
            ) : (
              <ButtonLink href="/register" variant="accent" size="lg">Создать аккаунт</ButtonLink>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
