'use client'

import { useEffect } from 'react'
import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ModeBadge } from '@/components/ui/mode-badge'
import { StateTag } from '@/components/ui/state-tag'
import { useElapsed } from '@/lib/hooks/use-elapsed'
import { percentDone } from '@/lib/research/progress'
import type { ProgressState } from '@/lib/research/types'
import type { ResearchRequest } from '@/types'
import { ConcurrencyPanel } from './concurrency-panel'
import { EventLog } from './event-log'
import { RunStatsGrid } from './run-stats'
import { RunSteps } from './run-steps'

interface RunViewProps {
  request: ResearchRequest
  progress: ProgressState
  finishing: boolean
  onCancel: () => void
}

/** The live view of a run: overall progress, the tally, each step and task, the worker slots and the event stream. */
export function RunView({ request, progress, finishing, onCancel }: RunViewProps) {
  const elapsed = useElapsed(progress.startedAt, !finishing)
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])
  const percent = finishing ? 100 : Math.max(3, percentDone(progress))
  const mode = progress.config?.mode ?? (request.mode === 'live' ? 'live' : 'demo')

  return (
    <section aria-labelledby="run-title" className="space-y-4 py-2 md:py-4">
      <div className="anim-rise card overflow-hidden">
        <div className="h-2 bg-sunken" aria-hidden>
          <div className="h-full rounded-r-full bg-mark transition-[width] duration-700 ease-out" style={{ width: `${percent}%` }} />
        </div>
        <div className="flex flex-col gap-5 p-5 md:flex-row md:items-end md:justify-between md:p-7">
          <div>
            <p className="eyebrow flex items-center gap-2">
              <span aria-hidden className={finishing ? 'size-2 rounded-full bg-better' : 'anim-tick size-2 rounded-full bg-mark ring-2 ring-ink'} />
              {finishing ? 'Run complete · opening results' : 'Run in progress'}
            </p>
            <h2 id="run-title" className="font-display mt-2 text-[2rem] leading-tight md:text-[2.5rem]">
              Researching {request.states.length === 1 ? '1 state' : `${request.states.length} states`}
            </h2>
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
              {request.states.map((s) => <StateTag key={s} state={s} full />)}
              <ModeBadge mode={mode} cached={progress.config?.cached} model={progress.config?.model} />
            </div>
          </div>
          <div className="flex items-end gap-4">
            <div className="text-right">
              <p className="eyebrow">Elapsed</p>
              <p className="data-mono mt-1 text-[2rem] leading-none" aria-hidden>{(elapsed / 1000).toFixed(1)}s</p>
              <p className="data-mono mt-1 text-xs text-mute">{Math.round(percent)}% done</p>
            </div>
            <Button variant="outline" onClick={onCancel} disabled={finishing}>
              <X /> Cancel run
            </Button>
          </div>
        </div>
      </div>

      <RunStatsGrid stats={progress.stats} />

      <div className="grid gap-4 lg:grid-cols-[1.35fr_1fr]">
        <RunSteps progress={progress} />
        <div className="space-y-4">
          <ConcurrencyPanel progress={progress} />
          <EventLog log={progress.log} startedAt={progress.startedAt} />
        </div>
      </div>
      <p role="status" aria-live="polite" className="sr-only">{finishing ? 'Run complete' : `${Math.round(percent)} percent done`}</p>
    </section>
  )
}
