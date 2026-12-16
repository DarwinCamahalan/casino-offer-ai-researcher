import Link from 'next/link'
import { ArrowRight, Plus } from 'lucide-react'
import { buttonStyles } from '@/components/ui/button'
import { StateTag } from '@/components/ui/state-tag'
import { formatDateTime, plural } from '@/lib/utils/format'
import { cn } from '@/lib/utils'
import type { RunRecord } from '@/types'

const Num = ({ children }: { children: React.ReactNode }) => (
  <span className="whitespace-nowrap rounded-sm bg-mark px-2 text-on-mark">{children}</span>
)

/** The first thing on the page: one sentence that says what the latest run found. */
export function Headline({ run }: { run: RunRecord }) {
  const better = run.comparisons.filter((c) => c.isBetter).length
  return (
    <header className="pb-10 pt-8 md:pb-14 md:pt-14">
      <p className="eyebrow">Overview</p>
      <h1 className="mt-4 max-w-4xl font-display text-[2.6rem] leading-[1.08] tracking-[-0.01em] md:text-[4.1rem]">
        The latest run found <Num>{plural(run.casinos.length, 'casino')}</Num> missing from your database and{' '}
        <Num>{plural(better, 'offer')}</Num> that beat what you hold.
      </h1>
      <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-soft">
        <span className="data-mono">Run {run.number}</span>
        <span>{formatDateTime(run.timestamp)}</span>
        <span className="flex items-center gap-3" aria-label={`States: ${run.states.join(', ')}`}>
          {run.states.map((s) => (
            <StateTag key={s} state={s} />
          ))}
        </span>
        <span>{plural(run.comparisons.length, 'comparison')}</span>
      </div>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/research" className={cn(buttonStyles({ variant: 'primary', size: 'lg' }))}>
          <Plus /> Start new research
        </Link>
        <Link href={`/results?run=${encodeURIComponent(run.id)}`} className={buttonStyles({ variant: 'outline', size: 'lg' })}>
          Open these results <ArrowRight />
        </Link>
      </div>
    </header>
  )
}
