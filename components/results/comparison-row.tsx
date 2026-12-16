import { ExternalLink } from 'lucide-react'
import { Chip } from '@/components/ui/chip'
import { CopyCode } from '@/components/ui/copy-button'
import { StateTag } from '@/components/ui/state-tag'
import { bonusGain } from '@/lib/utils/metrics'
import { displayHost, formatMoney } from '@/lib/utils/format'
import { OfferTermsList } from './offer-terms'
import type { ComparisonRecord } from '@/types'

/** One casino: what you hold on the left, what was found on the right, and how sure the agent is. */
export function ComparisonRow({ item, index = 0 }: { item: ComparisonRecord; index?: number }) {
  const gain = bonusGain(item)
  return (
    <article className="anim-rise card grid gap-x-8 gap-y-5 p-5 transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-lift md:grid-cols-[13rem_1fr_1fr_5.5rem] md:p-6" style={{ ['--d' as string]: `${Math.min(index, 8) * 45}ms` }} aria-label={`${item.casino}, ${item.state}`}>
      <div className="min-w-0">
        <h3 className="font-display text-[1.35rem] leading-tight">{item.casino}</h3>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <StateTag state={item.state} />
          {item.isBetter ? <Chip tone="better">Better{gain && gain > 0 ? ` +${formatMoney(gain)}` : ''}</Chip> : <Chip>Similar</Chip>}
        </div>
        {item.website && (
          <a href={item.website} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex max-w-full items-center gap-1.5 rounded text-xs text-soft underline decoration-strong underline-offset-4 hover:text-ink">
            <span className="truncate">{displayHost(item.website)}</span>
            <ExternalLink aria-hidden className="size-3 shrink-0" />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        )}
      </div>

      <div>
        <p className="eyebrow mb-3">Yours</p>
        {item.current ? <OfferTermsList terms={item.current} /> : <p className="text-sm text-mute">Nothing tracked for this casino.</p>}
      </div>

      <div className="md:border-l md:border-rule md:pl-8">
        <p className="eyebrow mb-3 !text-ink">Found</p>
        <OfferTermsList terms={item.discovered} emphasis />
        {item.promoCode && <CopyCode code={item.promoCode} className="mt-4" />}
      </div>

      <div className="md:text-right">
        <p className="eyebrow mb-3">Confidence</p>
        {item.confidence !== null ? (
          <>
            <p className="font-display text-3xl leading-none tabular-nums">{item.confidence}<span className="text-lg">%</span></p>
            <div aria-hidden className="mt-2 h-1.5 overflow-hidden rounded-full bg-sunken md:ml-auto md:w-14"><div className="h-full origin-left animate-[grow_900ms_cubic-bezier(0.22,1,0.36,1)_both] rounded-full bg-ink" style={{ width: `${item.confidence}%` }} /></div>
          </>
        ) : (
          <p className="text-sm text-mute">n/a</p>
        )}
      </div>

      {item.note && <p className="text-sm leading-relaxed text-soft md:col-span-4 md:col-start-2">{item.note}</p>}
    </article>
  )
}
