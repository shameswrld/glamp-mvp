import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { units, bookings } from "@/lib/db/schema";
import { and, eq, gte, lte, or, sql } from "drizzle-orm";
import { handleApiError, ApiError } from "@/lib/api/errors";

const paramsSchema = z.object({
  id: z.string().uuid(),
});
const querySchema = z.object({
  from: z.string().date(),
  to: z.string().date(),
});

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = paramsSchema.parse(params);
    const { from, to } = querySchema.parse(Object.fromEntries(req.nextUrl.searchParams));

    const [unit] = await db.select().from(units).where(eq(units.id, id)).limit(1);
    if (!unit) {
      throw new ApiError(404, "NOT_FOUND", "Юнит не найден");
    }

    const occupied = await db
      .select({
        dateFrom: bookings.dateFrom,
        dateTo: bookings.dateTo,
      })
      .from(bookings)
      .where(
        and(
          eq(bookings.unitId, id),
          or(
            and(gte(bookings.dateTo, from), lte(bookings.dateFrom, to)),
            sql`${bookings.status} != 'cancelled'`
          ),
          sql`${bookings.status} != 'cancelled'`
        )
      );

    const blockedDates: string[] = [];
    for (const b of occupied) {
      let current = new Date(b.dateFrom);
      const end = new Date(b.dateTo);
      while (current < end) {
        blockedDates.push(current.toISOString().slice(0, 10));
        current.setDate(current.getDate() + 1);
      }
    }

    return NextResponse.json({
      unitId: unit.id,
      occupiedRanges: occupied.map((b) => ({ from: b.dateFrom, to: b.dateTo })),
      blockedDates,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
