'use client'

import { useMemo, useState } from 'react'
import { EmptyState } from '@/components/ui/empty-state'
import { countByState, filterOffers, type StateFilter } from '@/lib/utils/filters'
import { OfferTable } from './offer-table'
import { StateFilterPills } from './state-filter'
import type { OfferRecord } from '@/types'

export function OffersPanel({ offers }: { offers: OfferRecord[] }) {
  const [state, setState] = useState<StateFilter>('all')
  const counts = useMemo(() => countByState(offers), [offers])
  const shown = useMemo(() => filterOffers(offers, { state, family: 'all', query: '' }), [offers, state])
  return (
    <div>
      <div className="py-5"><StateFilterPills value={state} onChange={setState} counts={counts} /></div>
      {shown.length ? <OfferTable offers={shown} caption="New offers found in this run" /> : <EmptyState title="No new offers" body="This run did not collect offers for the chosen state." />}
    </div>
  )
}
