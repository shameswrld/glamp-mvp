import {
  pgTable, uuid, text, timestamp, integer, jsonb, date, numeric,
  smallint, index, check, pgEnum,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

export const userRoleEnum = pgEnum("user_role", ["guest", "owner", "admin"]);
export const unitTypeEnum = pgEnum("unit_type", ["tent", "cabin", "dome", "a_frame"]);
export const bookingStatusEnum = pgEnum("booking_status", ["pending", "confirmed", "cancelled"]);
export const servicePerEnum = pgEnum("service_period", ["night", "stay", "person"]);

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  name: text("name").notNull(),
  role: userRoleEnum("role").notNull().default("guest"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const sessions = pgTable("sessions", {
  token: text("token").primaryKey(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  expiresAt: timestamp("expires_at").notNull(),
});

export const glampings = pgTable("glampings", {
  id: uuid("id").defaultRandom().primaryKey(),
  ownerId: uuid("owner_id").notNull().references(() => users.id),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  city: text("city").notNull(),
  address: text("address").notNull(),
  lat: numeric("lat"),
  lng: numeric("lng"),
  coverUrl: text("cover_url"),
  gallery: jsonb("gallery").notNull().default([]),
  amenities: jsonb("amenities").notNull().default([]),
  checkInTime: text("check_in_time").notNull().default("15:00"),
  checkOutTime: text("check_out_time").notNull().default("12:00"),
  minNights: integer("min_nights").notNull().default(1),
  pricingRules: jsonb("pricing_rules").notNull().default({}),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (t) => ({ cityIdx: index("idx_glampings_city").on(t.city) }));

export const units = pgTable("units", {
  id: uuid("id").defaultRandom().primaryKey(),
  glampingId: uuid("glamping_id").notNull().references(() => glampings.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  type: unitTypeEnum("type").notNull(),
  capacity: integer("capacity").notNull(),
  basePriceRub: integer("base_price_rub").notNull(),
  coverUrl: text("cover_url"),
});

export const seasons = pgTable("seasons", {
  id: uuid("id").defaultRandom().primaryKey(),
  glampingId: uuid("glamping_id").notNull().references(() => glampings.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  dateFrom: date("date_from").notNull(),
  dateTo: date("date_to").notNull(),
  priceModifier: numeric("price_modifier").notNull(),
  minNights: integer("min_nights").notNull().default(1),
});

export const services = pgTable("services", {
  id: uuid("id").defaultRandom().primaryKey(),
  glampingId: uuid("glamping_id").notNull().references(() => glampings.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  priceRub: integer("price_rub").notNull(),
  per: servicePerEnum("per").notNull(),
});

export const bookings = pgTable("bookings", {
  id: uuid("id").defaultRandom().primaryKey(),
  unitId: uuid("unit_id").notNull().references(() => units.id),
  guestId: uuid("guest_id").notNull().references(() => users.id),
  dateFrom: date("date_from").notNull(),
  dateTo: date("date_to").notNull(),
  guests: integer("guests").notNull(),
  totalRub: integer("total_rub").notNull(),
  status: bookingStatusEnum("status").notNull().default("pending"),
  yookassaPaymentId: text("yookassa_payment_id"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (t) => ({
  validDateRange: check("valid_date_range", sql`${t.dateTo} > ${t.dateFrom}`),
  guestsPositive: check("guests_positive", sql`${t.guests} > 0`),
  totalPositive: check("total_positive", sql`${t.totalRub} >= 0`),
  unitDateRangeIdx: index("idx_bookings_unit_id_date_from").on(t.unitId, t.dateFrom),
}));

export const reviews = pgTable("reviews", {
  id: uuid("id").defaultRandom().primaryKey(),
  bookingId: uuid("booking_id").notNull().unique().references(() => bookings.id, { onDelete: "cascade" }),
  guestId: uuid("guest_id").notNull().references(() => users.id),
  glampingId: uuid("glamping_id").notNull().references(() => glampings.id),
  rating: smallint("rating").notNull(),
  body: text("body"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (t) => ({
  glampingIdx: index("idx_reviews_glamping_id").on(t.glampingId),
  ratingCheck: check("rating_check", sql`${t.rating} BETWEEN 1 AND 5`),
}));

export type User = typeof users.$inferSelect;
export type Glamping = typeof glampings.$inferSelect;
export type Unit = typeof units.$inferSelect;
export type Season = typeof seasons.$inferSelect;
export type Service = typeof services.$inferSelect;
export type Booking = typeof bookings.$inferSelect;
export type Review = typeof reviews.$inferSelect;
