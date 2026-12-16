'use client'

import { useCallback, useMemo, useState } from 'react'
import { US_STATES } from '@/types'
import type { ResearchRequest, USState } from '@/types'

export function useResearchForm() {
  const [states, setStates] = useState<USState[]>(US_STATES)
  const [discoverCasinos, setDiscoverCasinos] = useState(true)
  const [researchOffers, setResearchOffers] = useState(true)

  const toggleState = useCallback(
    (state: USState) => setStates((prev) => (prev.includes(state) ? prev.filter((s) => s !== state) : US_STATES.filter((s) => s === state || prev.includes(s)))),
    [],
  )

  const problem = useMemo(() => {
    if (states.length === 0) return 'Choose at least one state.'
    if (!discoverCasinos && !researchOffers) return 'Choose at least one thing to research.'
    return null
  }, [states, discoverCasinos, researchOffers])

  const request: ResearchRequest = useMemo(
    () => ({ states, include_casino_discovery: discoverCasinos, include_offer_research: researchOffers }),
    [states, discoverCasinos, researchOffers],
  )

  return {
    states,
    setStates,
    toggleState,
    discoverCasinos,
    setDiscoverCasinos,
    researchOffers,
    setResearchOffers,
    problem,
    request,
  }
}
