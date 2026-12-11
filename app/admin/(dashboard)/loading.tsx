export default function Loading() {
  return (
    <div className="space-y-6" aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading…</span>
      <div className="h-9 w-56 animate-pulse rounded-xl bg-rose/10" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((key) => (
          <div
            key={key}
            className="h-28 animate-pulse rounded-card bg-rose/5"
          />
        ))}
      </div>
      <div className="h-64 animate-pulse rounded-card bg-rose/5" />
    </div>
  );
}
