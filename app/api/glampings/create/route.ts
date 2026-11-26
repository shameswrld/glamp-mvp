import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { glampings, units, services } from "@/lib/db/schema";
import { glampingCreateSchema } from "@/lib/shared/glamping-validation";
import { requireAuth } from "@/lib/auth/session";
import { handleApiError, ApiError } from "@/lib/api/errors";

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuth(["owner", "admin"]);
    const body = await req.json();
    const parsed = glampingCreateSchema.safeParse(body);
    if (!parsed.success) throw new ApiError(400, "VALIDATION_ERROR", "Неверные данные", parsed.error.flatten());

    const { units: unitsData, services: servicesData, ...glampingData } = parsed.data;

    const [newGlamping] = await db.insert(glampings).values({
      ...glampingData,
      ownerId: user.id,
    }).returning();

    if (unitsData.length > 0) {
      await db.insert(units).values(unitsData.map(u => ({ ...u, id: undefined, glampingId: newGlamping.id })));
    }
    if (servicesData.length > 0) {
      await db.insert(services).values(servicesData.map(s => ({ ...s, id: undefined, glampingId: newGlamping.id })));
    }

    return NextResponse.json({ glamping: newGlamping });
  } catch (error) {
    return handleApiError(error);
  }
}
