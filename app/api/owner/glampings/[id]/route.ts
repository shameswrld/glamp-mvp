import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { glampings, units, services } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { glampingUpdateSchema } from "@/lib/shared/glamping-validation";
import { requireAuth } from "@/lib/auth/session";
import { handleApiError, ApiError } from "@/lib/api/errors";

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await requireAuth(["owner", "admin"]);
    const [existing] = await db.select().from(glampings).where(eq(glampings.id, params.id)).limit(1);
    if (!existing) throw new ApiError(404, "NOT_FOUND", "Глэмпинг не найден");
    if (existing.ownerId !== user.id && user.role !== "admin") {
      throw new ApiError(403, "FORBIDDEN", "Нет прав на этот глэмпинг");
    }

    const body = await req.json();
    const parsed = glampingUpdateSchema.safeParse(body);
    if (!parsed.success) throw new ApiError(400, "VALIDATION_ERROR", "Некорректные данные", parsed.error.flatten());

    const { units: unitsData, services: servicesData, ...glampingData } = parsed.data;

    const patch: Record<string, any> = {};
    if (glampingData.title !== undefined) patch.title = glampingData.title;
    if (glampingData.description !== undefined) patch.description = glampingData.description;
    if (glampingData.city !== undefined) patch.city = glampingData.city;
    if (glampingData.address !== undefined) patch.address = glampingData.address;
    if (glampingData.lat !== undefined) patch.lat = glampingData.lat === null ? null : glampingData.lat.toString();
    if (glampingData.lng !== undefined) patch.lng = glampingData.lng === null ? null : glampingData.lng.toString();
    if (glampingData.coverUrl !== undefined) patch.coverUrl = glampingData.coverUrl || null;
    if (glampingData.minNights !== undefined) patch.minNights = glampingData.minNights;
    if (glampingData.amenities !== undefined) patch.amenities = glampingData.amenities;
    if (glampingData.pricingRules !== undefined) patch.pricingRules = glampingData.pricingRules;

    await db.update(glampings).set(patch).where(eq(glampings.id, params.id));

    // Синхронизация юнитов (в MVP просто удаляем старые и вставляем новые)
    if (unitsData) {
      await db.delete(units).where(eq(units.glampingId, params.id));
      if (unitsData.length > 0) {
        await db.insert(units).values(unitsData.map(u => ({ ...u, id: undefined, glampingId: params.id })));
      }
    }
    // Синхронизация услуг
    if (servicesData) {
      await db.delete(services).where(eq(services.glampingId, params.id));
      if (servicesData.length > 0) {
        await db.insert(services).values(servicesData.map(s => ({ ...s, id: undefined, glampingId: params.id })));
      }
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}
