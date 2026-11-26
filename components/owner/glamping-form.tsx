"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function GlampingForm({ mode, initial }: { mode: "create" | "edit", initial?: any }) {
  const router = useRouter();
  const [title, setTitle] = useState(initial?.title ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [city, setCity] = useState(initial?.city ?? "");
  const [address, setAddress] = useState(initial?.address ?? "");
  const [lat, setLat] = useState(initial?.lat?.toString() ?? "");
  const [lng, setLng] = useState(initial?.lng?.toString() ?? "");
  const [coverUrl, setCoverUrl] = useState(initial?.coverUrl ?? "");
  const [minNights, setMinNights] = useState(initial?.minNights ?? 1);
  const [amenitiesText, setAmenitiesText] = useState((initial?.amenities ?? []).join(", "));
  const [weekendMarkup, setWeekendMarkup] = useState(initial?.pricingRules?.weekendMarkup?.toString() ?? "");
  const [longStayDiscount, setLongStayDiscount] = useState(initial?.pricingRules?.longStayDiscount?.toString() ?? "");
  const [longStayMinNights, setLongStayMinNights] = useState(initial?.pricingRules?.longStayMinNights?.toString() ?? "");
  
  const [units, setUnits] = useState<any[]>(initial?.units || []);
  const [services, setServices] = useState<any[]>(initial?.services || []);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const body: any = {
      title, description, city, address,
      minNights: Number(minNights),
      amenities: amenitiesText.split(",").map((a) => a.trim()).filter(Boolean),
      pricingRules: {
        weekendMarkup: weekendMarkup ? Number(weekendMarkup) : undefined,
        longStayDiscount: longStayDiscount ? Number(longStayDiscount) : undefined,
        longStayMinNights: longStayMinNights ? Number(longStayMinNights) : undefined,
      },
      units: units.map(u => ({ ...u, capacity: Number(u.capacity), basePriceRub: Number(u.basePriceRub) })),
      services: services.map(s => ({ ...s, priceRub: Number(s.priceRub) })),
    };
    if (lat) body.lat = Number(lat);
    if (lng) body.lng = Number(lng);
    if (coverUrl) body.coverUrl = coverUrl;
    if (mode === "create") body.slug = slug;

    try {
      const res = mode === "create"
        ? await fetch("/api/glampings/create", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
        : await fetch(`/api/owner/glampings/${initial!.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error?.message || "Ошибка сохранения");
      } else {
        router.push("/owner/glampings");
        router.refresh();
      }
    } catch (err) {
      setError("Сетевая ошибка");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* ОСНОВНАЯ ИНФОРМАЦИЯ */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold border-b border-border pb-2">Основная информация</h3>
        <div>
          <label className="text-sm font-medium">Название</label>
          <Input value={title} onChange={(e) => setTitle(e.target.value)} required />
        </div>
        {mode === "create" && (
          <div>
            <label className="text-sm font-medium">Слаг (латиница, цифры, дефис)</label>
            <Input value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="lesnaya-tishina" required />
          </div>
        )}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium">Город</label>
            <Input value={city} onChange={(e) => setCity(e.target.value)} required />
          </div>
          <div>
            <label className="text-sm font-medium">Адрес</label>
            <Input value={address} onChange={(e) => setAddress(e.target.value)} required />
          </div>
        </div>
        <div>
          <label className="text-sm font-medium">Описание</label>
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={4} required className="w-full rounded-md border border-border bg-card text-foreground px-3 py-2 text-sm focus:outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/25" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="text-sm font-medium">Широта (lat)</label><Input value={lat} onChange={(e) => setLat(e.target.value)} type="number" step="any" /></div>
          <div><label className="text-sm font-medium">Долгота (lng)</label><Input value={lng} onChange={(e) => setLng(e.target.value)} type="number" step="any" /></div>
        </div>
        <div><label className="text-sm font-medium">Ссылка на обложку</label><Input value={coverUrl} onChange={(e) => setCoverUrl(e.target.value)} placeholder="https://..." /></div>
        <div><label className="text-sm font-medium">Удобства (через запятую)</label><Input value={amenitiesText} onChange={(e) => setAmenitiesText(e.target.value)} placeholder="wifi, баня, мангал" /></div>
      </div>

      {/* НОМЕРА (UNITS) */}
      <div className="space-y-4 border-t border-border pt-6">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-semibold">Варианты размещения</h3>
          <Button type="button" variant="outline" size="sm" onClick={() => setUnits([...units, { name: "", type: "tent", capacity: 2, basePriceRub: 5000 }])}>+ Добавить номер</Button>
        </div>
        {units.map((u, i) => (
          <div key={i} className="flex gap-2 items-end bg-card p-3 rounded-lg border border-border">
            <div className="flex-1"><label className="text-xs">Название</label><Input value={u.name} onChange={e => { const n=[...units]; n[i].name=e.target.value; setUnits(n); }} required /></div>
            <div><label className="text-xs">Тип</label>
              <select value={u.type} onChange={e => { const n=[...units]; n[i].type=e.target.value; setUnits(n); }} className="h-11 rounded-md border border-border bg-card text-foreground px-3 text-sm w-full focus:outline-none focus:border-primary/50">
                <option value="tent">Шатёр</option><option value="cabin">Домик</option><option value="dome">Купол</option><option value="a_frame">А-фрейм</option>
              </select>
            </div>
            <div className="w-24"><label className="text-xs">Мест</label><Input type="number" value={u.capacity} onChange={e => { const n=[...units]; n[i].capacity=e.target.value; setUnits(n); }} required /></div>
            <div className="w-32"><label className="text-xs">Цена/ночь</label><Input type="number" value={u.basePriceRub} onChange={e => { const n=[...units]; n[i].basePriceRub=e.target.value; setUnits(n); }} required /></div>
            <Button type="button" variant="destructive" onClick={() => setUnits(units.filter((_, idx) => idx !== i))}>X</Button>
          </div>
        ))}
      </div>

      {/* УСЛУГИ (SERVICES) */}
      <div className="space-y-4 border-t border-border pt-6">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-semibold">Дополнительные услуги</h3>
          <Button type="button" variant="outline" size="sm" onClick={() => setServices([...services, { name: "", priceRub: 1000, per: "stay" }])}>+ Добавить услугу</Button>
        </div>
        {services.map((s, i) => (
          <div key={i} className="flex gap-2 items-end bg-card p-3 rounded-lg border border-border">
            <div className="flex-1"><label className="text-xs">Название</label><Input value={s.name} onChange={e => { const n=[...services]; n[i].name=e.target.value; setServices(n); }} required /></div>
            <div className="w-32"><label className="text-xs">Цена (₽)</label><Input type="number" value={s.priceRub} onChange={e => { const n=[...services]; n[i].priceRub=e.target.value; setServices(n); }} required /></div>
            <div><label className="text-xs">За что</label>
              <select value={s.per} onChange={e => { const n=[...services]; n[i].per=e.target.value; setServices(n); }} className="h-11 rounded-md border border-border bg-card text-foreground px-3 text-sm w-full focus:outline-none focus:border-primary/50">
                <option value="stay">За проживание</option><option value="night">За ночь</option><option value="person">За человека</option>
              </select>
            </div>
            <Button type="button" variant="destructive" onClick={() => setServices(services.filter((_, idx) => idx !== i))}>X</Button>
          </div>
        ))}
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}
      <Button type="submit" disabled={submitting} className="w-full mt-4">
        {submitting ? "Сохраняем..." : mode === "create" ? "Создать глэмпинг" : "Сохранить изменения"}
      </Button>
    </form>
  );
}
