import Link from "next/link";
export default function Footer() {
  return (
    <footer className="mt-24 border-t border-border bg-card/50">
      <div className="container-page grid gap-8 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div><p className="font-display text-lg font-semibold">Мох</p><p className="mt-2 text-sm text-muted">Глэмпинги, купола и домики на природе по всей России.</p></div>
      </div>
      <div className="border-t border-border py-5"><p className="container-page text-center text-xs text-muted">© {new Date().getFullYear()} Мох. Все права защищены.</p></div>
    </footer>
  );
}
