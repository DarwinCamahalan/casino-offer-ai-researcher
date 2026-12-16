import { cn } from '@/lib/utils'

interface Option<T extends string> {
  value: T
  label: string
  count?: number
}

interface FilterPillsProps<T extends string> {
  label: string
  options: Option<T>[]
  value: T
  onChange: (value: T) => void
}

/** A single-choice filter. Each pill is a toggle button so screen readers hear the selected one. */
export function FilterPills<T extends string>({ label, options, value, onChange }: FilterPillsProps<T>) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-1.5">
      {options.map((option) => {
        const active = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={cn(
              'inline-flex h-9 items-center gap-2 rounded-full border px-3.5 text-[13px] font-semibold transition-[background-color,border-color,color,transform] duration-200 active:scale-95',
              active ? 'border-ink bg-ink text-paper' : 'border-rule bg-surface text-soft hover:border-ink hover:text-ink',
            )}
          >
            {option.label}
            {option.count !== undefined && <span className={cn('data-mono text-[11px]', active ? 'text-paper/70' : 'text-mute')}>{option.count}</span>}
          </button>
        )
      })}
    </div>
  )
}
