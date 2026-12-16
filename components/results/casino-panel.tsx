import { ExternalLink } from 'lucide-react'
import { Chip } from '@/components/ui/chip'
import { StateTag } from '@/components/ui/state-tag'
import { EmptyState } from '@/components/ui/empty-state'
import { casinosByState } from '@/lib/utils/metrics'
import { displayHost, formatShortDate, plural } from '@/lib/utils/format'
import { STATE_NAMES, type RunRecord } from '@/types'

/** Casinos the run found that are not in your database, grouped by state. */
export function CasinoPanel({ run }: { run: RunRecord }) {
  const groups = casinosByState(run)
  if (!groups.length) return <div className="pt-5"><EmptyState title="Nothing missing" body="Every casino this run found is already in your database." /></div>
  return (
    <div className="space-y-4 pt-5">
      {groups.map(({ state, items }) => (
        <section key={state} aria-labelledby={`casinos-${state}`} className="anim-rise card p-5 md:p-6">
          <h3 id={`casinos-${state}`} className="flex items-baseline gap-3 border-b border-rule pb-3">
            <span className="font-display text-xl">{STATE_NAMES[state]}</span>
            <StateTag state={state} />
            <span className="ml-auto text-sm text-mute">{plural(items.length, 'casino')}</span>
          </h3>
          <ul className="grid md:grid-cols-2 md:gap-x-10">
            {items.map((c) => (
              <li key={c.id} className="flex items-start justify-between gap-4 border-b border-rule py-4">
                <div className="min-w-0">
                  <p className="font-medium">{c.name}</p>
                  <p className="mt-1 text-xs text-mute">
                    {c.license ? <>Licence <span className="data-mono text-soft">{c.license}</span></> : 'Licence not listed'}
                    {c.verified && <> · verified {formatShortDate(c.verified)}</>}
                  </p>
                  {c.website && (
                    <a href={c.website} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex max-w-full items-center gap-1.5 rounded text-xs text-soft underline decoration-strong underline-offset-4 hover:text-ink">
                      <span className="truncate">{displayHost(c.website)}</span>
                      <ExternalLink aria-hidden className="size-3 shrink-0" />
                      <span className="sr-only">(opens in a new tab)</span>
                    </a>
                  )}
                </div>
                {c.operational ? <Chip tone="better">Operational</Chip> : <Chip tone="warn">Not operational</Chip>}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
