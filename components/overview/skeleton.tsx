/** Placeholder with the same outline as the page, shown for the instant before saved runs are read. */
export function OverviewSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading overview" className="pt-8 md:pt-14">
      <div className="h-3 w-24 bg-sunken" />
      <div className="mt-6 h-28 max-w-3xl bg-sunken md:h-44" />
      <div className="mt-10 h-24 border-y border-ink" />
    </div>
  )
}
