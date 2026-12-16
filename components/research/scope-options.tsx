import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'

interface Option {
  id: string
  title: string
  detail: string
  checked: boolean
  onChange: (value: boolean) => void
}

export function ScopeOptions({ options }: { options: Option[] }) {
  return (
    <fieldset>
      <legend className="sr-only">What to research</legend>
      <div className="divide-y divide-rule border-y border-strong">
        {options.map((o) => (
          <label key={o.id} className={cn('flex cursor-pointer items-start gap-4 py-4 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink')}>
            <input type="checkbox" checked={o.checked} onChange={(e) => o.onChange(e.target.checked)} className="peer sr-only" />
            <span aria-hidden className={cn('mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-sm border border-ink', o.checked && 'bg-ink')}>
              {o.checked && <Check className="size-3.5 text-paper" strokeWidth={3} />}
            </span>
            <span>
              <span className="block text-[15px] font-medium">{o.title}</span>
              <span className="mt-0.5 block text-sm leading-relaxed text-soft">{o.detail}</span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
