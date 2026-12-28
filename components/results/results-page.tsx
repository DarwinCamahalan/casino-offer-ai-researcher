'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useState } from 'react'
import { Download, FileJson, Plus } from 'lucide-react'
import { Button, buttonStyles } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { Ledger } from '@/components/ui/ledger'
import { ModeBadge } from '@/components/ui/mode-badge'
import { PageHeader } from '@/components/ui/page-header'
import { StateTag } from '@/components/ui/state-tag'
import { Tabs, type TabItem } from '@/components/ui/tabs'
import { useResearch } from '@/lib/hooks/use-research'
import { download, exportName, runToCsv, runToJson } from '@/lib/utils/export'
import { formatDateTime, formatDuration } from '@/lib/utils/format'
import { CasinoPanel } from './casino-panel'
import { ComparisonPanel } from './comparison-panel'
import { NotesPanel } from './notes-panel'
import { OffersPanel } from './offers-panel'

type TabId = 'comparisons' | 'offers' | 'casinos' | 'notes'

export function ResultsPage() {
  const params = useSearchParams()
  const { ready, runs, latest } = useResearch()
  const [tab, setTab] = useState<TabId>('comparisons')

  if (!ready) return <div aria-busy="true" aria-label="Loading results" className="space-y-4 pt-10"><div className="skeleton h-24 max-w-xl rounded-xl" /><div className="skeleton h-28 rounded-xl" /></div>

  const wanted = params.get('run')
  const run = (wanted && runs.find((r) => r.id === wanted)) || latest

  if (!run) {
    return (
      <div className="py-16">
        <EmptyState title="No results yet" body="Results appear here after a research run.">
          <Link href="/research" className={buttonStyles({ variant: 'primary', size: 'lg' })}>Start research</Link>
        </EmptyState>
      </div>
    )
  }

  const betterCount = run.comparisons.filter((c) => c.isBetter).length
  const tabs: TabItem<TabId>[] = [
    { id: 'comparisons', label: 'Comparisons', count: run.comparisons.length },
    { id: 'offers', label: 'New offers', count: run.offers.length },
    { id: 'casinos', label: 'Missing casinos', count: run.casinos.length },
    { id: 'notes', label: 'Notes' },
  ]
  const isLatest = run.id === latest?.id

  return (
    <div>
      <PageHeader
        eyebrow={isLatest ? 'Results · latest run' : `Results · run ${run.number} of ${runs.length}`}
        title={<>Run {run.number}, {formatDateTime(run.timestamp)}</>}
        lead={
          <span className="flex flex-wrap items-center gap-x-4 gap-y-1">
            {run.states.map((s) => <StateTag key={s} state={s} />)}
            <ModeBadge mode={run.mode} cached={run.cached} />
            <span className="text-sm text-mute">{formatDuration(run.durationMs)} · {run.apiCalls} API calls</span>
            {!isLatest && <Link href="/results" className="text-sm font-medium text-ink underline underline-offset-4">Go to latest</Link>}
          </span>
        }
        actions={
          <>
            <Button variant="outline" onClick={() => download(exportName(run, 'csv'), runToCsv(run), 'text/csv')}><Download /> CSV</Button>
            <Button variant="outline" onClick={() => download(exportName(run, 'json'), runToJson(run), 'application/json')}><FileJson /> JSON</Button>
            <Link href="/research" className={buttonStyles({ variant: 'mark' })}><Plus /> New research</Link>
          </>
        }
      />

      <Ledger
        items={[
          { label: 'Missing casinos', value: run.casinos.length },
          { label: 'New offers', value: run.offers.length },
          { label: 'Comparisons', value: run.comparisons.length },
          { label: 'Better than yours', value: betterCount },
        ]}
      />

      <div className="mt-6 md:mt-8">
        <Tabs tabs={tabs} value={tab} onChange={setTab} label="Result sections" idPrefix="results" />
        <div role="tabpanel" id={`results-panel-${tab}`} aria-labelledby={`results-tab-${tab}`} tabIndex={0}>
          <h2 className="sr-only">{tabs.find((t) => t.id === tab)?.label}</h2>
          {tab === 'comparisons' && <ComparisonPanel key={run.id} items={run.comparisons} />}
          {tab === 'offers' && <OffersPanel key={run.id} offers={run.offers} />}
          {tab === 'casinos' && <CasinoPanel run={run} />}
          {tab === 'notes' && <NotesPanel run={run} />}
        </div>
      </div>
    </div>
  )
}
