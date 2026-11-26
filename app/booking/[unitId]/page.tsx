import { db } from "@/lib/db";
import { glampings, units, seasons, services } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import BookingForm from "@/components/guest/booking-form";

export default async function BookingPage({ params }: { params: { unitId: string } }) {
  const [unit] = await db.select().from(units).where(eq(units.id, params.unitId)).limit(1);
  if (!unit) notFound();

  const [glamping] = await db.select().from(glampings).where(eq(glampings.id, unit.glampingId)).limit(1);
  const seasonList = await db.select().from(seasons).where(eq(seasons.glampingId, glamping.id));
  const serviceList = await db.select().from(services).where(eq(services.glampingId, glamping.id));

  return (
    <div className="container-page py-12 max-w-2xl">
      <h1 className="text-3xl font-display font-semibold mb-2">Бронирование</h1>
      <p className="text-muted mb-8">{glamping.title} · {unit.name}</p>
      
      <BookingForm unit={unit} glamping={glamping} seasons={seasonList} services={serviceList} />
    </div>
  );
}
