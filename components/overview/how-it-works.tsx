import { ExternalLink } from 'lucide-react'
import { RUN_STEPS } from '@/lib/constants'
import { REGULATORY_SOURCES } from '@/types'

export function HowItWorks() {
  return (
    <div>
      <ol className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {RUN_STEPS.map((step, i) => (
          <li key={step.id} className="group rounded-xl border border-rule p-4 transition-[border-color,transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:border-ink hover:shadow-card">
            <span className="data-mono flex size-7 items-center justify-center rounded-full bg-sunken text-xs font-medium transition-colors duration-300 group-hover:bg-mark group-hover:text-on-mark">{i + 1}</span>
            <h3 className="mt-3 text-[15px] font-bold leading-tight">{step.title}</h3>
            <p className="mt-1.5 text-[13px] leading-relaxed text-soft">{step.detail}</p>
          </li>
        ))}
      </ol>
      <div className="mt-6 border-t border-rule pt-5">
        <p className="eyebrow">Regulators checked</p>
        <ul className="mt-3 grid gap-x-8 gap-y-2 text-sm md:grid-cols-2">
          {REGULATORY_SOURCES.map((s) => (
            <li key={s.state}>
              <a href={s.website} target="_blank" rel="noopener noreferrer" className="group inline-flex items-baseline gap-2 rounded-lg text-soft transition-colors hover:text-ink">
                <span className="data-mono text-xs font-medium text-ink">{s.state}</span>
                <span className="underline decoration-strong underline-offset-4 group-hover:decoration-ink">{s.commission_name}</span>
                <ExternalLink aria-hidden className="size-3 self-center" />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
