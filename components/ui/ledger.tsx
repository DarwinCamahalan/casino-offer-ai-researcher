import { cn } from '@/lib/utils'

export interface LedgerItem {
  label: string
  value: React.ReactNode
  hint?: string
}

/** A row of headline figures separated by hairlines. Reads as a ledger, not a set of tiles. */
export function Ledger({ items, className }: { items: LedgerItem[]; className?: string }) {
  return (
    <dl className={cn('grid grid-cols-2 border-y border-ink md:grid-flow-col md:auto-cols-fr', className)}>
      {items.map((item, i) => (
        <div key={item.label} className={cn('border-rule px-1 py-4 md:px-5 md:py-5', i % 2 === 1 && 'border-l pl-4 md:pl-5', i >= 2 && 'border-t md:border-t-0', i > 0 && 'md:border-l', i === 0 && 'md:pl-0', items.length % 2 === 1 && i === items.length - 1 && 'col-span-2 md:col-span-1')}>
          <dt className="eyebrow">{item.label}</dt>
          <dd className="mt-2 font-display text-[2.4rem] leading-none tabular-nums md:text-[2.9rem]">
            {item.value}
            {item.hint && <span className="mt-1.5 block font-sans text-xs tracking-normal text-mute">{item.hint}</span>}
          </dd>
        </div>
      ))}
    </dl>
  )
}
