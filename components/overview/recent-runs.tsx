import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import { StateTag } from '@/components/ui/state-tag'
import { formatDate, formatTime } from '@/lib/utils/format'
import type { RunRecord } from '@/types'

export function RecentRuns({ runs }: { runs: RunRecord[] }) {
  return (
    <ul className="-mx-2 space-y-1">
      {runs.map((run) => (
        <li key={run.id}>
          <Link href={`/results?run=${encodeURIComponent(run.id)}`} className="group grid grid-cols-[2.6rem_1fr_auto_1rem] items-center gap-3 rounded-xl px-3 py-2.5 transition-colors duration-200 hover:bg-sunken">
            <span className="data-mono text-sm font-medium text-mute">#{run.number}</span>
            <span className="min-w-0">
              <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                {run.states.map((s) => (
                  <StateTag key={s} state={s} />
                ))}
              </span>
              <span className="mt-0.5 block text-xs text-mute">{formatDate(run.timestamp)}, {formatTime(run.timestamp)}</span>
            </span>
            <span className="text-right text-xs text-soft">
              <span className="data-mono text-sm font-medium text-ink">{run.casinos.length}</span> casinos
              <br />
              <span className="data-mono text-sm font-medium text-ink">{run.comparisons.filter((c) => c.isBetter).length}</span> better
            </span>
            <ChevronRight aria-hidden className="size-4 text-mute transition-transform duration-200 group-hover:translate-x-1" />
          </Link>
        </li>
      ))}
    </ul>
  )
}
