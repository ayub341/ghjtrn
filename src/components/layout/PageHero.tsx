import type { ReactNode } from "react";
import { Header } from "./Header";

/** Тёмная шапка страницы с заголовком — как блок «Туры / Подобрано под ваш запрос» в макете. */
export async function PageHero({ title, subtitle, children }: { title: ReactNode; subtitle?: ReactNode; children?: ReactNode }) {
  return (
    <div className="bg-brand-900">
      <Header />
      <div className="container-page pt-4 pb-10 md:pt-6 md:pb-14">
        <h1 className="font-display text-[34px] leading-tight font-extrabold tracking-[-1px] text-white md:text-[44px]">{title}</h1>
        {subtitle && <p className="mt-3 text-[16px] text-on-dark md:text-[18px]">{subtitle}</p>}
        {children}
      </div>
    </div>
  );
}
