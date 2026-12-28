import { Play } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ModeBadge } from '@/components/ui/mode-badge'
import { StateTag } from '@/components/ui/state-tag'
import type { ResearchStatus } from '@/lib/hooks/use-research-status'
import { plural } from '@/lib/utils/format'
import type { ResearchMode, USState } from '@/types'

interface RunSheetProps {
  states: USState[]
  discoverCasinos: boolean
  researchOffers: boolean
  skipped: number
  mode: ResearchMode
  status: ResearchStatus | null
  problem: string | null
  onStart: () => void
}

/** The summary beside the form: what will run, how, and the start button. */
export function RunSheet({ states, discoverCasinos, researchOffers, skipped, mode, status, problem, onStart }: RunSheetProps) {
  return (
    <aside aria-label="Run summary" className="anim-rise self-start overflow-hidden rounded-xl border bg-surface shadow-lift lg:sticky lg:top-6" style={{ ['--d' as string]: '120ms' }}>
      <div className="flex items-center justify-between bg-mark px-5 py-3 text-on-mark">
        <p className="font-mono text-[11px] font-medium uppercase tracking-eyebrow">Run summary</p>
      </div>
      <div className="p-5">
        <dl className="space-y-4 text-sm">
          <div>
            <dt className="text-mute">Mode</dt>
            <dd className="mt-1.5"><ModeBadge mode={mode} model={status?.model} /></dd>
          </div>
          <div>
            <dt className="text-mute">States</dt>
            <dd className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1">
              {states.length ? states.map((s) => <StateTag key={s} state={s} />) : <span className="text-danger">None chosen</span>}
            </dd>
          </div>
          <div>
            <dt className="text-mute">Looking for</dt>
            <dd className="mt-1">{[discoverCasinos && 'Missing casinos', researchOffers && 'offers and comparisons'].filter(Boolean).join(', ') || <span className="text-danger">Nothing chosen</span>}</dd>
          </div>
          <div>
            <dt className="text-mute">Pipeline</dt>
            <dd className="data-mono mt-1 text-[12px]">
              {status ? `${status.concurrency} parallel · batches of ${status.batchSize} · ${status.maxRetries} retries` : 'Loading limits…'}
            </dd>
          </div>
          <div>
            <dt className="text-mute">Skipping</dt>
            <dd className="mt-1">{skipped ? plural(skipped, 'known casino') : 'Nothing'}</dd>
          </div>
        </dl>
        <Button variant="primary" size="lg" className="mt-6 w-full" disabled={problem !== null} onClick={onStart}>
          <Play /> Start research
        </Button>
        <p role="status" className="mt-3 min-h-[1.25rem] text-xs text-danger">{problem}</p>
        <p className="mt-2 border-t border-rule pt-4 text-xs leading-relaxed text-mute">
          {mode === 'demo'
            ? 'Demo mode replays a recorded sample run with simulated timing. No call is made to OpenAI and the offers are not live.'
            : 'Live mode calls OpenAI for every state and casino. Offers come from the model and must be checked at the source.'}
        </p>
      </div>
    </aside>
  )
}
