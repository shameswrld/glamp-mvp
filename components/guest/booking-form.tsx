"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { calculateTotalPrice } from "@/lib/shared/pricing";

export default function BookingForm({ unit, glamping, seasons, services }: { unit: any, glamping: any, seasons: any[], services: any[] }) {
  const router = useRouter();
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [guests, setGuests] = useState(1);
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const toggleService = (id: string) => {
    setSelectedServices(prev => 
      prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]
    );
  };

  const totalPrice = useMemo(() => {
    if (!dateFrom || !dateTo) return 0;
    const from = new Date(dateFrom);
    const to = new Date(dateTo);
    if (to <= from) return 0;

    const activeServices = services
      .filter(s => selectedServices.includes(s.id))
      .map(s => ({ price: s.priceRub, per: s.per }));

    return calculateTotalPrice({
      basePrice: unit.basePriceRub,
      dateFrom: from,
      dateTo: to,
      guests,
      seasons: seasons.map(s => ({
        dateFrom: new Date(s.dateFrom),
        dateTo: new Date(s.dateTo),
        priceModifier: Number(s.priceModifier),
        minNights: s.minNights
      })),
      pricingRules: glamping.pricingRules || {},
      services: activeServices
    });
  }, [dateFrom, dateTo, guests, unit, glamping, seasons, services, selectedServices]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPending(true);
    setError(null);

    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ unitId: unit.id, dateFrom, dateTo, guests, serviceIds: selectedServices }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error?.message || "Ошибка бронирования");
      
      router.push(data.paymentUrl);
    } catch (err: any) {
      setError(err.message);
      setPending(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="surface p-6 space-y-6">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-medium mb-1 block">Заезд</label>
          <Input type="date" required value={dateFrom} onChange={e => setDateFrom(e.target.value)} min={new Date().toISOString().split("T")[0]} />
        </div>
        <div>
          <label className="text-sm font-medium mb-1 block">Выезд</label>
          <Input type="date" required value={dateTo} onChange={e => setDateTo(e.target.value)} min={dateFrom || new Date().toISOString().split("T")[0]} />
        </div>
      </div>
      <div>
        <label className="text-sm font-medium mb-1 block">Гостей (макс. {unit.capacity})</label>
        <Input type="number" required min={1} max={unit.capacity} value={guests} onChange={e => setGuests(Number(e.target.value))} />
      </div>

      {services.length > 0 && (
        <div>
          <label className="text-sm font-medium mb-2 block border-t border-border pt-4">Дополнительные услуги</label>
          <div className="space-y-2">
            {services.map(s => (
              <label key={s.id} className="flex items-center gap-3 cursor-pointer">
                <input 
                  type="checkbox" 
                  className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                  checked={selectedServices.includes(s.id)}
                  onChange={() => toggleService(s.id)}
                />
                <span className="text-sm">{s.name}</span>
                <span className="text-sm text-muted ml-auto">+{s.priceRub} ₽</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {error && <p className="text-sm text-destructive">{error}</p>}

      <div className="border-t border-border pt-4 flex items-center justify-between">
        <div>
          <p className="text-sm text-muted">Итого к оплате</p>
          <p className="text-2xl font-semibold">{totalPrice} ₽</p>
        </div>
        <Button type="submit" size="lg" disabled={pending || totalPrice === 0}>
          {pending ? "Бронируем..." : "Перейти к оплате"}
        </Button>
      </div>
    </form>
  );
}
