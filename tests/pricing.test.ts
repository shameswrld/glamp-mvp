import { describe, it, expect } from "vitest";
import { calculateTotalPrice } from "../lib/shared/pricing";

describe("calculateTotalPrice", () => {
  const base = {
    basePrice: 5000,
    dateFrom: new Date("2024-05-13"),
    dateTo: new Date("2024-05-15"),
    guests: 2,
    seasons: [],
    pricingRules: {},
    services: [],
  };

  it("считает базовую стоимость за 2 ночи", () => {
    expect(calculateTotalPrice(base)).toBe(10000);
  });

  it("применяет сезонный модификатор", () => {
    const total = calculateTotalPrice({
      ...base,
      seasons: [{ dateFrom: new Date("2024-05-01"), dateTo: new Date("2024-06-01"), priceModifier: 1.5, minNights: 1 }],
    });
    expect(total).toBeGreaterThan(10000);
  });

  it("применяет скидку за долгое проживание", () => {
    const total = calculateTotalPrice({
      ...base,
      dateFrom: new Date("2024-05-01"),
      dateTo: new Date("2024-05-10"),
      pricingRules: { longStayDiscount: 0.1, longStayMinNights: 7, weekendMarkup: 0 },
    });
    expect(total).toBeLessThan(5000 * 9);
  });

  it("добавляет услуги per person", () => {
    const total = calculateTotalPrice({
      ...base,
      services: [{ price: 700, per: "person" }],
      pricingRules: { weekendMarkup: 0 },
    });
    expect(total).toBe(10000 + 700 * 2);
  });
});
