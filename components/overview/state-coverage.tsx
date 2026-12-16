import { STATE_VAR } from '@/lib/constants'
import { StateTag } from '@/components/ui/state-tag'
import { STATE_NAMES, type StateTotals } from '@/types'

/** One row per state: casinos found (bar and number), then offers and better offers as plain figures. */
export function StateCoverage({ rows }: { rows: StateTotals[] }) {
  const max = Math.max(1, ...rows.map((r) => r.casinos))
  return (
    <ul className="divide-y divide-rule">
      {rows.map((row) => (
        <li key={row.state} className="py-4 first:pt-0">
          <div className="flex items-baseline justify-between gap-4">
            <p className="flex items-baseline gap-3">
              <StateTag state={row.state} />
              <span className="font-display text-xl">{STATE_NAMES[row.state]}</span>
            </p>
            <p className="font-display text-3xl tabular-nums leading-none">
              {row.casinos}
              <span className="ml-1.5 font-sans text-xs text-mute">casinos</span>
            </p>
          </div>
          <div aria-hidden className="mt-2.5 h-1.5 bg-sunken">
            <div className="h-full" style={{ width: `${(row.casinos / max) * 100}%`, background: `hsl(${STATE_VAR[row.state]})` }} />
          </div>
          <p className="mt-2 text-xs text-mute">
            <span className="data-mono text-soft">{row.offers}</span> offers tracked ·{' '}
            <span className="data-mono text-soft">{row.better}</span> times better than yours
          </p>
        </li>
      ))}
    </ul>
  )
}
