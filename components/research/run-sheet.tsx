import { Play } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { StateTag } from '@/components/ui/state-tag'
import { plural } from '@/lib/utils/format'
import type { USState } from '@/types'

interface RunSheetProps {
  states: USState[]
  discoverCasinos: boolean
  researchOffers: boolean
  skipped: number
  problem: string | null
  onStart: () => void
}

/** The summary beside the form: what will run, and the start button. */
export function RunSheet({ states, discoverCasinos, researchOffers, skipped, problem, onStart }: RunSheetProps) {
  return (
    <aside aria-label="Run summary" className="self-start rounded-md border border-ink bg-surface p-5 lg:sticky lg:top-24">
      <p className="eyebrow">Run sheet</p>
      <dl className="mt-4 space-y-4 text-sm">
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
          <dt className="text-mute">Skipping</dt>
          <dd className="mt-1">{skipped ? plural(skipped, 'known casino') : 'Nothing'}</dd>
        </div>
      </dl>
      <Button variant="primary" size="lg" className="mt-6 w-full" disabled={problem !== null} onClick={onStart}>
        <Play /> Start research
      </Button>
      <p role="status" className="mt-3 min-h-[1.25rem] text-xs text-danger">{problem}</p>
      <p className="mt-2 border-t border-rule pt-4 text-xs leading-relaxed text-mute">
        Demo build: the run is simulated from the project&rsquo;s sample dataset. No call is made to OpenAI and the offers are not live.
      </p>
    </aside>
  )
}
