import Link from 'next/link'
import { ArrowRight, Plus } from 'lucide-react'
import { buttonStyles } from '@/components/ui/button'
import { StateTag } from '@/components/ui/state-tag'
import { formatDate, formatTime, plural } from '@/lib/utils/format'
import type { RunRecord } from '@/types'

const Num = ({ children }: { children: React.ReactNode }) => (
  <span className="highlight whitespace-nowrap rounded-lg px-2 py-0.5 [box-decoration-break:clone]">{children}</span>
)

/** The top card: one sentence saying what the latest run found, beside a solid panel naming the run. */
export function Headline({ run }: { run: RunRecord }) {
  const better = run.comparisons.filter((c) => c.isBetter).length
  return (
    <div className="anim-rise card grid overflow-hidden lg:grid-cols-[1fr_17rem]">
      <div className="p-6 md:p-9">
        <p className="eyebrow">Overview · latest run</p>
        <h1 className="font-display mt-3 max-w-3xl text-[1.9rem] leading-[1.35] md:text-[2.5rem] md:leading-[1.3]">
          Your database is missing <Num>{plural(run.casinos.length, 'casino')}</Num> and trails the market on <Num>{plural(better, 'offer')}</Num>.
        </h1>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link href="/research" className={buttonStyles({ variant: 'primary', size: 'lg' })}>
            <Plus /> Start new research
          </Link>
          <Link href={`/results?run=${encodeURIComponent(run.id)}`} className={buttonStyles({ variant: 'outline', size: 'lg' })}>
            Open these results <ArrowRight className="nudge" />
          </Link>
        </div>
      </div>
      <div className="flex flex-col justify-between gap-6 bg-mark p-6 text-on-mark md:p-9 lg:p-7">
        <div>
          <p className="font-mono text-[11px] font-medium uppercase tracking-eyebrow opacity-70">Latest run</p>
          <p className="font-display mt-1 text-6xl leading-none">#{run.number}</p>
        </div>
        <div className="text-sm font-medium">
          <p>{formatDate(run.timestamp)}</p>
          <p className="opacity-70">{formatTime(run.timestamp)} · {plural(run.comparisons.length, 'comparison')}</p>
          <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1" aria-label={`States: ${run.states.join(', ')}`}>
            {run.states.map((s) => (
              <span key={s} className="font-mono text-xs font-medium">{s}</span>
            ))}
          </p>
        </div>
      </div>
    </div>
  )
}
