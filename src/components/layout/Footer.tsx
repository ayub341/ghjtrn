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
    <footer className="mt-auto pt-16">
      <div className="border-t border-divider bg-card"><div className="container-page flex flex-col gap-10 py-10 md:flex-row md:items-start md:justify-between">
        <div className="max-w-[280px]">
          <Link href="/" className="font-display text-[24px] font-bold text-ink">Тропа</Link>
          <p className="mt-3 text-[15px] leading-6 text-muted">Сервис бронирования путешествий. Учебный прототип.</p>
        </div>
        <div className="grid grid-cols-2 gap-x-8 gap-y-8 sm:flex sm:gap-16">
          <div className="flex flex-col gap-3 text-[15px]">
            <p className="font-bold text-ink">Сервис</p>
            <Link href="/tours" className="text-muted hover:text-primary">Туры</Link>
            <Link href="/hotels" className="text-muted hover:text-primary">Отели</Link>
            <Link href="/offers" className="text-muted hover:text-primary">Подборки</Link>
            <Link href="/destinations" className="text-muted hover:text-primary">Направления</Link>
            <Link href="/about" className="text-muted hover:text-primary">О сервисе</Link>
            <Link href="/terms" className="text-muted hover:text-primary">Условия</Link>
          </div>
          <div className="flex flex-col gap-3 text-[15px]">
            <p className="font-bold text-ink">Контакты</p>
            <a href={`mailto:${CONTACTS.email}`} className="text-muted hover:text-primary">{CONTACTS.email}</a>
            <a href={`tel:${CONTACTS.phoneHref}`} className="whitespace-nowrap text-muted hover:text-primary">{CONTACTS.phone}</a>
            <Link href="/mailbox" className="text-muted hover:text-primary">Учебная почта</Link>
            <Link href="/credits" className="text-muted hover:text-primary">Авторы фото</Link>
          </div>
        </div>
      </div></div>
    </footer>
  );
}
