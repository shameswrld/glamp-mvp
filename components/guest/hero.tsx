import SearchBar from "./search-bar";

const features = [
  { t: "Проверенные места", d: "Каждый объект проходит ручную модерацию" },
  { t: "Честная цена", d: "Итоговая стоимость видна до оплаты" },
  { t: "Мгновенная бронь", d: "Даты блокируются сразу, без двойных продаж" },
];

export default function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-border/50">
      {/* Динамический градиент */}
      <div className="absolute inset-0 -z-10 hero-gradient" />
      
      {/* Сетка-точки: темная в светлой теме, светлая в темной */}
      <div className="absolute inset-0 -z-10 opacity-[0.04] dark:opacity-[0.15] [background-image:radial-gradient(hsl(var(--foreground))_1px,transparent_1px)] [background-size:22px_22px]" />
      
      {/* Декоративные пятна */}
      <div className="absolute -left-32 top-10 -z-10 h-80 w-80 rounded-full bg-secondary/15 dark:bg-secondary/25 blur-[100px]" />
      <div className="absolute -right-24 bottom-0 -z-10 h-96 w-96 rounded-full bg-primary/10 dark:bg-primary/30 blur-[120px]" />

      <div className="container-page flex min-h-[78vh] flex-col justify-center py-20 text-foreground">
        <span className="chip w-fit border-primary/20 bg-primary/5 text-primary animate-fade-up">
          Более 40 площадок в 12 регионах
        </span>

        <h1 className="mt-6 max-w-3xl text-4xl font-semibold leading-[1.05] animate-fade-up sm:text-5xl lg:text-6xl">
          Отдых на природе,<br className="hidden sm:block" /> к которому хочется вернуться
        </h1>

        <p className="mt-5 max-w-xl text-base text-muted animate-fade-up sm:text-lg">
          Купола под звёздами, домики в сосновом лесу и шатры в горах. Выбирайте даты и бронируйте за пару минут.
        </p>

        <div className="mt-9 max-w-4xl animate-fade-up">
          <SearchBar />
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-3">
          {features.map((f) => (
            <div key={f.t} className="border-l border-border pl-4">
              <p className="text-sm font-medium text-foreground">{f.t}</p>
              <p className="mt-1 text-sm text-muted">{f.d}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
