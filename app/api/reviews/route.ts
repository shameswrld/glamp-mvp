import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { reviews, bookings, units } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { reviewSchema } from "@/lib/shared/validation";
import { requireAuth } from "@/lib/auth/session";
import { handleApiError, ApiError } from "@/lib/api/errors";

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuth();
    const body = await req.json();
    const parsed = reviewSchema.safeParse(body);
    if (!parsed.success) {
      throw new ApiError(400, "VALIDATION_ERROR", "Некорректные данные", parsed.error.flatten());
    }
    const { bookingId, rating, body: text } = parsed.data;

    const [booking] = await db.select().from(bookings).where(eq(bookings.id, bookingId)).limit(1);
    if (!booking) throw new ApiError(404, "NOT_FOUND", "Бронь не найдена");
    if (booking.guestId !== user.id) throw new ApiError(403, "FORBIDDEN", "Нельзя оставить отзыв на чужую бронь");
    if (booking.status !== "confirmed") {
      throw new ApiError(400, "NOT_CONFIRMED", "Отзыв можно оставить только после подтверждённой брони");
    }

    const [unit] = await db.select().from(units).where(eq(units.id, booking.unitId)).limit(1);
    if (!unit) throw new ApiError(404, "NOT_FOUND", "Юнит не найден");

    const existing = await db.select().from(reviews).where(eq(reviews.bookingId, bookingId)).limit(1);
    if (existing.length > 0) throw new ApiError(409, "ALREADY_REVIEWED", "Отзыв на эту бронь уже существует");

    const [review] = await db
      .insert(reviews)
      .values({ bookingId, guestId: user.id, glampingId: unit.glampingId, rating, body: text })
      .returning();

    return NextResponse.json({ review }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
