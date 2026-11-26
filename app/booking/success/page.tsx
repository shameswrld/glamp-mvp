import { db } from "@/lib/db";
import { bookings } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default async function BookingSuccessPage({
  searchParams,
}: {
  searchParams: { booking_id?: string; payment_id?: string };
}) {
  let booking = null;
  if (searchParams.booking_id) {
    const [found] = await db
      .select()
      .from(bookings)
      .where(eq(bookings.id, searchParams.booking_id))
      .limit(1);
    booking = found ?? null;
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16 text-center">
      <div className="text-5xl">✓</div>
      <h1 className="mt-4 font-display text-3xl font-bold">Бронь принята</h1>
      <p className="mt-2 text-muted">
        {booking
          ? `Заезд ${booking.dateFrom} — выезд ${booking.dateTo}, сумма ${booking.totalRub} ₽`
          : "Ожидайте подтверждения оплаты. Подробности — в личном кабинете."}
      </p>
      <Link href="/account" className="mt-6 inline-block">
        <Button>Перейти к моим броням</Button>
      </Link>
    </div>
  );
}
