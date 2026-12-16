'use client'

import { useEntered } from '@/lib/hooks/use-entered'
import { cn } from '@/lib/utils'

export interface BarItem {
  key: string
  label: React.ReactNode
  value: number
  /** CSS colour; defaults to ink. */
  color?: string
  note?: string
}

interface BarListProps {
  items: BarItem[]
  /** Share of the bar track the biggest value fills. Defaults to the largest value. */
  max?: number
  className?: string
  valueSuffix?: string
}

/**
 * Ranked horizontal bars that grow in one after another. The value is always printed
 * next to its bar, so the chart never depends on reading a length or a colour.
 */
export function BarList({ items, max, className, valueSuffix = '' }: BarListProps) {
  const entered = useEntered()
  const top = max ?? Math.max(1, ...items.map((i) => i.value))
  return (
    <ul className={cn('space-y-3.5', className)}>
      {items.map((item, i) => (
        <li key={item.key} className="grid grid-cols-[minmax(5.5rem,8.5rem)_1fr_auto] items-center gap-3 text-sm">
          <span className="truncate font-medium text-soft">{item.label}</span>
          <span className="h-2.5 overflow-hidden rounded-full bg-sunken" aria-hidden>
            <span
              className="block h-full rounded-full transition-[width] duration-[900ms] ease-out"
              style={{ width: entered ? `${(item.value / top) * 100}%` : '0%', background: item.color ?? 'hsl(var(--ink))', transitionDelay: `${150 + i * 90}ms` }}
            />
          </span>
          <span className="data-mono w-12 text-right font-medium">
            {item.value}
            {valueSuffix}
          </span>
          {item.note && <span className="sr-only">{item.note}</span>}
        </li>
      ))}
    </ul>
  )
}
