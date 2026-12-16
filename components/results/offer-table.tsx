'use client'

import { useEffect, useState } from 'react'
import { ExternalLink } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { CopyCode } from '@/components/ui/copy-button'
import { StateTag } from '@/components/ui/state-tag'
import { FAMILY_LABEL } from '@/lib/constants'
import { displayHost, formatShortDate } from '@/lib/utils/format'
import type { OfferRecord } from '@/types'

const PAGE = 24
const dash = <span aria-label="not stated" className="text-mute">–</span>

const SiteLink = ({ url }: { url: string | null }) =>
  url ? (
    <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 rounded text-xs text-soft underline decoration-strong underline-offset-4 hover:text-ink">
      {displayHost(url)}
      <ExternalLink aria-hidden className="size-3" />
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  ) : null

/** Offers as a table on wide screens and as stacked entries on a phone. Shows 24 at a time. */
export function OfferTable({ offers, caption, showVerified = false }: { offers: OfferRecord[]; caption: string; showVerified?: boolean }) {
  const [limit, setLimit] = useState(PAGE)
  // A new filter starts the list from the top again.
  useEffect(() => setLimit(PAGE), [offers])
  const shown = offers.slice(0, limit)

  return (
    <div className="card overflow-hidden">
      <table className="hidden w-full border-collapse text-left text-sm md:table">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-strong bg-sunken">
            {['Casino', 'Offer', 'Bonus', 'Match', 'Wagering', 'Promo code'].map((h) => (
              <th key={h} scope="col" className="eyebrow px-4 py-3 font-medium first:pl-5">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {shown.map((o) => (
            <tr key={o.id} className="border-b border-rule align-top transition-colors duration-150 last:border-0 hover:bg-sunken">
              <th scope="row" className="px-4 py-4 pl-5 text-left font-medium">
                <span className="block">{o.casino}</span>
                <span className="mt-1 flex items-center gap-3"><StateTag state={o.state} /><SiteLink url={o.website} /></span>
              </th>
              <td className="px-4 py-4">
                {o.type}
                <span className="mt-0.5 block font-mono text-[10.5px] uppercase tracking-eyebrow text-mute">{FAMILY_LABEL[o.family]}{showVerified && o.verified ? ` · verified ${formatShortDate(o.verified)}` : ''}</span>
              </td>
              <td className="data-mono px-4 py-4 text-[15px]">{o.bonus ?? dash}</td>
              <td className="data-mono px-4 py-4">{o.match ?? dash}</td>
              <td className="data-mono px-4 py-4">{o.wagering ?? dash}</td>
              <td className="px-4 py-4">{o.promoCode ? <CopyCode code={o.promoCode} /> : dash}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <ul className="md:hidden" aria-label={caption}>
        {shown.map((o) => (
          <li key={o.id} className="border-b border-rule p-4 last:border-0">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-medium">{o.casino}</p>
                <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1"><StateTag state={o.state} /><SiteLink url={o.website} /></p>
              </div>
              <p className="shrink-0 font-display text-2xl leading-none">{o.bonus ?? ''}</p>
            </div>
            <p className="mt-3 text-sm">{o.type} <span className="text-mute">· {FAMILY_LABEL[o.family]}</span></p>
            <dl className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-xs text-soft">
              {o.match && <div className="flex gap-1.5"><dt>Match</dt><dd className="data-mono text-ink">{o.match}</dd></div>}
              {o.wagering && <div className="flex gap-1.5"><dt>Wagering</dt><dd className="data-mono text-ink">{o.wagering}</dd></div>}
            </dl>
            {o.promoCode && <CopyCode code={o.promoCode} className="mt-3" />}
          </li>
        ))}
      </ul>

      {offers.length > limit && (
        <div className="flex items-center justify-between gap-4 border-t border-rule p-4">
          <p className="text-sm text-mute">Showing <span className="data-mono text-ink">{shown.length}</span> of <span className="data-mono text-ink">{offers.length}</span></p>
          <Button variant="outline" onClick={() => setLimit((n) => n + PAGE)}>Show {Math.min(PAGE, offers.length - limit)} more</Button>
        </div>
      )}
    </div>
  )
}
