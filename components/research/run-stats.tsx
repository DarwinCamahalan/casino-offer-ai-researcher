import { cn } from '@/lib/utils'
import type { RunStats } from '@/lib/research/types'

interface Tile {
  label: string
  value: string
  hint?: string
  tone?: 'better' | 'warn'
}

/** The running tally, large enough to read on a shared screen. */
export function RunStatsGrid({ stats, className }: { stats: RunStats; className?: string }) {
  const tiles: Tile[] = [
    { label: 'States checked', value: `${stats.statesDone}/${stats.statesTotal}` },
    { label: 'Offers held', value: String(stats.existingOffers), hint: 'already in your database' },
    { label: 'Missing casinos', value: String(stats.casinosFound) },
    { label: 'Offers collected', value: String(stats.offersCollected) },
    { label: 'Better offers', value: String(stats.better), hint: stats.comparisons ? `of ${stats.comparisons} compared` : 'after comparing', tone: 'better' },
    { label: 'Calls · retries', value: `${stats.apiCalls} · ${stats.retries}`, tone: stats.retries ? 'warn' : undefined },
  ]
  return (
    <dl className={cn('grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6', className)}>
      {tiles.map((t) => (
        <div key={t.label} className="card p-4">
          <dt className="eyebrow">{t.label}</dt>
          <dd className={cn('font-display mt-2 text-[2rem] leading-none tabular-nums transition-colors', t.tone === 'better' && 'text-better', t.tone === 'warn' && 'text-warn')}>{t.value}</dd>
          {t.hint && <dd className="mt-1.5 text-xs text-mute">{t.hint}</dd>}
        </div>
      ))}
    </dl>
  )
}
