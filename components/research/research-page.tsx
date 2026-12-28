'use client'

import { AlertTriangle, Info } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { PageHeader } from '@/components/ui/page-header'
import { Section } from '@/components/ui/section'
import { useResearch } from '@/lib/hooks/use-research'
import { useResearchForm } from '@/lib/hooks/use-research-form'
import { useResearchStatus } from '@/lib/hooks/use-research-status'
import { useResearchedCount } from '@/lib/hooks/use-researched-count'
import { useRunResearch } from '@/lib/hooks/use-run-research'
import { US_STATES } from '@/types'
import { MemoryPanel } from './memory-panel'
import { ModePicker } from './mode-picker'
import { RunSheet } from './run-sheet'
import { RunView } from './run-view'
import { ScopeOptions } from './scope-options'
import { StatePicker } from './state-picker'

export function ResearchPage() {
  const { status } = useResearchStatus()
  const form = useResearchForm(status?.liveAvailable ?? false)
  const { runs, metrics } = useResearch()
  const researched = useResearchedCount()
  const run = useRunResearch()

  if ((run.status === 'running' || run.status === 'finishing') && run.request && run.progress) {
    return <RunView request={run.request} progress={run.progress} finishing={run.status === 'finishing'} onCancel={run.cancel} />
  }

  return (
    <div>
      <PageHeader
        eyebrow="Research"
        title="Set up a run"
        lead="Choose where to look and what to look for. The agent checks the regulators and casino pages, then compares what it finds with what you already hold."
      />

      {run.status === 'failed' && (
        <div role="alert" className="anim-pop mb-6 flex items-start gap-3 rounded-xl border border-danger bg-danger-bg p-4 text-sm text-danger">
          <AlertTriangle aria-hidden className="mt-0.5 size-4 shrink-0" />
          <div className="flex-1">
            <p className="font-medium">The run did not finish.</p>
            <p className="mt-0.5">{run.error}</p>
          </div>
          <Button size="sm" variant="outline" onClick={run.dismiss}>Dismiss</Button>
        </div>
      )}
      {run.status === 'cancelled' && (
        <div role="status" className="anim-pop mb-6 flex items-start gap-3 rounded-xl border bg-surface p-4 text-sm">
          <Info aria-hidden className="mt-0.5 size-4 shrink-0" />
          <p className="flex-1"><span className="font-medium">Run cancelled.</span> The server stopped its work and nothing was saved.</p>
          <Button size="sm" variant="outline" onClick={run.dismiss}>Dismiss</Button>
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (!form.problem) run.start(form.request)
        }}
        className="grid gap-5 lg:grid-cols-[1fr_21rem]"
      >
        <div className="space-y-5">
          <Section title="1. Where to look" note="One run can cover several states.">
            <StatePicker
              selected={form.states}
              onToggle={form.toggleState}
              onSelectAll={() => form.setStates(US_STATES)}
              onClear={() => form.setStates([])}
              totals={metrics.byState}
            />
          </Section>
          <Section title="2. What to look for" delay={80}>
            <ScopeOptions
              options={[
                { id: 'casinos', title: 'Casinos missing from your database', detail: 'Check each regulator for licensed casinos you do not track yet.', checked: form.discoverCasinos, onChange: form.setDiscoverCasinos },
                { id: 'offers', title: 'Offers and how they compare', detail: 'Collect current promotions and flag the ones that beat what you hold.', checked: form.researchOffers, onChange: form.setResearchOffers },
              ]}
            />
          </Section>
          <Section title="3. How to run" note="Both modes stream every step, batch and retry as it happens." delay={120}>
            <ModePicker mode={form.mode} onModeChange={form.setMode} useCache={form.useCache} onUseCacheChange={form.setUseCache} status={status} />
          </Section>
          <Section title="4. What it remembers" delay={160}>
            <MemoryPanel researched={researched} runs={runs.length} />
          </Section>
        </div>
        <RunSheet
          states={form.states}
          discoverCasinos={form.discoverCasinos}
          researchOffers={form.researchOffers}
          skipped={researched}
          mode={form.mode}
          status={status}
          problem={form.problem}
          onStart={() => !form.problem && run.start(form.request)}
        />
      </form>
    </div>
  )
}
