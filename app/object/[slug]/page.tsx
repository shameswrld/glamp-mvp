import { db } from "@/lib/db";
import { glampings, units, services } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default async function ObjectPage({ params }: { params: { slug: string } }) {
  const [glamping] = await db.select().from(glampings).where(eq(glampings.slug, params.slug)).limit(1);
  if (!glamping) notFound();

  const unitList = await db.select().from(units).where(eq(units.glampingId, glamping.id));
  const serviceList = await db.select().from(services).where(eq(services.glampingId, glamping.id));

  return (
    <div className="container-page py-12">
      <div className="max-w-4xl mx-auto">
        <Link href="/" className="text-sm text-muted hover:text-foreground mb-4 inline-block">&larr; На главную</Link>
        
        {glamping.coverUrl && (
          <div className="w-full h-80 rounded-2xl overflow-hidden mb-6 shadow-soft">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={glamping.coverUrl} alt={glamping.title} className="w-full h-full object-cover" />
          </div>
        )}

        <h1 className="text-4xl font-display font-semibold mb-2">{glamping.title}</h1>
        <p className="text-lg text-muted mb-6">{glamping.city}, {glamping.address}</p>
        
        <div className="surface p-6 mb-8">
          <h2 className="text-xl font-semibold mb-2">Описание</h2>
          <p className="text-foreground/80 whitespace-pre-wrap">{glamping.description}</p>
        </div>

        <h2 className="text-2xl font-display font-semibold mb-4">Варианты размещения</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {unitList.map((unit) => (
            <div key={unit.id} className="surface p-5 flex flex-col justify-between">
              <div>
                <h3 className="font-semibold text-lg">{unit.name}</h3>
                <p className="text-sm text-muted">Вместимость: до {unit.capacity} чел.</p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
                <span className="font-semibold text-lg">{unit.basePriceRub} ₽ <span className="text-sm text-muted font-normal">/ ночь</span></span>
                <Link href={`/booking/${unit.id}`}><Button size="sm">Забронировать</Button></Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
