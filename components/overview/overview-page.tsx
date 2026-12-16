'use client'

import Link from 'next/link'
import { buttonStyles } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { Ledger } from '@/components/ui/ledger'
import { Section } from '@/components/ui/section'
import { BarList } from '@/components/charts/bar-list'
import { ChartFrame } from '@/components/charts/chart-frame'
import { StepChart } from '@/components/charts/step-chart'
import { useResearch } from '@/lib/hooks/use-research'
import { BestGains } from './best-gains'
import { Headline } from './headline'
import { HowItWorks } from './how-it-works'
import { RecentRuns } from './recent-runs'
import { StateCoverage } from './state-coverage'
import { OverviewSkeleton } from './skeleton'

export function OverviewPage() {
  const { ready, latest, runs, metrics } = useResearch()

  if (!ready) return <OverviewSkeleton />
  if (!latest) {
    return (
      <div className="py-16">
        <EmptyState title="Nothing researched yet" body="Run your first research to see what is missing from your database and where better offers exist.">
          <Link href="/research" className={buttonStyles({ variant: 'primary', size: 'lg' })}>Start research</Link>
        </EmptyState>
      </div>
    )
  }

  const trend = metrics.trend
  return (
    <div className="space-y-4 pt-6 md:space-y-5 md:pt-10">
      <Headline run={latest} />

      <Ledger
        items={[
          { label: 'Runs', value: metrics.runCount, spark: trend.map((p) => p.run) },
          { label: 'States covered', value: metrics.statesCovered },
          { label: 'Casinos found', value: metrics.casinoCount, hint: 'counted once', spark: trend.map((p) => p.cumulative) },
          { label: 'Offers tracked', value: metrics.offerCount },
          { label: 'Better than yours', value: Math.round((metrics.betterRate ?? 0) * 100), format: (n) => `${Math.round(n)}%`, hint: 'of all comparisons', spark: trend.map((p) => (p.comparisons ? (p.better / p.comparisons) * 100 : 0)) },
        ]}
      />

      <div className="grid grid-cols-1 gap-4 md:gap-5 lg:grid-cols-3">
        <Section title="Discovery over time" note="Each run adds the casinos nobody found before it." className="lg:col-span-2">
          <ChartFrame
            title="Casinos found, running total"
            description={`From ${trend[0].cumulative} to ${trend[trend.length - 1].cumulative} casinos over ${metrics.runCount} runs.`}
            table={{ caption: 'Casinos found per run and running total', head: ['Run', 'New casinos', 'Running total'], rows: trend.map((p) => [p.label, p.found, p.cumulative]) }}
          >
            <StepChart points={trend} />
          </ChartFrame>
        </Section>
        <Section title="Coverage by state" note="Casinos found across every run." delay={80}>
          <StateCoverage rows={metrics.byState} />
        </Section>
      </div>

      <div className="grid grid-cols-1 gap-4 md:gap-5 lg:grid-cols-3">
        <Section title="Biggest gains in the latest run" note="Where the offer found beats yours by the most dollars." className="lg:col-span-2">
          <BestGains run={latest} />
        </Section>
        <Section title="Offer mix" note="What kinds of promotion casinos run." delay={80}>
          <BarList items={metrics.byFamily.map((f) => ({ key: f.family, label: f.label, value: f.count }))} />
        </Section>
      </div>

      <div className="grid grid-cols-1 gap-4 md:gap-5 lg:grid-cols-3">
        <Section title="Recent runs" aside={<Link href="/history" className="text-sm font-semibold underline underline-offset-4 hover:text-soft">All {runs.length}</Link>}>
          <RecentRuns runs={[...runs].reverse().slice(0, 4)} />
        </Section>
        <Section id="how" title="How a run works" className="lg:col-span-2" delay={80}>
          <HowItWorks />
        </Section>
      </div>
    </div>
  )
}
