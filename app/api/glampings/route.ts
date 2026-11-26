import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { glampings, units } from "@/lib/db/schema";
import { and, eq, sql, desc, asc } from "drizzle-orm";
import { handleApiError, ApiError } from "@/lib/api/errors";

const querySchema = z.object({
  city: z.string().optional(),
  date_from: z.string().optional(),
  date_to: z.string().optional(),
  guests: z.coerce.number().int().positive().optional(),
  amenities: z.string().optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(50).default(12),
  sort: z.enum(["price_asc", "price_desc", "rating_desc", "created_desc"]).default("created_desc"),
});

export async function GET(req: NextRequest) {
  try {
    const raw = Object.fromEntries(req.nextUrl.searchParams);
    const query = querySchema.parse(raw);

    const conditions = [];
    if (query.city) {
      conditions.push(eq(glampings.city, query.city));
    }
    if (query.amenities) {
      const amenityList = query.amenities.split(",");
      for (const amenity of amenityList) {
        conditions.push(sql`${glampings.amenities} @> ${JSON.stringify([amenity])}`);
      }
    }
    if (query.guests) {
      conditions.push(
        sql`EXISTS (SELECT 1 FROM ${units} WHERE ${units.glampingId} = ${glampings.id} AND ${units.capacity} >= ${query.guests})`
      );
    }

    const where = conditions.length > 0 ? and(...conditions) : undefined;

    const totalRes = await db
      .select({ count: sql<number>`count(DISTINCT ${glampings.id})::int` })
      .from(glampings)
      .leftJoin(units, eq(units.glampingId, glampings.id))
      .where(where);
    const totalCount = totalRes[0]?.count ?? 0;

    const offset = (query.page - 1) * query.limit;
    let orderBy;
    switch (query.sort) {
      case "price_asc":
        orderBy = asc(sql`min(${units.basePriceRub})`);
        break;
      case "price_desc":
        orderBy = desc(sql`min(${units.basePriceRub})`);
        break;
      case "rating_desc":
        // TODO: заменить на реальный средний рейтинг
        orderBy = desc(glampings.createdAt);
        break;
      default:
        orderBy = desc(glampings.createdAt);
    }

    const rows = await db
      .select({
        id: glampings.id,
        slug: glampings.slug,
        title: glampings.title,
        city: glampings.city,
        coverUrl: glampings.coverUrl,
        minPrice: sql<number>`min(${units.basePriceRub})::int`,
      })
      .from(glampings)
      .leftJoin(units, eq(units.glampingId, glampings.id))
      .where(where)
      .groupBy(glampings.id)
      .orderBy(orderBy)
      .limit(query.limit)
      .offset(offset);

    return NextResponse.json({
      data: rows,
      pagination: {
        page: query.page,
        limit: query.limit,
        total: totalCount,
        pages: Math.ceil(totalCount / query.limit),
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
