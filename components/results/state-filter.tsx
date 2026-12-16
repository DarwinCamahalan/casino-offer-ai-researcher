import { FilterPills } from '@/components/ui/filter-pills'
import type { StateFilter } from '@/lib/utils/filters'
import { US_STATES } from '@/types'

/** The "All / NJ / MI / PA / WV" filter. States with no items are left out. */
export function StateFilterPills({ value, onChange, counts, label = 'Filter by state' }: { value: StateFilter; onChange: (v: StateFilter) => void; counts: Record<StateFilter, number>; label?: string }) {
  const options = [{ value: 'all' as StateFilter, label: 'All', count: counts.all }, ...US_STATES.filter((s) => counts[s] > 0 || value === s).map((s) => ({ value: s as StateFilter, label: s, count: counts[s] }))]
  return <FilterPills label={label} options={options} value={value} onChange={onChange} />
}
