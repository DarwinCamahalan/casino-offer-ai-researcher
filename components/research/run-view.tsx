'use client'

import { Check, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { StateTag } from '@/components/ui/state-tag'
import { RUN_STEPS } from '@/lib/constants'
import { useRunProgress } from '@/lib/hooks/use-run-progress'
import { cn } from '@/lib/utils'
import type { ResearchRequest } from '@/types'

/** Shown while a run is in progress: the steps, which one is active, and a way to stop. */
export function RunView({ request, onCancel }: { request: ResearchRequest; onCancel: () => void }) {
  const steps = RUN_STEPS.filter((s) => (s.id === 'discover' ? request.include_casino_discovery : s.id === 'research' ? request.include_offer_research : true))
  const { step, elapsedSeconds } = useRunProgress(steps.length)

  return (
    <section aria-labelledby="run-title" className="mx-auto max-w-2xl py-4 md:py-8">
      <p className="eyebrow">Run in progress</p>
      <h2 id="run-title" className="mt-3 font-display text-[2.2rem] leading-tight md:text-5xl">Researching {request.states.length === 1 ? '1 state' : `${request.states.length} states`}</h2>
      <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1">
        {request.states.map((s) => <StateTag key={s} state={s} />)}
        <span className="data-mono ml-auto text-sm text-mute" aria-hidden>{elapsedSeconds.toFixed(1)}s</span>
      </p>

      <ol className="mt-8 border-t border-ink">
        {steps.map((s, i) => {
          const done = i < step
          const active = i === step
          return (
            <li key={s.id} aria-current={active ? 'step' : undefined} className="grid grid-cols-[2rem_1fr] gap-x-4 border-b border-rule py-5">
              <span className={cn('flex size-7 items-center justify-center rounded-full border text-xs', done ? 'border-ink bg-ink text-paper' : active ? 'border-ink bg-mark text-on-mark' : 'border-strong text-mute')}>
                {done ? <Check className="size-4" strokeWidth={3} /> : <span className={cn('data-mono', active && 'anim-tick')}>{i + 1}</span>}
              </span>
              <div>
                <p className={cn('text-[15px] font-medium', !done && !active && 'text-mute')}>{s.title}</p>
                <p className={cn('mt-0.5 text-sm', active ? 'text-soft' : 'text-mute')}>{done ? 'Done' : active ? s.detail : 'Waiting'}</p>
              </div>
            </li>
          )
        })}
      </ol>
      <p role="status" aria-live="polite" className="sr-only">Step {step + 1} of {steps.length}: {steps[step].title}</p>

      <Button variant="outline" className="mt-8" onClick={onCancel}>
        <X /> Cancel run
      </Button>
    </section>
  )
}
