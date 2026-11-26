import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { bookings, units, glampings, seasons, services } from "@/lib/db/schema";
import { eq, and, or, gte, lte, inArray } from "drizzle-orm";
import { requireAuth } from "@/lib/auth/session";
import { bookingSchema } from "@/lib/shared/validation";
import { calculateTotalPrice } from "@/lib/shared/pricing";
import { createYooKassaPayment } from "@/lib/yookassa";
import { handleApiError, ApiError } from "@/lib/api/errors";

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuth();
    const body = await req.json();
    const parsed = bookingSchema.safeParse(body);
    if (!parsed.success) throw new ApiError(400, "VALIDATION_ERROR", "Неверные данные", parsed.error.flatten());

    const { unitId, dateFrom, dateTo, guests, serviceIds } = parsed.data;

    const [unit] = await db.select().from(units).where(eq(units.id, unitId)).limit(1);
    if (!unit) throw new ApiError(404, "NOT_FOUND", "Юнит не найден");

    const overlapping = await db.select().from(bookings).where(
      and(
        eq(bookings.unitId, unitId),
        eq(bookings.status, "confirmed"),
        or(and(lte(bookings.dateFrom, dateTo), gte(bookings.dateTo, dateFrom)))
      )
    );
    if (overlapping.length > 0) throw new ApiError(409, "CONFLICT", "Эти даты уже заняты");

    const [glamping] = await db.select().from(glampings).where(eq(glampings.id, unit.glampingId)).limit(1);
    const seasonList = await db.select().from(seasons).where(eq(seasons.glampingId, glamping.id));
    
    let selectedServices: any[] = [];
    if (serviceIds && serviceIds.length > 0) {
      selectedServices = await db.select().from(services).where(inArray(services.id, serviceIds));
    }

    const total = calculateTotalPrice({
      basePrice: unit.basePriceRub,
      dateFrom: new Date(dateFrom),
      dateTo: new Date(dateTo),
      guests,
      seasons: seasonList.map(s => ({ dateFrom: new Date(s.dateFrom), dateTo: new Date(s.dateTo), priceModifier: Number(s.priceModifier), minNights: s.minNights })),
      pricingRules: glamping.pricingRules as any || {},
      services: selectedServices.map(s => ({ price: s.priceRub, per: s.per }))
    });

    const [booking] = await db.insert(bookings).values({
      unitId, guestId: user.id, dateFrom, dateTo, guests, totalRub: total, status: "pending"
    }).returning();

    const payment = await createYooKassaPayment(total, booking.id, `Бронь ${glamping.title} - ${unit.name}`);
    
    await db.update(bookings).set({ yookassaPaymentId: payment.paymentId, status: "confirmed" }).where(eq(bookings.id, booking.id));

    return NextResponse.json({ paymentUrl: payment.paymentUrl });
  } catch (error) {
    return handleApiError(error);
  }
}
