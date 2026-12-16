import Link from 'next/link'
import { ArrowRight, Trash2 } from 'lucide-react'
import { Button, buttonStyles } from '@/components/ui/button'
import { StateTag } from '@/components/ui/state-tag'
import { formatDate, formatDuration, formatTime } from '@/lib/utils/format'
import type { RunRecord } from '@/types'

const Figure = ({ value, label }: { value: number; label: string }) => (
  <div>
    <dd className="font-display text-3xl leading-none tabular-nums">{value}</dd>
    <dt className="mt-1 text-xs text-mute">{label}</dt>
  </div>
)

/** One run on the timeline. The dot on the rail marks the latest. */
export function RunEntry({ run, latest, index, onDelete }: { run: RunRecord; latest: boolean; index: number; onDelete: (run: RunRecord) => void }) {
  return (
    <li className="anim-rise card grid gap-x-6 gap-y-3 p-5 transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-lift md:grid-cols-[9.5rem_1fr_auto] md:p-6" style={{ ['--d' as string]: `${Math.min(index, 8) * 55}ms` }}>
      <div>
        <p className="data-mono flex items-center gap-2 text-sm">
          Run {run.number}
          {latest && <span className="rounded-full bg-mark px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wide text-on-mark">Latest</span>}
        </p>
        <p className="mt-1 text-sm text-soft">{formatDate(run.timestamp)}</p>
        <p className="text-xs text-mute">{formatTime(run.timestamp)} · {formatDuration(run.durationMs)}</p>
      </div>
      <div>
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1" aria-label={`States: ${run.states.join(', ')}`}>
          {run.states.map((s) => <StateTag key={s} state={s} />)}
        </p>
        <dl className="mt-4 grid max-w-md grid-cols-4 gap-4">
          <Figure value={run.casinos.length} label="Casinos" />
          <Figure value={run.offers.length} label="Offers" />
          <Figure value={run.comparisons.length} label="Compared" />
          <Figure value={run.comparisons.filter((c) => c.isBetter).length} label="Better" />
        </dl>
      </div>
      <div className="flex items-center gap-2 md:flex-col md:items-stretch">
        <Link href={`/results?run=${encodeURIComponent(run.id)}`} className={buttonStyles({ variant: 'outline', size: 'sm' })}>
          Open <ArrowRight />
        </Link>
        <Button variant="ghost" size="sm" onClick={() => onDelete(run)} aria-label={`Delete run ${run.number}`}>
          <Trash2 /> Delete
        </Button>
      </div>
    </li>
  )
}
