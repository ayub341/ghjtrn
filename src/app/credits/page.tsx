import type { Metadata } from "next";
import { PageHero } from "@/components/layout/PageHero";
import { Footer } from "@/components/layout/Footer";
import { PHOTOS } from "@/lib/photos";

export const metadata: Metadata = { title: "Авторы фотографий" };

export default function CreditsPage() {
  return (
    <>
      <PageHero title="Авторы фотографий" subtitle="Снимки взяты с Wikimedia Commons по свободным лицензиям. Мы уменьшили их и кадрируем под размер экрана." />
      <main id="main" className="container-page pt-8 pb-16">
        <ul className="divide-y divide-divider rounded-xl border border-divider bg-card">
          {Object.entries(PHOTOS).map(([id, p]) => (
            <li key={id} className="px-4 py-3 text-[15px] break-words md:px-6">
              <a href={p.page} rel="noreferrer" target="_blank" className="font-semibold text-primary hover:underline">{p.title}</a>
              <span className="block text-muted">{p.author} · {p.licenseUrl ? <a href={p.licenseUrl} rel="noreferrer" target="_blank" className="underline">{p.license}</a> : p.license}</span>
            </li>
          ))}
        </ul>
      </main>
      <Footer />
    </>
  );
}
