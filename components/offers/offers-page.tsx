'use client'

import Link from 'next/link'
import { useDeferredValue, useMemo, useState } from 'react'
import { buttonStyles } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { SearchField, SelectField } from '@/components/ui/field'
import { PageHeader } from '@/components/ui/page-header'
import { OfferTable } from '@/components/results/offer-table'
import { StateFilterPills } from '@/components/results/state-filter'
import { FAMILIES, FAMILY_LABEL } from '@/lib/constants'
import { useResearch } from '@/lib/hooks/use-research'
import { countByState, filterOffers, sortOffers, type FamilyFilter, type OfferSort, type StateFilter } from '@/lib/utils/filters'
import { uniqueOffers } from '@/lib/utils/metrics'
import { plural } from '@/lib/utils/format'

export function OffersPage() {
  const { ready, runs } = useResearch()
  const [state, setState] = useState<StateFilter>('all')
  const [family, setFamily] = useState<FamilyFilter>('all')
  const [sort, setSort] = useState<OfferSort>('newest')
  const [query, setQuery] = useState('')
  const deferredQuery = useDeferredValue(query)

  const all = useMemo(() => uniqueOffers(runs), [runs])
  const counts = useMemo(() => countByState(all), [all])
  const shown = useMemo(() => sortOffers(filterOffers(all, { state, family, query: deferredQuery }), sort), [all, state, family, sort, deferredQuery])

  if (ready && all.length === 0) {
    return (
      <div className="py-16">
        <EmptyState title="No offers yet" body="Offers collected by research runs are listed here.">
          <Link href="/research" className={buttonStyles({ variant: 'primary', size: 'lg' })}>Start research</Link>
        </EmptyState>
      </div>
    )
  }

  return (
    <div>
      <PageHeader eyebrow="Offers" title="Every offer found" lead={ready ? `${plural(all.length, 'offer')} across ${plural(runs.length, 'run')}. The same casino and code appears once.` : undefined} />

      <div className="anim-rise card space-y-3 p-4 md:p-5" style={{ ['--d' as string]: '80ms' }}>
        <StateFilterPills value={state} onChange={setState} counts={counts} />
        <div className="grid gap-3 sm:grid-cols-[1fr_12rem_12rem]">
          <SearchField label="Search offers" value={query} onChange={setQuery} placeholder="Search casino, offer or promo code" />
          <SelectField label="Offer family" value={family} onChange={(v) => setFamily(v as FamilyFilter)} options={[{ value: 'all', label: 'All offer types' }, ...FAMILIES.map((f) => ({ value: f, label: FAMILY_LABEL[f] }))]} />
          <SelectField label="Sort by" value={sort} onChange={(v) => setSort(v as OfferSort)} options={[{ value: 'newest', label: 'Newest first' }, { value: 'bonus', label: 'Highest bonus' }, { value: 'casino', label: 'Casino A to Z' }]} />
        </div>
      </div>

      <p role="status" className="sr-only">{shown.length} offers shown</p>
      <div className="mt-4">
        {shown.length ? <OfferTable offers={shown} caption="Offers found across all runs" showVerified /> : <EmptyState title="No offers match" body="Try a different state or offer type, or clear the search." />}
      </div>
    </div>
  )
}
