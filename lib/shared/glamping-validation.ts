import { z } from "zod";

export const unitSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, "Название номера обязательно"),
  type: z.enum(["tent", "cabin", "dome", "a_frame"]),
  capacity: z.coerce.number().int().positive(),
  basePriceRub: z.coerce.number().int().positive(),
});

export const serviceSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, "Название услуги обязательно"),
  priceRub: z.coerce.number().int().positive(),
  per: z.enum(["night", "stay", "person"]),
});

export const glampingCreateSchema = z.object({
  slug: z.string().min(1).max(100).regex(/^[a-z0-9-]+$/, "Только латиница, цифры и дефис"),
  title: z.string().min(1, "Название обязательно"),
  description: z.string().min(10, "Описание — минимум 10 символов"),
  city: z.string().min(1, "Город обязателен"),
  address: z.string().min(1, "Адрес обязателен"),
  lat: z.coerce.number().min(-90).max(90).optional(),
  lng: z.coerce.number().min(-180).max(180).optional(),
  coverUrl: z.string().url().optional().or(z.literal("")),
  minNights: z.coerce.number().int().positive().default(1),
  amenities: z.array(z.string()).default([]),
  pricingRules: z.object({
    weekendMarkup: z.number().min(0).max(2).optional(),
    longStayDiscount: z.number().min(0).max(1).optional(),
    longStayMinNights: z.number().int().positive().optional(),
  }).optional().default({}),
  units: z.array(unitSchema).default([]),
  services: z.array(serviceSchema).default([]),
});

export const glampingUpdateSchema = glampingCreateSchema.partial().omit({ slug: true });
