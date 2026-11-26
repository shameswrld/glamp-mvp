import { db } from "@/lib/db";
import { glampings, units } from "@/lib/db/schema";
import { desc, eq, sql, and } from "drizzle-orm";
import GlampingCard from "@/components/shared/glamping-card";
import SearchBar from "@/components/guest/search-bar";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: { city?: string; date_from?: string; date_to?: string; guests?: string };
}) {
  const { city } = searchParams;

  let query = db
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
    .orderBy(desc(glampings.createdAt));

  if (city) {
    query = query.where(eq(glampings.city, city)) as any;
  }

  const rows = await query;

  return (
    <div className="container-page py-10">
      <div className="mb-8">
        <SearchBar />
      </div>

      <div className="flex items-end justify-between gap-4 mb-6">
        <h1 className="text-3xl font-display font-semibold">
          {city ? `Результаты в: ${city}` : "Все глэмпинги"}
        </h1>
        <p className="text-sm text-muted">Найдено: {rows.length}</p>
      </div>

      {rows.length === 0 ? (
        <div className="surface p-10 text-center">
          <p className="font-display text-xl font-semibold">Ничего не найдено</p>
          <p className="mt-2 text-sm text-muted">Попробуйте изменить запрос или выбрать другой регион.</p>
          <Link href="/search" className="mt-4 inline-block">
            <Button variant="outline">Сбросить фильтры</Button>
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map((g) => (
            <GlampingCard key={g.id} glamping={g} />
          ))}
        </div>
      )}
    </div>
  );
}
