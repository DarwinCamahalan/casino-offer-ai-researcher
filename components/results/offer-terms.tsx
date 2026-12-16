import { Chip } from '@/components/ui/chip'
import { FAMILY_LABEL } from '@/lib/constants'
import type { OfferTerms } from '@/types'

const rows = (t: OfferTerms): [string, string][] =>
  [
    ['Bonus', t.bonus],
    ['Match', t.match],
    ['Wagering', t.wagering],
  ].filter((r): r is [string, string] => !!r[1])

/** The terms of one offer as a small definition list. Missing terms are left out rather than shown as "N/A". */
export function OfferTermsList({ terms, emphasis = false }: { terms: OfferTerms; emphasis?: boolean }) {
  const items = rows(terms)
  return (
    <div>
      <p className="text-[15px] font-medium leading-snug">{terms.type}</p>
      <p className="mt-0.5 font-mono text-[10.5px] uppercase tracking-eyebrow text-mute">{FAMILY_LABEL[terms.family]}</p>
      {items.length > 0 && (
        <dl className="mt-3 grid grid-cols-3 gap-3">
          {items.map(([label, value]) => (
            <div key={label}>
              <dt className="eyebrow !text-[10px]">{label}</dt>
              <dd className={emphasis && label === 'Bonus' ? 'mt-1 font-display text-[1.7rem] leading-none' : 'mt-1 data-mono text-sm'}>{value}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  )
}

export const NewTag = () => <Chip tone="fresh">New</Chip>

/** "Free Spins, $25" for lists where space is tight. */
export const termsSummary = (t: OfferTerms) => [t.type, t.bonus].filter(Boolean).join(', ')
