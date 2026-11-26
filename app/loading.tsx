export default function Loading() {
  return (
    <div className="container-page py-16">
      <div className="mx-auto h-10 w-64 animate-pulse rounded-md bg-foreground/10" />
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="animate-pulse overflow-hidden rounded-lg border border-border bg-card">
            <div className="h-48 bg-foreground/10" />
            <div className="space-y-3 p-4">
              <div className="h-5 w-2/3 rounded bg-foreground/10" />
              <div className="h-4 w-1/3 rounded bg-foreground/10" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
