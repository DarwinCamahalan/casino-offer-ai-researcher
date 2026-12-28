'use client'

import { useCallback, useMemo, useState } from 'react'
import { US_STATES } from '@/types'
import type { ResearchMode, ResearchRequest, USState } from '@/types'

/**
 * The research form. `liveAvailable` comes from the server: until the user picks a
 * mode, it runs live when an OpenAI key is set and as a demo otherwise.
 */
export function useResearchForm(liveAvailable: boolean) {
  const [states, setStates] = useState<USState[]>(US_STATES)
  const [discoverCasinos, setDiscoverCasinos] = useState(true)
  const [researchOffers, setResearchOffers] = useState(true)
  const [chosenMode, setMode] = useState<ResearchMode | null>(null)
  const [useCache, setUseCache] = useState(false)

  const mode: ResearchMode = chosenMode ?? (liveAvailable ? 'live' : 'demo')

  const toggleState = useCallback(
    (state: USState) => setStates((prev) => (prev.includes(state) ? prev.filter((s) => s !== state) : US_STATES.filter((s) => s === state || prev.includes(s)))),
    [],
  )

  const problem = useMemo(() => {
    if (states.length === 0) return 'Choose at least one state.'
    if (!discoverCasinos && !researchOffers) return 'Choose at least one thing to research.'
    if (mode === 'live' && !liveAvailable) return 'Live mode needs OPENAI_API_KEY on the server.'
    return null
  }, [states, discoverCasinos, researchOffers, mode, liveAvailable])

  const request: ResearchRequest = useMemo(
    () => ({ states, include_casino_discovery: discoverCasinos, include_offer_research: researchOffers, mode, use_cache: useCache }),
    [states, discoverCasinos, researchOffers, mode, useCache],
  )

  return {
    states,
    setStates,
    toggleState,
    discoverCasinos,
    setDiscoverCasinos,
    researchOffers,
    setResearchOffers,
    mode,
    setMode,
    useCache,
    setUseCache,
    problem,
    request,
  }
}
