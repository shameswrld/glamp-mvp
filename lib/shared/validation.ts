import { z } from "zod";

export const bookingSchema = z.object({
  unitId: z.string().uuid(),
  dateFrom: z.string().date(),
  dateTo: z.string().date(),
  guests: z.number().int().positive(),
  serviceIds: z.array(z.string().uuid()).optional().default([]),
});

export const reviewSchema = z.object({
  bookingId: z.string().uuid(),
  rating: z.number().int().min(1).max(5),
  body: z.string().optional(),
});

export const glampingParamsSchema = z.object({ slug: z.string().min(1) });
export const availabilityQuerySchema = z.object({ from: z.string().date(), to: z.string().date() });
