import type { RunRecord } from '@/types'
import { displayHost } from './format'

const cell = (value: unknown) => `"${String(value ?? '').replace(/"/g, '""')}"`

const terms = (t: { type: string; bonus: string | null; match: string | null; wagering: string | null } | null) =>
  t ? [t.type, t.bonus && `${t.bonus} bonus`, t.match && `${t.match} match`, t.wagering && `${t.wagering} wagering`].filter(Boolean).join(' | ') : 'None'

/** One flat table: a row for each missing casino, new offer and comparison. */
export function runToCsv(run: RunRecord): string {
  const header = ['Type', 'State', 'Casino', 'Detail', 'Compared with', 'Promo code', 'Confidence', 'Website']
  const rows: unknown[][] = [
    ...run.casinos.map((c) => ['Missing casino', c.state, c.name, c.license ?? '', '', '', '', displayHost(c.website)]),
    ...run.offers.map((o) => ['New offer', o.state, o.casino, terms(o), '', o.promoCode ?? '', '', displayHost(o.website)]),
    ...run.comparisons.map((c) => [
      c.isBetter ? 'Better offer' : 'Comparison',
      c.state,
      c.casino,
      terms(c.discovered),
      terms(c.current),
      c.promoCode ?? '',
      c.confidence === null ? '' : `${c.confidence}%`,
      displayHost(c.website),
    ]),
  ]
  return [header, ...rows].map((row) => row.map(cell).join(',')).join('\n')
}

export function runToJson(run: RunRecord): string {
  return JSON.stringify(run, null, 2)
}

export function download(filename: string, content: string, mime: string) {
  const url = URL.createObjectURL(new Blob([content], { type: mime }))
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

export const exportName = (run: RunRecord, ext: string) => `research-run-${run.number}-${run.timestamp.slice(0, 10)}.${ext}`
