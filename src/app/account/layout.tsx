import { PageHero } from "@/components/layout/PageHero";
import { Footer } from "@/components/layout/Footer";
import { AccountTabs } from "@/components/sections/AccountTabs";
import { requireUser } from "@/server/auth";
import { logoutAction } from "@/app/actions/auth";

/** Общая раскладка личного кабинета: приветствие, вкладки, кнопка выхода. */
export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser("/account");
  return (
    <>
      <PageHero title={`Здравствуйте, ${user.name}`} subtitle={user.email}>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <AccountTabs />
          <form action={logoutAction}>
            <button type="submit" className="min-h-11 rounded-full px-4 text-[15px] font-semibold text-on-dark hover:text-white hover:underline">
              Выйти
            </button>
          </form>
        </div>
      </PageHero>
      <main id="main" className="container-page pt-8 pb-16 md:pt-10 md:pb-20">{children}</main>
      <Footer />
    </>
  );
}
