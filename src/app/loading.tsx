/** Route-level loading skeleton — mirrors the dashboard layout to avoid jank. */
export default function Loading() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading">
      <div>
        <div className="skeleton h-4 w-24" />
        <div className="skeleton mt-2 h-8 w-64" />
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <div className="skeleton h-48 md:col-span-2" />
        <div className="grid gap-4">
          <div className="skeleton h-[5.5rem]" />
          <div className="skeleton h-[5.5rem]" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="skeleton h-24" />
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="skeleton h-80" />
        <div className="skeleton h-80" />
      </div>
    </div>
  );
}
