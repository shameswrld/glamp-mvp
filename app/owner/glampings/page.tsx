import Link from "next/link";
import { db } from "@/lib/db";
import { glampings, bookings, units, users } from "@/lib/db/schema";
import { eq, and, desc, gte } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth/session";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default async function OwnerGlampingsPage() {
  const user = await getCurrentUser();
  if (!user || (user.role !== "owner" && user.role !== "admin")) redirect("/login");

  const myGlampings = await db.select().from(glampings).where(eq(glampings.ownerId, user.id));

  // Получаем подтвержденные брони для объектов этого владельца, начиная с сегодняшнего дня
  const today = new Date().toISOString().split("T")[0];
  const upcomingBookings = await db
    .select({
      id: bookings.id,
      dateFrom: bookings.dateFrom,
      dateTo: bookings.dateTo,
      guests: bookings.guests,
      totalRub: bookings.totalRub,
      unitName: units.name,
      glampingTitle: glampings.title,
      guestName: users.name,
      guestEmail: users.email,
    })
    .from(bookings)
    .innerJoin(units, eq(bookings.unitId, units.id))
    .innerJoin(glampings, eq(units.glampingId, glampings.id))
    .innerJoin(users, eq(bookings.guestId, users.id))
    .where(and(eq(glampings.ownerId, user.id), eq(bookings.status, "confirmed"), gte(bookings.dateTo, today)))
    .orderBy(bookings.dateFrom)
    .limit(10);

  return (
    <div className="container-page max-w-5xl py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-display text-3xl font-bold">Панель владельца</h1>
        <Link href="/owner/glampings/new"><Button>+ Новый глэмпинг</Button></Link>
      </div>

      <h2 className="text-2xl font-semibold mb-4">Ближайшие брони</h2>
      {upcomingBookings.length === 0 ? (
        <div className="surface p-6 text-center text-muted mb-10">
          Пока нет активных броней.
        </div>
      ) : (
        <div className="grid gap-4 mb-12">
          {upcomingBookings.map((b) => (
            <div key={b.id} className="surface flex flex-col sm:flex-row sm:items-center justify-between p-5 gap-4">
              <div>
                <p className="font-semibold">{b.glampingTitle} · {b.unitName}</p>
                <p className="text-sm text-muted mt-1">{b.dateFrom} → {b.dateTo} · {b.guests} гост.</p>
                <p className="text-sm mt-1">Гость: <span className="font-medium text-foreground">{b.guestName}</span> ({b.guestEmail})</p>
              </div>
              <div className="text-right">
                <p className="text-lg font-semibold">{b.totalRub} ₽</p>
                <span className="chip text-primary mt-2">Подтверждено</span>
              </div>
            </div>
          ))}
        </div>
      )}

      <h2 className="text-2xl font-semibold mb-4">Мои объекты</h2>
      {myGlampings.length === 0 ? (
        <p className="text-muted">У вас ещё нет глэмпингов.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {myGlampings.map((g) => (
            <div key={g.id} className="surface p-5 flex flex-col justify-between">
              <div>
                <h3 className="font-display text-xl font-semibold">{g.title}</h3>
                <p className="text-sm text-muted">{g.city}, {g.address}</p>
              </div>
              <div className="mt-4 flex gap-2">
                <Link href={`/owner/glampings/${g.id}/edit`}><Button variant="outline" size="sm">Редактировать</Button></Link>
                <form action={`/api/owner/glampings/${g.id}`} method="POST">
                  <input type="hidden" name="_method" value="DELETE" />
                  <Button variant="destructive" size="sm">Удалить</Button>
                </form>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
