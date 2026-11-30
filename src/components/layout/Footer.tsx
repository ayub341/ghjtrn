import Link from "next/link";

/**
 * Контакты сервиса. В макете здесь заглушки — используем зарезервированный
 * учебный домен .example и номер-образец. Замените на настоящие в этом одном месте.
 */
export const CONTACTS = {
  email: "hello@tropa.example",
  phone: "+7 000 000 00 00",
  phoneHref: "+70000000000",
};

/** Подвал из макета: описание слева, колонки «Сервис» и «Контакты» справа. */
export function Footer() {
  return (
    <footer className="mt-auto">
      <div className="container-page flex flex-col gap-10 pt-16 pb-12 md:flex-row md:items-start md:justify-between md:pt-20">
        <div className="max-w-[280px]">
          <Link href="/" className="font-display text-[24px] font-extrabold text-ink">Тропа</Link>
          <p className="mt-3 text-[15px] leading-6 text-muted">Сервис бронирования путешествий. Учебный прототип.</p>
        </div>
        <div className="grid grid-cols-2 gap-x-16 gap-y-8 sm:flex sm:gap-16">
          <div className="flex flex-col gap-3 text-[15px]">
            <p className="font-bold text-ink">Сервис</p>
            <Link href="/tours" className="text-muted hover:text-brand-700">Туры</Link>
            <Link href="/destinations" className="text-muted hover:text-brand-700">Направления</Link>
            <Link href="/about" className="text-muted hover:text-brand-700">О сервисе</Link>
            <Link href="/terms" className="text-muted hover:text-brand-700">Условия</Link>
          </div>
          <div className="flex flex-col gap-3 text-[15px]">
            <p className="font-bold text-ink">Контакты</p>
            <a href={`mailto:${CONTACTS.email}`} className="text-muted hover:text-brand-700">{CONTACTS.email}</a>
            <a href={`tel:${CONTACTS.phoneHref}`} className="whitespace-nowrap text-muted hover:text-brand-700">{CONTACTS.phone}</a>
            <Link href="/mailbox" className="text-muted hover:text-brand-700">Учебная почта</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
