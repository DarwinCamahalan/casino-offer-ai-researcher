import { Database, PlayCircle, Radio } from 'lucide-react'
import { Chip } from './chip'
import type { ResearchMode } from '@/types'

/** Says plainly where a run's data came from: a recorded sample replay, or live research. */
export function ModeBadge({ mode, cached = false, model }: { mode: ResearchMode; cached?: boolean; model?: string | null }) {
  return (
    <span className="inline-flex flex-wrap items-center gap-1.5">
      {mode === 'demo' ? (
        <Chip tone="warn" className="gap-1.5"><PlayCircle aria-hidden className="size-3" /> Demo · recorded sample</Chip>
      ) : (
        <Chip tone="better" className="gap-1.5"><Radio aria-hidden className="size-3" /> Live{model ? ` · ${model}` : ' · OpenAI'}</Chip>
      )}
      {cached && <Chip tone="fresh" className="gap-1.5"><Database aria-hidden className="size-3" /> Cached</Chip>}
    </span>
  )
}
