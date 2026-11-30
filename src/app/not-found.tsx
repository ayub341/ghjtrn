import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ButtonLink } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <>
      <div className="bg-brand-900"><Header /></div>
      <main id="main" className="container-page flex flex-1 flex-col items-center justify-center py-20 text-center">
        <p className="font-display text-[96px] leading-none font-extrabold text-brand-700/30 md:text-[140px]">404</p>
        <h1 className="mt-4 text-[30px] font-extrabold tracking-[-1px] md:text-[40px]">Эта тропа никуда не ведёт</h1>
        <p className="mt-3 max-w-md text-[17px] text-muted">Страница не найдена: возможно, ссылка устарела или в адресе опечатка.</p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <ButtonLink href="/" variant="primary" size="lg">На главную</ButtonLink>
          <ButtonLink href="/tours" variant="outline" size="lg">Смотреть туры</ButtonLink>
        </div>
      </main>
      <Footer />
    </>
  );
}
