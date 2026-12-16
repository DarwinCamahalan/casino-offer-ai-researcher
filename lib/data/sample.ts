/**
 * The project's own sample dataset (lib/data/mockResearchData.json) as saved runs.
 * Research in this build is simulated from it; see /api/ai/research.
 */

import mockData from './mockResearchData.json'
import type { StoredRun, USState } from '@/types'

type MockRun = (typeof mockData.results)[number]

function toStoredRun(run: MockRun): StoredRun {
  // The casinos are filed under their state; keep that link when flattening.
  const casinos = Object.entries(run.missing_casinos).flatMap(([state, list]) =>
    (list as object[]).map((casino) => ({ ...casino, state })),
  )
  return {
    timestamp: run.timestamp,
    states: run.states as USState[],
    casinosFound: casinos.length,
    offersFound: run.new_offers.length,
    comparisonsFound: run.offer_comparisons.length,
    betterOffersFound: run.offer_comparisons.filter((c) => c.is_better).length,
    casinos,
    newOffers: run.new_offers,
    comparisons: run.offer_comparisons,
    limitations: run.limitations,
    executionTime: run.execution_time_ms,
    apiCallsMade: run.api_calls_made,
  }
}

/** The sample timestamps repeat to the millisecond, so nudge each one by its position to keep run ids unique. */
export const sampleHistory = (): StoredRun[] =>
  mockData.results.map((run, i) => ({ ...toStoredRun(run), timestamp: new Date(new Date(run.timestamp).getTime() + i).toISOString() }))

/** Websites of the casinos in the first sample run, skipped by the next run like in the first version. */
export const sampleResearched = (): string[] => {
  const first = sampleHistory()[0]
  return (first.casinos as { website?: string }[]).map((c) => c.website).filter((w): w is string => !!w)
}
