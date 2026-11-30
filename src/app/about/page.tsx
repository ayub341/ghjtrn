import type { Metadata } from "next";
import { PageHero } from "@/components/layout/PageHero";
import { Footer, CONTACTS } from "@/components/layout/Footer";
import { StepNumber } from "@/components/ui/StepNumber";
import { FeedbackForm } from "@/components/forms/FeedbackForm";
import { MailIcon } from "@/components/icons";

export const metadata: Metadata = { title: "О сервисе", description: "Как работает Тропа: поиск, сравнение и бронирование туров." };

const STEPS = [
  { title: "Найдите тур", text: "Укажите направление и даты на главной или откройте каталог с фильтрами по типу отдыха, бюджету и длительности." },
  { title: "Сравните варианты", text: "В карточке тура — программа по дням, что входит в цену и ближайшие даты вылета. Понравившееся сохраняйте в избранное." },
  { title: "Забронируйте", text: "Выберите дату и состав путешественников. Сумма считается сразу, подтверждение приходит на почту." },
  { title: "Управляйте поездкой", text: "В личном кабинете можно оплатить бронь, перенести даты или отменить поездку не позднее чем за 3 дня." },
];

const FAQ = [
  { q: "Это настоящий туроператор?", a: "Нет. «Тропа» — учебный проект: туры, цены и оплата здесь демонстрационные, реальные деньги не списываются." },
  { q: "Сколько стоит детский билет?", a: "Для детей от 2 до 11 лет — 70 % от цены взрослого. Итог пересчитывается автоматически при выборе состава." },
  { q: "Можно ли отменить бронь?", a: "Да, в личном кабинете — бесплатно, если до вылета больше 3 дней. Оплаченная сумма возвращается на карту." },
  { q: "Куда приходят письма?", a: "В учебном режиме письма не отправляются по-настоящему — их можно прочитать в разделе «Учебная почта» в подвале сайта." },
];

export default function AboutPage() {
  return (
    <>
      <PageHero title="О сервисе" subtitle="Тропа помогает выбрать поездку и забронировать её без звонков и лишних вкладок" />
      <main id="main" className="container-page flex flex-col gap-16 pt-10 pb-16 md:pt-16 md:pb-20">
        <section aria-labelledby="how">
          <h2 id="how" className="text-[30px] font-extrabold tracking-[-1px] md:text-[40px]">Как это работает</h2>
          <ol className="mt-8 grid gap-4 md:grid-cols-2 md:gap-6 lg:grid-cols-4">
            {STEPS.map((s, i) => (
              <li key={s.title} className="rounded-xl bg-white p-6 md:p-8">
                <StepNumber n={i + 1} />
                <h3 className="pt-6 text-[20px] font-bold">{s.title}</h3>
                <p className="pt-2 text-[16px] leading-[1.6] text-muted">{s.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="faq">
          <h2 id="faq" className="text-[30px] font-extrabold tracking-[-1px] md:text-[40px]">Частые вопросы</h2>
          <div className="mt-8 flex flex-col gap-3">
            {FAQ.map((f) => (
              <details key={f.q} className="group rounded-xl bg-white px-6 py-5 md:px-8">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-[18px] font-bold [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <span className="text-[24px] text-brand-700 transition-transform group-open:rotate-45" aria-hidden>+</span>
                </summary>
                <p className="pt-3 text-[16px] leading-[1.6] text-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section aria-labelledby="contact" className="grid gap-8 rounded-2xl bg-white p-6 md:p-12 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <h2 id="contact" className="text-[28px] font-extrabold tracking-[-0.8px] md:text-[36px]">Напишите нам</h2>
            <p className="mt-3 text-[16px] leading-[1.6] text-muted">Ответим на вопросы о турах и поможем выбрать направление.</p>
            <a href={`mailto:${CONTACTS.email}`} className="mt-6 inline-flex items-center gap-3 font-semibold text-brand-700 hover:underline">
              <MailIcon className="size-5" /> {CONTACTS.email}
            </a>
          </div>
          <FeedbackForm />
        </section>
      </main>
      <Footer />
    </>
  );
}
