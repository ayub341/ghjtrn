import type { ReactNode } from "react";
import { Header } from "./Header";

/** Шапка сайта + заголовок страницы. */
export async function PageHero({ title, subtitle, children }: { title: ReactNode; subtitle?: ReactNode; children?: ReactNode }) {
  return (
    <>
      <Header />
      <div className="border-b border-divider bg-card">
        <div className="container-page py-7 md:py-9">
          <h1 className="text-[28px] leading-tight font-bold tracking-[-0.6px] md:text-[36px]">{title}</h1>
          {subtitle && <p className="mt-2 max-w-[70ch] text-[16px] text-muted">{subtitle}</p>}
          {children}
        </div>
      </div>
    </>
  );
}
