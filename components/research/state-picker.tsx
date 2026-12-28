import { Check } from 'lucide-react'
import { STATE_VAR } from '@/lib/constants'
import { cn } from '@/lib/utils'
import { REGULATORY_SOURCES, STATE_NAMES, US_STATES, type StateTotals, type USState } from '@/types'

interface StatePickerProps {
  selected: USState[]
  onToggle: (state: USState) => void
  onSelectAll: () => void
  onClear: () => void
  totals: StateTotals[]
}

/** The four states as real checkboxes, drawn as large cards. */
export function StatePicker({ selected, onToggle, onSelectAll, onClear, totals }: StatePickerProps) {
  const allSelected = selected.length === US_STATES.length
  return (
    <fieldset>
      <legend className="sr-only">States to research</legend>
      <div className="mb-3 flex justify-end gap-4 text-sm">
        <button type="button" onClick={onSelectAll} disabled={allSelected} className="rounded font-medium underline underline-offset-4 hover:text-soft disabled:no-underline disabled:opacity-45">Select all</button>
        <button type="button" onClick={onClear} disabled={selected.length === 0} className="rounded font-medium underline underline-offset-4 hover:text-soft disabled:no-underline disabled:opacity-45">Clear</button>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
        {US_STATES.map((state) => {
          const on = selected.includes(state)
          const tracked = totals.find((t) => t.state === state)?.casinos ?? 0
          const regulator = REGULATORY_SOURCES.find((s) => s.state === state)?.commission_name
          return (
            <label
              key={state}
              className={cn(
                'relative flex cursor-pointer items-start gap-4 rounded-xl border bg-surface p-4 transition-[border-color,transform,box-shadow] duration-200 hover:-translate-y-0.5 active:scale-[0.99] has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink',
                on ? 'border-ink shadow-card' : 'border-strong hover:border-ink',
              )}
            >
              <input type="checkbox" checked={on} onChange={() => onToggle(state)} className="peer sr-only" />
              <span aria-hidden className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-md border border-ink transition-colors duration-200" style={on ? { background: `hsl(${STATE_VAR[state]})`, borderColor: `hsl(${STATE_VAR[state]})` } : undefined}>
                {on && <Check className="anim-pop size-3.5 text-paper" strokeWidth={3} />}
              </span>
              <span className="min-w-0">
                <span className="flex items-baseline gap-2.5">
                  <span className="font-display text-[1.35rem] leading-none">{STATE_NAMES[state]}</span>
                  <span className="data-mono text-xs text-mute">{state}</span>
                </span>
                <span className="mt-1.5 block text-xs leading-snug text-mute">{regulator}</span>
                <span className="mt-2 block text-xs text-soft">
                  <span className="data-mono text-ink">{tracked}</span> casinos found so far
                </span>
              </span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
