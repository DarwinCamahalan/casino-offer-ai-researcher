'use client'

import { STATE_VAR } from '@/lib/constants'
import { useEntered } from '@/lib/hooks/use-entered'
import { StateTag } from '@/components/ui/state-tag'
import { STATE_NAMES, type StateTotals } from '@/types'

/** One row per state: casinos found (bar and number), then offers and better offers as plain figures. */
export function StateCoverage({ rows }: { rows: StateTotals[] }) {
  const entered = useEntered()
  const max = Math.max(1, ...rows.map((r) => r.casinos))
  return (
    <ul className="space-y-5">
      {rows.map((row, i) => (
        <li key={row.state}>
          <div className="flex items-baseline justify-between gap-4">
            <p className="flex items-baseline gap-2.5">
              <StateTag state={row.state} />
              <span className="font-semibold">{STATE_NAMES[row.state]}</span>
            </p>
            <p className="font-display text-2xl tabular-nums leading-none">
              {row.casinos}
              <span className="ml-1.5 text-xs font-medium text-mute">casinos</span>
            </p>
          </div>
          <div aria-hidden className="mt-2.5 h-2 overflow-hidden rounded-full bg-sunken">
            <div className="h-full rounded-full transition-[width] duration-[900ms] ease-out" style={{ width: entered ? `${(row.casinos / max) * 100}%` : '0%', background: `hsl(${STATE_VAR[row.state]})`, transitionDelay: `${200 + i * 100}ms` }} />
          </div>
          <p className="mt-1.5 text-xs text-mute">
            <span className="data-mono text-soft">{row.offers}</span> offers tracked ·{' '}
            <span className="data-mono text-soft">{row.better}</span> times better than yours
          </p>
        </li>
      ))}
    </ul>
  )
}
