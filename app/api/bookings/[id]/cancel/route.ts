import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { bookings } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { requireAuth } from "@/lib/auth/session";
import { handleApiError, ApiError } from "@/lib/api/errors";

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await requireAuth();
    
    const [booking] = await db.select().from(bookings).where(eq(bookings.id, params.id)).limit(1);
    if (!booking) throw new ApiError(404, "NOT_FOUND", "Бронь не найдена");
    
    if (booking.guestId !== user.id && user.role !== "admin") {
      throw new ApiError(403, "FORBIDDEN", "Нет прав на отмену этой брони");
    }

    if (booking.status === "cancelled") {
      throw new ApiError(400, "BAD_REQUEST", "Бронь уже отменена");
    }

    await db.update(bookings).set({ status: "cancelled" }).where(eq(bookings.id, params.id));

    // Редирект обратно в личный кабинет после успешной отмены
    return NextResponse.redirect(new URL("/account", req.url));
  } catch (error) {
    return handleApiError(error);
  }
}
