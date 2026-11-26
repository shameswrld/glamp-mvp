import Link from "next/link";

interface GlampingCardProps {
  glamping: { id: string; slug: string; title: string; city: string; coverUrl?: string | null; minPrice?: number | null; };
}

export default function GlampingCard({ glamping }: GlampingCardProps) {
  const { slug, title, city, coverUrl, minPrice } = glamping;

  return (
    <Link href={`/object/${slug}`} className="group surface overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-lift">
      <div className="relative h-52 w-full overflow-hidden bg-secondary/15">
        {coverUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={coverUrl} alt={title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[linear-gradient(135deg,hsl(158_45%_22%),hsl(170_40%_14%))]">
            <span className="font-display text-4xl font-semibold text-white/85">{title.trim().charAt(0).toUpperCase()}</span>
          </div>
        )}
        <span className="absolute left-3 top-3 rounded-full bg-background/90 px-2.5 py-1 text-[11px] font-medium backdrop-blur">{city}</span>
      </div>
      <div className="p-5">
        <h3 className="font-display text-lg font-semibold leading-snug transition-colors group-hover:text-primary">{title}</h3>
        <div className="mt-3 flex items-end justify-between">
          <p className="text-sm text-muted">за ночь</p>
          <p className="text-base font-semibold">от {minPrice ?? 0} <span className="text-muted">₽</span></p>
        </div>
      </div>
    </Link>
  );
}
