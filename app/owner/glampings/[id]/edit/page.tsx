import { db } from "@/lib/db";
import { glampings, units, services } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth/session";
import { redirect, notFound } from "next/navigation";
import GlampingForm from "@/components/owner/glamping-form";

export default async function EditGlampingPage({ params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user || (user.role !== "owner" && user.role !== "admin")) redirect("/login");

  const [glamping] = await db.select().from(glampings).where(eq(glampings.id, params.id)).limit(1);
  if (!glamping) notFound();
  if (glamping.ownerId !== user.id && user.role !== "admin") redirect("/owner/glampings");

  const unitList = await db.select().from(units).where(eq(units.glampingId, glamping.id));
  const serviceList = await db.select().from(services).where(eq(services.glampingId, glamping.id));

  const initial = {
    ...glamping,
    lat: glamping.lat ? Number(glamping.lat) : null,
    lng: glamping.lng ? Number(glamping.lng) : null,
    units: unitList,
    services: serviceList,
  };

  return (
    <div className="container-page max-w-2xl py-10">
      <h1 className="text-3xl font-display font-semibold mb-8">Редактирование: {glamping.title}</h1>
      <GlampingForm mode="edit" initial={initial as any} />
    </div>
  );
}
