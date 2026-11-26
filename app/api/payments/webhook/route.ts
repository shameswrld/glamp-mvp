import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { bookings } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { handleApiError } from "@/lib/api/errors";

export async function POST(req: NextRequest) {
  try {
    const event = await req.json();
    if (event?.event === "payment.succeeded") {
      const paymentId = event.object?.id;
      const bookingId = event.object?.metadata?.booking_id;
      if (bookingId) {
        await db.update(bookings).set({ status: "confirmed" }).where(eq(bookings.id, bookingId));
      } else if (paymentId) {
        await db.update(bookings).set({ status: "confirmed" }).where(eq(bookings.yookassaPaymentId, paymentId));
      }
    }
    if (event?.event === "payment.canceled") {
      const paymentId = event.object?.id;
      const bookingId = event.object?.metadata?.booking_id;
      if (bookingId) {
        await db.update(bookings).set({ status: "cancelled" }).where(eq(bookings.id, bookingId));
      } else if (paymentId) {
        await db.update(bookings).set({ status: "cancelled" }).where(eq(bookings.yookassaPaymentId, paymentId));
      }
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}
