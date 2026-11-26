export interface SeasonInput {
  dateFrom: Date;
  dateTo: Date;
  priceModifier: number;
  minNights: number;
}
export interface ServiceInput {
  price: number;
  per: "night" | "stay" | "person";
}
export interface PricingRules {
  weekendMarkup?: number;
  longStayDiscount?: number;
  longStayMinNights?: number;
}
export interface PriceCalculationInput {
  basePrice: number;
  dateFrom: Date;
  dateTo: Date;
  guests: number;
  seasons: SeasonInput[];
  pricingRules: PricingRules;
  services: ServiceInput[];
}

export function calculateTotalPrice(input: PriceCalculationInput): number {
  const { basePrice, dateFrom, dateTo, guests, seasons, pricingRules, services } = input;
  const nights = Math.round((dateTo.getTime() - dateFrom.getTime()) / 86400000);
  let total = 0;

  for (let d = new Date(dateFrom); d < dateTo; d.setDate(d.getDate() + 1)) {
    let nightPrice = basePrice;
    const season = seasons.find((s) => d >= s.dateFrom && d < s.dateTo);
    if (season) nightPrice *= season.priceModifier;
    total += nightPrice;
  }

  const weekendMarkup = pricingRules.weekendMarkup ?? 0.2;
  if (weekendMarkup > 0) {
    const weekendNights = Array.from({ length: nights }, (_, i) => {
      const d = new Date(dateFrom);
      d.setDate(d.getDate() + i);
      const day = d.getDay();
      return day === 5 || day === 6 || day === 0;
    }).filter(Boolean).length;
    total += basePrice * weekendMarkup * weekendNights;
  }

  const longStayMinNights = pricingRules.longStayMinNights ?? 7;
  const longStayDiscount = pricingRules.longStayDiscount ?? 0.1;
  if (nights >= longStayMinNights && longStayDiscount > 0) total *= 1 - longStayDiscount;

  for (const s of services) {
    if (s.per === "night") total += s.price * nights;
    else if (s.per === "stay") total += s.price;
    else total += s.price * guests;
  }

  return Math.round(total);
}
