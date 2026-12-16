'use client'

import { useCallback, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { addResearched, appendRun, readResearched } from '@/lib/storage/research-storage'
import type { ApiResponse, ResearchRequest, ResearchResult, StoredRun } from '@/types'

export type RunStatus = 'idle' | 'running' | 'failed'

/** Save one API result in the history shape, keeping each casino's state. */
function toStoredRun(result: ResearchResult, states: ResearchRequest['states']): StoredRun {
  const casinos = Object.entries(result.missing_casinos).flatMap(([state, list]) => list.map((c) => ({ ...c, state })))
  return {
    timestamp: new Date().toISOString(),
    states,
    casinosFound: casinos.length,
    offersFound: result.new_offers.length,
    comparisonsFound: result.offer_comparisons.length,
    betterOffersFound: result.offer_comparisons.filter((c) => c.is_better).length,
    casinos,
    newOffers: result.new_offers,
    comparisons: result.offer_comparisons,
    limitations: result.limitations,
    executionTime: result.execution_time_ms,
    apiCallsMade: result.api_calls_made,
  }
}

export function useRunResearch() {
  const router = useRouter()
  const [status, setStatus] = useState<RunStatus>('idle')
  const [error, setError] = useState<string | null>(null)
  const [request, setRequest] = useState<ResearchRequest | null>(null)
  const controller = useRef<AbortController | null>(null)

  const start = useCallback(
    async (next: ResearchRequest) => {
      controller.current = new AbortController()
      setStatus('running')
      setError(null)
      setRequest(next)
      try {
        const response = await fetch('/api/ai/research', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...next, exclude_casino_websites: readResearched() }),
          signal: controller.current.signal,
        })
        const body: ApiResponse<ResearchResult> = await response.json()
        if (!body.success || !body.data) throw new Error(body.error?.message || 'The research run failed.')

        const run = toStoredRun(body.data, next.states)
        appendRun(run)
        addResearched((run.casinos as { website?: string }[]).map((c) => c.website).filter((w): w is string => !!w))
        router.push(`/results?run=${encodeURIComponent(run.timestamp)}`)
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          setStatus('idle')
          return
        }
        setError(err instanceof Error ? err.message : 'Something went wrong during the run.')
        setStatus('failed')
      }
    },
    [router],
  )

  const cancel = useCallback(() => controller.current?.abort(), [])
  const dismissError = useCallback(() => {
    setError(null)
    setStatus('idle')
  }, [])

  return { status, error, request, start, cancel, dismissError }
}
