import type { Metadata } from "next";
import { PageHero } from "@/components/layout/PageHero";
import { Footer } from "@/components/layout/Footer";
import { DestinationCard } from "@/components/sections/DestinationCard";
import { listDestinations } from "@/server/tours";
import { plural } from "@/lib/format";

export const metadata: Metadata = { title: "Направления", description: "Все направления Тропы: Турция, ОАЭ, Грузия, Казахстан и другие." };

// Ритм сетки: 7+5, дальше по три
const SPANS = ["lg:col-span-7", "lg:col-span-5", "lg:col-span-4", "lg:col-span-4", "lg:col-span-4", "lg:col-span-4", "lg:col-span-4", "lg:col-span-4"];

export default function DestinationsPage() {
  const destinations = listDestinations();
  const countries = new Set(destinations.map((d) => d.country)).size;
  return (
    <>
      <PageHero
        title="Направления"
        subtitle={`${destinations.length} ${plural(destinations.length, ["направление", "направления", "направлений"])} в ${countries} ${plural(countries, ["стране", "странах", "странах"])} — от моря до гор`}
      />
      <main id="main" className="container-page pt-8 pb-16 md:pt-12 md:pb-20">
        <div className="grid gap-3 sm:grid-cols-2 lg:auto-rows-[250px] lg:grid-cols-12">
          {destinations.map((d, i) => <DestinationCard key={d.slug} destination={d} className={SPANS[i % SPANS.length]} />)}
        </div>
      </main>
      <Footer />
    </>
  );
}
