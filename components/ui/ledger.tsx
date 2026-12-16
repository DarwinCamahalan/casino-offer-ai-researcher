'use client'

import { Sparkline } from '@/components/charts/sparkline'
import { useCountUp } from '@/lib/hooks/use-count-up'
import { cn } from '@/lib/utils'

export interface LedgerItem {
  label: string
  value: number
  /** How to print the counting value, e.g. (n) => `${n}%`. Defaults to a whole number. */
  format?: (n: number) => string
  hint?: string
  spark?: number[]
}

function Figure({ value, format }: { value: number; format?: (n: number) => string }) {
  const n = useCountUp(value)
  // Show the true value to assistive tech from the start, the counting one to the eye.
  return (
    <>
      <span aria-hidden>{(format ?? ((x) => String(Math.round(x))))(n)}</span>
      <span className="sr-only">{(format ?? String)(value)}</span>
    </>
  )
}

/** A row of headline figures, each in its own card, counting up when the page opens. */
export function Ledger({ items, className }: { items: LedgerItem[]; className?: string }) {
  return (
    <dl className={cn('grid grid-cols-2 gap-3 md:gap-4 lg:grid-flow-col lg:auto-cols-fr', className)}>
      {items.map((item, i) => (
        <div
          key={item.label}
          className={cn('anim-rise card relative overflow-hidden p-4 transition-[transform,box-shadow] duration-300 ease-out hover:-translate-y-0.5 hover:shadow-lift md:p-5', items.length % 2 === 1 && i === items.length - 1 && 'col-span-2 lg:col-span-1')}
          style={{ ['--d' as string]: `${i * 70}ms` }}
        >
          <dt className="eyebrow">{item.label}</dt>
          <dd className="mt-3">
            <span className="flex items-end justify-between gap-3">
              <span className="font-display text-[2.2rem] leading-none tabular-nums md:text-[2.6rem]">
                <Figure value={item.value} format={item.format} />
              </span>
              {item.spark && <Sparkline values={item.spark} />}
            </span>
            {item.hint && <span className="mt-2 block text-xs text-mute">{item.hint}</span>}
          </dd>
        </div>
      ))}
    </dl>
  )
}
