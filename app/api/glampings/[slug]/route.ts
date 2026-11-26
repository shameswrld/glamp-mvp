import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { glampings, units, reviews } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";
import { handleApiError, ApiError } from "@/lib/api/errors";

const paramsSchema = z.object({
  slug: z.string().min(1),
});

export async function GET(req: NextRequest, { params }: { params: { slug: string } }) {
  try {
    const { slug } = paramsSchema.parse(params);
    const [glamping] = await db.select().from(glampings).where(eq(glampings.slug, slug)).limit(1);
    if (!glamping) {
      throw new ApiError(404, "NOT_FOUND", "Глэмпинг не найден");
    }

    const [unitList, reviewList] = await Promise.all([
      db.select().from(units).where(eq(units.glampingId, glamping.id)),
      db.select().from(reviews).where(eq(reviews.glampingId, glamping.id)).orderBy(desc(reviews.createdAt)).limit(10),
    ]);

    return NextResponse.json({
      glamping,
      units: unitList,
      reviews: reviewList,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
