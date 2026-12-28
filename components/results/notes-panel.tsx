import { ExternalLink } from 'lucide-react'
import { formatDateTime, formatDuration } from '@/lib/utils/format'
import { REGULATORY_SOURCES, type RunRecord } from '@/types'

const DEFAULT_NOTES = [
  'Promotional offers change often and should be checked at the source before use.',
  'AI research may not find every casino or offer.',
  'Accuracy depends on what is publicly available.',
]

export function NotesPanel({ run }: { run: RunRecord }) {
  const notes = run.limitations.length ? run.limitations : DEFAULT_NOTES
  const regulators = REGULATORY_SOURCES.filter((s) => run.states.includes(s.state))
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
            ['Mode', run.mode === 'live' ? 'Live research (OpenAI)' : 'Demo (recorded sample)'],
            ['Started', formatDateTime(run.timestamp)],
            ['Duration', formatDuration(run.durationMs)],
            ['API calls', String(run.apiCalls)],
            ['Served from cache', run.cached ? 'Yes' : 'No'],
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between py-2.5"><dt className="text-mute">{k}</dt><dd className="data-mono">{v}</dd></div>
          ))}
        </dl>
      </section>
      <section aria-labelledby="sources-title" className="anim-rise card p-5 md:col-span-2 md:p-6" style={{ ['--d' as string]: '160ms' }}>
        <h3 id="sources-title" className="font-display text-xl">Sources to check</h3>
        <p className="mt-1 text-sm text-mute">The state regulators the agent is told to rely on. Casino and offer links sit beside each result.</p>
        <ul className="mt-4 grid gap-2 sm:grid-cols-2">
          {regulators.map((s) => (
            <li key={s.state}>
              <a href={s.website} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-sm transition-colors hover:border-ink">
                <span><span className="data-mono mr-2 text-mute">{s.state}</span>{s.commission_name}</span>
                <ExternalLink aria-hidden className="size-4 shrink-0 text-mute" />
              </a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
