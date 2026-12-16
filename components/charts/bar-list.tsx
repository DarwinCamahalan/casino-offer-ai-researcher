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
 * Ranked horizontal bars. The value is always printed next to its bar, so the
 * chart never depends on reading a length or a colour.
 */
export function BarList({ items, max, className, valueSuffix = '' }: BarListProps) {
  const top = max ?? Math.max(1, ...items.map((i) => i.value))
  return (
    <ul className={cn('space-y-3', className)}>
      {items.map((item) => (
        <li key={item.key} className="grid grid-cols-[minmax(6rem,9rem)_1fr_auto] items-center gap-3 text-sm">
          <span className="truncate text-soft">{item.label}</span>
          <span className="h-2.5 bg-sunken" aria-hidden>
            <span className="block h-full" style={{ width: `${(item.value / top) * 100}%`, background: item.color ?? 'hsl(var(--ink))' }} />
          </span>
          <span className="data-mono w-14 text-right">
            {item.value}
            {valueSuffix}
          </span>
          {item.note && <span className="sr-only">{item.note}</span>}
        </li>
      ))}
    </ul>
  )
}
