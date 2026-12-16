import { formatDateTime, formatDuration } from '@/lib/utils/format'
import type { RunRecord } from '@/types'

const DEFAULT_NOTES = [
  'Promotional offers change often and should be checked at the source before use.',
  'AI research may not find every casino or offer.',
  'Accuracy depends on what is publicly available.',
]

export function NotesPanel({ run }: { run: RunRecord }) {
  const notes = run.limitations.length ? run.limitations : DEFAULT_NOTES
  return (
    <div className="grid gap-4 pt-5 md:grid-cols-2">
      <section aria-labelledby="notes-title" className="anim-rise card p-5 md:p-6">
        <h3 id="notes-title" className="font-display text-xl">Limits of this run</h3>
        <ul className="mt-4 space-y-3 text-sm leading-relaxed text-soft">
          {notes.map((n) => (
            <li key={n} className="flex gap-3"><span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-ink" />{n}</li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="meta-title" className="anim-rise card p-5 md:p-6" style={{ ['--d' as string]: '80ms' }}>
        <h3 id="meta-title" className="font-display text-xl">Run details</h3>
        <dl className="mt-4 divide-y divide-rule text-sm">
          {[
            ['Run', `#${run.number}`],
            ['Started', formatDateTime(run.timestamp)],
            ['Duration', formatDuration(run.durationMs)],
            ['API calls', String(run.apiCalls)],
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between py-2.5"><dt className="text-mute">{k}</dt><dd className="data-mono">{v}</dd></div>
          ))}
        </dl>
      </section>
    </div>
  )
}
