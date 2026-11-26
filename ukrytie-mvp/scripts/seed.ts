import "dotenv/config";
import bcrypt from "bcryptjs";
import { db } from "../lib/db";
import { users, glampings, units, seasons, services } from "../lib/db/schema";

async function seed() {
  console.log("Seeding database...");

  const passwordHash = await bcrypt.hash("password123", 10);

  const [owner] = await db
    .insert(users)
    .values({ email: "owner@ukrytie.ru", passwordHash, name: "Владелец Тест", role: "owner" })
    .onConflictDoNothing()
    .returning();

  await db
    .insert(users)
    .values({ email: "guest@ukrytie.ru", passwordHash, name: "Гость Тест", role: "guest" })
    .onConflictDoNothing()
    .returning();

  if (!owner) {
    console.log("Seed: пользователи уже существуют, пропуск");
    process.exit(0);
  }

  const demo = [
    { slug: "lesnaya-tishina", title: "Лесная тишина", city: "Карелия", address: "Республика Карелия, пос. Лумиваара", description: "Уютные домики среди соснового леса с панорамными окнами.", amenities: ["wifi", "баня", "мангал", "парковка"] },
    { slug: "ozernye-kupola", title: "Озёрные купола", city: "Ленинградская область", address: "Ленинградская обл., оз. Ястребиное", description: "Стеклянные купола на берегу озера, звёздное небо над головой.", amenities: ["wifi", "завтрак", "сапборды", "парковка"] },
    { slug: "gorny-vozduh", title: "Горный воздух", city: "Алтай", address: "Республика Алтай, Чемальский тракт", description: "Шатры в горах с видом на вершины и уникальным закатом.", amenities: ["баня", "трансфер", "трекинг", "мангал"] },
  ];

  for (const g of demo) {
    const [glamping] = await db
      .insert(glampings)
      .values({
        ownerId: owner.id,
        slug: g.slug,
        title: g.title,
        description: g.description,
        city: g.city,
        address: g.address,
        gallery: [],
        amenities: g.amenities,
        minNights: 2,
        pricingRules: { weekendMarkup: 0.25, longStayDiscount: 0.1, longStayMinNights: 7 },
      })
      .returning();

    await db.insert(units).values([
      { glampingId: glamping.id, name: "Шатёр №1", type: "tent", capacity: 2, basePriceRub: 6500 },
      { glampingId: glamping.id, name: "Домик №2", type: "cabin", capacity: 4, basePriceRub: 9500 },
    ]);

    await db.insert(seasons).values({
      glampingId: glamping.id,
      name: "Высокий сезон",
      dateFrom: "2024-06-01",
      dateTo: "2024-08-31",
      priceModifier: "1.5",
      minNights: 2,
    });

    await db.insert(services).values([
      { glampingId: glamping.id, name: "Баня на дровах", priceRub: 4000, per: "stay" },
      { glampingId: glamping.id, name: "Завтрак", priceRub: 700, per: "person" },
      { glampingId: glamping.id, name: "Уборка", priceRub: 1500, per: "stay" },
    ]);
  }

  console.log("Seed завершён. Логины: owner@ukrytie.ru / guest@ukrytie.ru, пароль: password123");
  process.exit(0);
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
