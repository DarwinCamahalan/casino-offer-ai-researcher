'use client'

import Link from 'next/link'
import { buttonStyles } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { Ledger } from '@/components/ui/ledger'
import { PageHeader } from '@/components/ui/page-header'
import { Section } from '@/components/ui/section'
import { BarList } from '@/components/charts/bar-list'
import { ChartFrame } from '@/components/charts/chart-frame'
import { HeatTable } from '@/components/charts/heat-table'
import { RunColumns } from '@/components/charts/run-columns'
import { StepChart } from '@/components/charts/step-chart'
import { FAMILIES, FAMILY_LABEL, STATE_VAR } from '@/lib/constants'
import { useResearch } from '@/lib/hooks/use-research'
import { formatPercent } from '@/lib/utils/format'
import { STATE_NAMES, US_STATES } from '@/types'

export function AnalyticsPage() {
  const { ready, runs, metrics } = useResearch()
  if (!ready) return <div aria-busy="true" aria-label="Loading analytics" className="space-y-4 pt-10"><div className="skeleton h-24 max-w-xl rounded-xl" /><div className="skeleton h-28 rounded-xl" /></div>
  if (!runs.length) {
    return (
      <div className="py-16">
        <EmptyState title="Nothing to chart yet" body="Analytics are built from saved runs. Run a research first.">
          <Link href="/research" className={buttonStyles({ variant: 'primary', size: 'lg' })}>Start research</Link>
        </EmptyState>
      </div>
    )
  }

  const last = metrics.trend[metrics.trend.length - 1]
  const stateBars = [...metrics.byState].sort((a, b) => b.casinos - a.casinos)

  return (
    <div>
      <PageHeader eyebrow="Analytics" title="What the runs add up to" lead="Totals across every saved run. Casinos and offers are counted once, however many runs found them." />
      <Ledger
        items={[
          { label: 'Runs', value: metrics.runCount, spark: metrics.trend.map((p) => p.found) },
          { label: 'Casinos found', value: metrics.casinoCount, spark: metrics.trend.map((p) => p.cumulative) },
          { label: 'Offers tracked', value: metrics.offerCount },
          { label: 'Better than yours', value: Math.round((metrics.betterRate ?? 0) * 100), format: (n) => `${Math.round(n)}%` },
        ]}
      />

      <div className="mt-4 space-y-4 md:mt-5 md:space-y-5">
        <Section title="Discovery over time" note="Each run adds the casinos nobody found before it.">
          <ChartFrame
            title="Casinos found, running total"
            description={`Climbs from ${metrics.trend[0].cumulative} to ${last.cumulative} casinos over ${metrics.runCount} runs.`}
            table={{ caption: 'Casinos found per run and running total', head: ['Run', 'New casinos', 'Running total'], rows: metrics.trend.map((p) => [p.label, p.found, p.cumulative]) }}
          >
            <StepChart points={metrics.trend} />
          </ChartFrame>
        </Section>

        <div className="grid grid-cols-1 gap-4 md:gap-5 lg:grid-cols-2">
          <Section title="By state">
            <ChartFrame
              title="Casinos found per state"
              description="Counted once each. Offers tracked are printed beneath."
              table={{ caption: 'Casinos, offers and better offers by state', head: ['State', 'Casinos', 'Offers', 'Better'], rows: metrics.byState.map((s) => [STATE_NAMES[s.state], s.casinos, s.offers, s.better]) }}
            >
              <BarList items={stateBars.map((s) => ({ key: s.state, label: STATE_NAMES[s.state], value: s.casinos, color: `hsl(${STATE_VAR[s.state]})`, note: `${s.offers} offers` }))} />
              <ul className="mt-5 grid grid-cols-2 gap-x-6 gap-y-1 border-t border-rule pt-4 text-xs text-mute sm:grid-cols-4">
                {metrics.byState.map((s) => <li key={s.state}><span className="data-mono text-ink">{s.state}</span> {s.offers} offers</li>)}
              </ul>
            </ChartFrame>
          </Section>
          <Section title="By offer type" delay={80}>
            <ChartFrame
              title="Offers per family"
              description="Offer names are grouped into six families."
              table={{ caption: 'Offers by family', head: ['Family', 'Offers'], rows: metrics.byFamily.map((f) => [f.label, f.count]) }}
            >
              <BarList items={metrics.byFamily.map((f) => ({ key: f.family, label: f.label, value: f.count }))} />
            </ChartFrame>
          </Section>
        </div>

        <Section title="Does research pay off?" note="How many of each run's comparisons found an offer better than yours.">
          <ChartFrame
            title="Comparisons per run"
            description={`${formatPercent(metrics.betterRate)} of all comparisons found a better offer.`}
            table={{ caption: 'Comparisons and better offers per run', head: ['Run', 'Comparisons', 'Better'], rows: metrics.trend.map((p) => [p.label, p.comparisons, p.better]) }}
          >
            <RunColumns points={metrics.trend} />
          </ChartFrame>
        </Section>

        <Section title="State by offer family" note="How many offers sit in each cell.">
          <HeatTable matrix={metrics.matrix} />
          <p className="sr-only">{US_STATES.length} states by {FAMILIES.length} families; labels: {FAMILIES.map((f) => FAMILY_LABEL[f]).join(', ')}.</p>
        </Section>
      </div>
    </div>
  )
}
