import { cn } from '@/lib/utils'
import type { ProgressState } from '@/lib/research/types'

/** The worker slots: how many calls are in flight against the limit, the batch, and what is queued. */
export function ConcurrencyPanel({ progress }: { progress: ProgressState }) {
  const limit = progress.config?.concurrency ?? 3
  const inFlight = progress.tasks.filter((t) => t.status === 'running' || t.status === 'retrying')
  const research = progress.steps.research
  const researchTasks = progress.tasks.filter((t) => t.step === 'research')
  const latestBatch = researchTasks.reduce<{ batch: number; batches: number } | null>((acc, t) => (t.batch && t.batches && (!acc || t.batch >= acc.batch) ? { batch: t.batch, batches: t.batches } : acc), null)
  const queued = research.status === 'running' && research.total ? research.total - researchTasks.length : 0
  const slots = Array.from({ length: Math.max(limit, inFlight.length) }, (_, i) => inFlight[i] ?? null)

  return (
    <section aria-label="Concurrency" className="card p-4 md:p-5">
      <div className="flex items-baseline justify-between">
        <h3 className="eyebrow">Concurrency</h3>
        <p className="data-mono text-sm"><span className="font-semibold">{inFlight.length}</span><span className="text-mute">/{limit} in flight</span></p>
      </div>
      <ul className="mt-3 space-y-1.5">
        {slots.map((task, i) => (
          <li key={i} className={cn('flex h-9 items-center gap-2.5 rounded-lg border px-3 text-sm transition-colors duration-300', task ? (task.status === 'retrying' ? 'border-warn bg-warn-bg' : 'border-ink bg-sunken') : 'border-dashed border-strong text-mute')}>
            <span className="data-mono w-5 text-xs text-mute">#{i + 1}</span>
            {task ? (
              <>
                <span className={cn('anim-sweep relative h-1.5 w-8 overflow-hidden rounded-full', task.status === 'retrying' ? 'bg-warn/40' : 'bg-fresh/40')} aria-hidden />
                <span className="truncate font-medium">{task.label}</span>
                {task.status === 'retrying' && <span className="ml-auto text-xs font-medium text-warn">backoff</span>}
              </>
            ) : (
              <span>idle</span>
            )}
          </li>
        ))}
      </ul>
      <dl className="mt-3 grid grid-cols-3 gap-2 border-t border-rule pt-3 text-center text-xs">
        <div><dt className="text-mute">Batch</dt><dd className="data-mono mt-0.5 text-ink">{latestBatch ? `${latestBatch.batch}/${latestBatch.batches}` : '–'}</dd></div>
        <div><dt className="text-mute">Batch size</dt><dd className="data-mono mt-0.5 text-ink">{progress.config?.batchSize ?? '–'}</dd></div>
        <div><dt className="text-mute">Queued</dt><dd className="data-mono mt-0.5 text-ink">{queued}</dd></div>
      </dl>
    </section>
  )
}
