/** Placeholder with the same outline as the page, shown for the instant before saved runs are read. */
export function OverviewSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading overview" className="space-y-4 pt-6 md:pt-10">
      <div className="skeleton h-56 rounded-xl" />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="skeleton h-28 rounded-xl" />
        ))}
      </div>
    </div>
  )
}
