"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
export default function SearchBar() {
  const router = useRouter();
  const [city, setCity] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [guests, setGuests] = useState(2);
  const submit = (e: React.FormEvent) => { e.preventDefault(); const p = new URLSearchParams(); if (city) p.set("city", city); if (dateFrom) p.set("date_from", dateFrom); if (dateTo) p.set("date_to", dateTo); p.set("guests", String(guests)); router.push(`/search?${p.toString()}`); };
  const cell = "flex flex-col gap-1 px-4 py-3 border-b border-border sm:border-b-0 sm:border-r sm:last:border-r-0";
  const label = "text-[11px] font-medium uppercase tracking-wide text-muted";
  const input = "w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted/60";
  return (
    <form onSubmit={submit} className="grid overflow-hidden rounded-xl bg-card text-foreground shadow-lift sm:grid-cols-[1.4fr_1fr_1fr_auto_auto]">
      <div className={cell}><label className={label}>Где</label><input className={input} placeholder="Карелия, Алтай…" value={city} onChange={(e) => setCity(e.target.value)} /></div>
      <div className={cell}><label className={label}>Заезд</label><input type="date" className={input} value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} /></div>
      <div className={cell}><label className={label}>Выезд</label><input type="date" className={input} value={dateTo} onChange={(e) => setDateTo(e.target.value)} /></div>
      <div className={cell}><label className={label}>Гостей</label><select className={input} value={guests} onChange={(e) => setGuests(Number(e.target.value))}>{[1, 2, 3, 4, 5, 6].map((n) => <option key={n} value={n}>{n}</option>)}</select></div>
      <div className="flex items-center p-3"><Button type="submit" size="lg" className="w-full sm:w-auto">Найти</Button></div>
    </form>
  );
}
