import { db } from "@/lib/db";
import { glampings, units } from "@/lib/db/schema";
import { desc, eq, sql } from "drizzle-orm";
import GlampingCard from "@/components/shared/glamping-card";
import Hero from "@/components/guest/hero";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let rows: Array<{ id: string; slug: string; title: string; city: string; coverUrl: string | null; minPrice: number }> = [];

  try {
    rows = await db
      .select({
        id: glampings.id,
        slug: glampings.slug,
        title: glampings.title,
        city: glampings.city,
        coverUrl: glampings.coverUrl,
        minPrice: sql<number>`min(${units.basePriceRub})::int`,
      })
      .from(glampings)
      .leftJoin(units, eq(units.glampingId, glampings.id))
      .groupBy(glampings.id)
      .orderBy(desc(glampings.createdAt))
      .limit(6);
  } catch (e) {
    console.error("Не удалось загрузить глэмпинги:", e);
  }

  const cities = Array.from(new Set(rows.map((r) => r.city))).slice(0, 6);

  return (
    <>
      <Hero />

      <section className="container-page py-16 sm:py-20">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-semibold sm:text-4xl">Популярные направления</h2>
            <p className="mt-2 text-muted">Места, которые чаще всего выбирают наши гости</p>
          </div>
          <Link href="/search" className="hidden sm:block"><Button variant="outline" size="sm">Смотреть все</Button></Link>
        </div>

        {rows.length === 0 ? (
          <div className="surface mt-8 p-10 text-center">
            <p className="font-display text-xl font-semibold">Пока пусто</p>
            <p className="mt-2 text-sm text-muted">
              Проверьте DATABASE_URL и выполните npm run db:migrate и npm run seed.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {rows.map((g) => <GlampingCard key={g.id} glamping={g} />)}
          </div>
        )}
      </section>

      {cities.length > 0 && (
        <section className="container-page pb-16">
          <h2 className="text-2xl font-semibold">Регионы</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {cities.map((c) => (
              <Link key={c} href={`/search?city=${encodeURIComponent(c)}`} className="chip transition-colors hover:border-primary/40 hover:text-foreground">
                {c}
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="container-page pb-20">
        <div className="surface relative overflow-hidden bg-[linear-gradient(120deg,hsl(158_55%_20%),hsl(170_45%_12%))] p-10 text-white sm:p-14">
          <div className="relative max-w-xl">
            <h2 className="text-3xl font-semibold sm:text-4xl">Сдавайте свой глэмпинг</h2>
            <p className="mt-3 text-white/70">Публикуйте объекты, управляйте календарём загрузки и принимайте оплату онлайн.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/owner/glampings/new"><Button variant="secondary" size="lg">Разместить объект</Button></Link>
              <Link href="/owner">
                <Button size="lg" className="border border-white/25 bg-white/10 text-white hover:bg-white/20">
                  Панель владельца
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
