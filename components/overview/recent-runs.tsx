import Link from 'next/link'
import { StateTag } from '@/components/ui/state-tag'
import { formatDate, formatTime } from '@/lib/utils/format'
import type { RunRecord } from '@/types'

export function RecentRuns({ runs }: { runs: RunRecord[] }) {
  return (
    <ul className="divide-y divide-rule">
      {runs.map((run) => (
        <li key={run.id}>
          <Link href={`/results?run=${encodeURIComponent(run.id)}`} className="group -mx-2 grid grid-cols-[3.2rem_1fr_auto] items-center gap-3 rounded px-2 py-3 hover:bg-sunken">
            <span className="data-mono text-sm text-mute">#{run.number}</span>
            <span className="min-w-0">
              <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                {run.states.map((s) => (
                  <StateTag key={s} state={s} />
                ))}
              </span>
              <span className="mt-0.5 block text-xs text-mute">{formatDate(run.timestamp)}, {formatTime(run.timestamp)}</span>
            </span>
            <span className="text-right text-xs text-soft">
              <span className="data-mono text-sm text-ink">{run.casinos.length}</span> casinos
              <br />
              <span className="data-mono text-sm text-ink">{run.comparisons.filter((c) => c.isBetter).length}</span> better
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
