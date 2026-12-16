'use client'

import Link from 'next/link'
import { buttonStyles } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { Ledger } from '@/components/ui/ledger'
import { Section } from '@/components/ui/section'
import { BarList } from '@/components/charts/bar-list'
import { useResearch } from '@/lib/hooks/use-research'
import { formatPercent } from '@/lib/utils/format'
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

  return (
    <div>
      <Headline run={latest} />
      <Ledger
        items={[
          { label: 'Runs', value: metrics.runCount },
          { label: 'States covered', value: metrics.statesCovered },
          { label: 'Casinos found', value: metrics.casinoCount, hint: 'counted once' },
          { label: 'Offers tracked', value: metrics.offerCount },
          { label: 'Better than yours', value: formatPercent(metrics.betterRate), hint: 'of all comparisons' },
        ]}
      />

      <div className="mt-14 grid gap-14 lg:grid-cols-[1.35fr_1fr] lg:gap-16">
        <Section title="Biggest gains in the latest run" note="Where the offer found beats yours by the most dollars.">
          <BestGains run={latest} />
        </Section>
        <Section title="Coverage by state" note="Casinos found across every run, counted once.">
          <StateCoverage rows={metrics.byState} />
        </Section>
      </div>

      <div className="mt-14 grid gap-14 lg:grid-cols-[1fr_1.35fr] lg:gap-16">
        <Section title="Offer mix" note="What kinds of promotion casinos are running.">
          <BarList items={metrics.byFamily.map((f) => ({ key: f.family, label: f.label, value: f.count }))} />
        </Section>
        <Section title="Recent runs" aside={<Link href="/history" className="text-sm font-medium underline underline-offset-4 hover:text-soft">All {runs.length}</Link>}>
          <RecentRuns runs={[...runs].reverse().slice(0, 4)} />
        </Section>
      </div>

      <Section id="how" title="How a run works" className="mt-14">
        <HowItWorks />
      </Section>
    </div>
  )
}
