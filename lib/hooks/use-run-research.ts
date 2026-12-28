'use client'

import { useCallback, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { initialProgress, readEvents, reduceProgress } from '@/lib/research/progress'
import type { ProgressState, RunConfig } from '@/lib/research/types'
import { addResearched, appendRun, readResearched } from '@/lib/storage/research-storage'
import type { ResearchRequest, ResearchResult, StoredRun } from '@/types'

export type RunStatus = 'idle' | 'running' | 'finishing' | 'failed' | 'cancelled'

/** Save one API result in the history shape, keeping each casino's state. */
function toStoredRun(result: ResearchResult, states: ResearchRequest['states'], config: RunConfig | null): StoredRun {
  const casinos = Object.entries(result.missing_casinos).flatMap(([state, list]) => (list ?? []).map((c) => ({ ...c, state })))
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
    mode: config?.mode ?? 'demo',
    cached: config?.cached ?? false,
  }
}

async function errorMessage(response: Response): Promise<string> {
  try {
    const body = (await response.json()) as { error?: { message?: string } }
    return body.error?.message ?? `The server answered ${response.status}.`
  } catch {
    return `The server answered ${response.status}.`
  }
}

/** Starts a run, follows its streamed progress, saves the result and opens it. Cancel aborts the request. */
export function useRunResearch() {
  const router = useRouter()
  const [status, setStatus] = useState<RunStatus>('idle')
  const [error, setError] = useState<string | null>(null)
  const [request, setRequest] = useState<ResearchRequest | null>(null)
  const [progress, setProgress] = useState<ProgressState | null>(null)
  const controller = useRef<AbortController | null>(null)

  const start = useCallback(
    async (next: ResearchRequest) => {
      controller.current?.abort()
      const own = new AbortController()
      controller.current = own
      setStatus('running')
      setError(null)
      setRequest(next)
      let state = initialProgress(next.states.length)
      setProgress(state)
      try {
        const response = await fetch('/api/ai/research', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...next, exclude_casino_websites: readResearched() }),
          signal: own.signal,
        })
        if (!response.ok || !response.body) throw new Error(await errorMessage(response))

        let result: ResearchResult | null = null
        for await (const event of readEvents(response.body)) {
          state = reduceProgress(state, event)
          setProgress(state)
          if (event.type === 'error') throw new Error(event.message)
          if (event.type === 'result') result = event.data
        }
        if (!result) throw new Error('The connection closed before the run finished.')

        setStatus('finishing')
        const run = toStoredRun(result, next.states, state.config)
        appendRun(run)
        addResearched((run.casinos as { website?: string }[]).map((c) => c.website).filter((w): w is string => !!w))
        // A short beat so the finished pipeline is visible before the results open.
        await new Promise((r) => setTimeout(r, 900))
        router.push(`/results?run=${encodeURIComponent(run.timestamp)}`)
      } catch (err) {
        if (own.signal.aborted) {
          setStatus('cancelled')
          return
        }
        setError(err instanceof Error ? err.message : 'Something went wrong during the run.')
        setStatus('failed')
      }
    },
    [router],
  )

  const cancel = useCallback(() => controller.current?.abort(), [])
  const dismiss = useCallback(() => {
    setError(null)
    setStatus('idle')
  }, [])

  return { status, error, request, progress, start, cancel, dismiss }
}
