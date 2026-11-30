import type { Metadata } from "next";
import { PageHero } from "@/components/layout/PageHero";
import { Footer } from "@/components/layout/Footer";

export const metadata: Metadata = { title: "Условия использования" };

const SECTIONS = [
  { title: "1. Учебный характер сервиса", text: "«Тропа» создана как учебный проект. Туры, цены, даты и оплата являются демонстрационными, договор с туроператором не заключается, денежные средства не списываются." },
  { title: "2. Аккаунт", text: "Для бронирования нужен аккаунт. Пароль хранится только в виде защищённого хеша. Вы отвечаете за сохранность своего пароля и можете в любой момент сменить его в профиле." },
  { title: "3. Бронирование и оплата", text: "Стоимость рассчитывается за взрослого; для детей от 2 до 11 лет — 70 % стоимости. Бронь подтверждается сразу. Учебная оплата имитирует успешный платёж без ввода данных карты." },
  { title: "4. Изменение и отмена", text: "Изменить дату вылета или отменить бронь можно в личном кабинете не позднее чем за 3 дня до вылета. При отмене оплаченной брони статус оплаты меняется на «возвращено»." },
  { title: "5. Персональные данные", text: "Мы храним только данные, необходимые для бронирования: имя, email, телефон и пожелания к поездке. Данные не передаются третьим лицам." },
];

export default function TermsPage() {
  return (
    <>
      <PageHero title="Условия использования" subtitle="Коротко и по делу" />
      <main id="main" className="container-page pt-10 pb-16 md:pt-14">
        <div className="max-w-[760px] rounded-xl bg-white p-6 md:p-10">
          {SECTIONS.map((s) => (
            <section key={s.title} className="border-b border-divider py-5 first:pt-0 last:border-0 last:pb-0">
              <h2 className="text-[20px] font-bold">{s.title}</h2>
              <p className="mt-2 text-[16px] leading-[1.6] text-muted">{s.text}</p>
            </section>
          ))}
        </div>
      </main>
      <Footer />
    </>
  );
}
