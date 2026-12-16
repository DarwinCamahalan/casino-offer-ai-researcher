import { ExternalLink } from 'lucide-react'
import { RUN_STEPS } from '@/lib/constants'
import { REGULATORY_SOURCES } from '@/types'

export function HowItWorks() {
  return (
    <div>
      <ol className="grid gap-x-8 gap-y-6 md:grid-cols-4">
        {RUN_STEPS.map((step, i) => (
          <li key={step.id} className="border-t border-strong pt-3">
            <span className="data-mono text-xs text-mute">0{i + 1}</span>
            <h3 className="mt-1 font-display text-xl leading-tight">{step.title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-soft">{step.detail}</p>
          </li>
        ))}
      </ol>
      <div className="mt-8">
        <p className="eyebrow">Regulators checked</p>
        <ul className="mt-3 grid gap-x-8 gap-y-2 text-sm md:grid-cols-2">
          {REGULATORY_SOURCES.map((s) => (
            <li key={s.state}>
              <a href={s.website} target="_blank" rel="noopener noreferrer" className="group inline-flex items-baseline gap-2 rounded text-soft hover:text-ink">
                <span className="data-mono text-xs text-ink">{s.state}</span>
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
