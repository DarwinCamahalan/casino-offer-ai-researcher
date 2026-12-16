'use client'

import { useMemo, useState } from 'react'
import { SearchField } from '@/components/ui/field'
import { EmptyState } from '@/components/ui/empty-state'
import { countByState, filterComparisons, type StateFilter } from '@/lib/utils/filters'
import { cn } from '@/lib/utils'
import { ComparisonRow } from './comparison-row'
import { StateFilterPills } from './state-filter'
import type { ComparisonRecord } from '@/types'

export function ComparisonPanel({ items }: { items: ComparisonRecord[] }) {
  const [state, setState] = useState<StateFilter>('all')
  const [betterOnly, setBetterOnly] = useState(true)
  const [query, setQuery] = useState('')
  const counts = useMemo(() => countByState(items), [items])
  const shown = useMemo(() => filterComparisons(items, { state, betterOnly, query }), [items, state, betterOnly, query])
  const betterCount = items.filter((i) => i.isBetter).length

  return (
    <div>
      <div className="flex flex-col gap-3 py-5 md:flex-row md:items-center md:justify-between">
        <StateFilterPills value={state} onChange={setState} counts={counts} />
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <button
            type="button"
            role="switch"
            aria-checked={betterOnly}
            onClick={() => setBetterOnly((v) => !v)}
            className="inline-flex h-10 items-center gap-3 rounded text-sm font-medium"
          >
            <span aria-hidden className={cn('relative h-5 w-9 rounded-full border border-ink transition-colors duration-300', betterOnly ? 'bg-ink' : 'bg-surface')}>
              <span className={cn('absolute top-0.5 size-3.5 rounded-full transition-all duration-300 ease-out', betterOnly ? 'left-[1.15rem] bg-mark' : 'left-0.5 bg-ink')} />
            </span>
            Better than yours only <span className="data-mono text-xs text-mute">{betterCount}</span>
          </button>
          <SearchField label="Search comparisons" value={query} onChange={setQuery} placeholder="Search casino or offer" className="sm:w-60" />
        </div>
      </div>
      <p role="status" className="sr-only">{shown.length} comparisons shown</p>
      {shown.length ? (
        <div className="space-y-3">{shown.map((item, i) => <ComparisonRow key={item.id} item={item} index={i} />)}</div>
      ) : (
        <EmptyState title="No comparisons match" body="Try another state, switch off the better-only filter, or clear the search." />
      )}
    </div>
  )
}
