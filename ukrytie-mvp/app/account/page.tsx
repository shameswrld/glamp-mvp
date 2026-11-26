import { db } from "@/lib/db";
import { bookings, units, glampings } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth/session";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

const statusText: Record<string, string> = {
  pending: "Ожидает оплаты",
  confirmed: "Подтверждено",
  cancelled: "Отменено",
};

export default async function AccountPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const rows = await db
    .select({
      id: bookings.id,
      dateFrom: bookings.dateFrom,
      dateTo: bookings.dateTo,
      guests: bookings.guests,
      totalRub: bookings.totalRub,
      status: bookings.status,
      unitName: units.name,
      glampingTitle: glampings.title,
    })
    .from(bookings)
    .innerJoin(units, eq(bookings.unitId, units.id))
    .innerJoin(glampings, eq(units.glampingId, glampings.id))
    .where(eq(bookings.guestId, user.id))
    .orderBy(desc(bookings.createdAt))
    .limit(50);

  return (
    <div className="container-page max-w-4xl py-10">
      <h1 className="text-3xl font-semibold">Мои брони</h1>

      {rows.length === 0 ? (
        <div className="surface mt-8 p-10 text-center">
          <p className="font-display text-xl font-semibold">Броней пока нет</p>
          <p className="mt-2 text-sm text-muted">Найдите глэмпинг и забронируйте даты.</p>
          <Link href="/search" className="mt-6 inline-block"><Button>Перейти к поиску</Button></Link>
        </div>
      ) : (
        <div className="mt-8 space-y-4">
          {rows.map((b) => (
            <div key={b.id} className="surface flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="font-display text-lg font-semibold">{b.glampingTitle}</h3>
                <p className="text-sm text-muted">{b.unitName} · {b.dateFrom} → {b.dateTo} · {b.guests} гост.</p>
                <p className="mt-1 text-sm font-medium">{b.totalRub} ₽</p>
              </div>
              <div className="flex items-center gap-3">
                <span className={"chip " + (b.status === "cancelled" ? "text-destructive" : b.status === "confirmed" ? "text-primary" : "")}>
                  {statusText[b.status]}
                </span>
                {b.status !== "cancelled" && (
                  <form action={`/api/bookings/${b.id}/cancel`} method="POST">
                    <Button type="submit" variant="outline" size="sm">Отменить</Button>
                  </form>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
