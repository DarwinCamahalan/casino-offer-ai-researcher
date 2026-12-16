import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { Chip } from '@/components/ui/chip'
import { StateTag } from '@/components/ui/state-tag'
import { termsSummary } from '@/components/results/offer-terms'
import { bonusGain, topGains } from '@/lib/utils/metrics'
import { formatMoney } from '@/lib/utils/format'
import type { RunRecord } from '@/types'

/** The five comparisons in the latest run where the discovered offer gains the most dollars over yours. */
export function BestGains({ run }: { run: RunRecord }) {
  const gains = topGains(run, 5)
  if (!gains.length) return <p className="text-sm text-mute">No offer in this run beat the one you hold.</p>
  return (
    <>
      <ol className="divide-y divide-rule">
        {gains.map((c) => {
          const gain = bonusGain(c)
          return (
            <li key={c.id} className="grid grid-cols-[1fr_auto] items-start gap-x-4 gap-y-1 py-4 first:pt-0">
              <div className="min-w-0">
                <p className="flex items-center gap-2.5 font-medium">
                  <span className="truncate">{c.casino}</span>
                  <StateTag state={c.state} />
                </p>
                <p className="mt-1 text-sm text-mute">
                  <span className="sr-only">Yours: </span>{c.current ? termsSummary(c.current) : 'Nothing tracked'}
                </p>
                <p className="mt-0.5 text-sm text-ink">
                  <span aria-hidden className="mr-1.5 text-mute">→</span>
                  <span className="sr-only">Found: </span>{termsSummary(c.discovered)}
                </p>
              </div>
              {gain !== null && gain > 0 ? <Chip tone="better">+{formatMoney(gain)}</Chip> : <Chip tone="better">Better terms</Chip>}
            </li>
          )
        })}
      </ol>
      <Link href={`/results?run=${encodeURIComponent(run.id)}`} className="mt-4 inline-flex items-center gap-1.5 rounded text-sm font-medium underline underline-offset-4 hover:text-soft">
        See all {run.comparisons.length} comparisons <ArrowRight className="size-4" />
      </Link>
    </>
  )
}
