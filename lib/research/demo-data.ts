/**
 * The recorded sample dataset (lib/data/mockResearchData.json), cut down to the
 * states a run asks for and shaped like a live research result.
 */

import mockData from '@/lib/data/mockResearchData.json'
import type { Casino, OfferComparison, PromotionalOffer, ResearchResult, USState } from '@/types'

type MockRun = (typeof mockData.results)[number]
type MockComparison = MockRun['offer_comparisons'][number]
type MockTerms = MockComparison['discovered_offer']

export interface DemoRecording {
  variant: number
  variants: number
  missing: Partial<Record<USState, Casino[]>>
  comparisons: OfferComparison[]
  newOffers: PromotionalOffer[]
  limitations: string[]
}

const describe = (t: MockTerms) => `${t.offer_type} | ${t.bonus_amount} bonus | ${t.match_percentage} match | ${t.wagering_requirement} wagering`

function toComparison(c: MockComparison): OfferComparison {
  return {
    casino: c.casino_name,
    state: c.state as USState,
    current_offer: c.current_offer ? describe(c.current_offer) : null,
    discovered_offer: describe(c.discovered_offer),
    is_better: c.is_better,
    is_new: false,
    difference_notes: c.reason,
    confidence_score: c.confidence_score,
    discovered_casino_website: c.casino_website,
    discovered_offer_details: {
      bonus_amount: c.discovered_offer.bonus_amount,
      match_percentage: c.discovered_offer.match_percentage,
      wagering_requirements: c.discovered_offer.wagering_requirement,
      promo_code: c.discovered_offer.promo_code,
    },
  }
}

/** Picks one recorded run that covers the requested states, at random, so repeated demos differ. */
export function pickRecording(states: USState[]): DemoRecording {
  const all = mockData.results
  const matching = all.filter((r) => r.states.some((s) => states.includes(s as USState)))
  const pool = matching.length ? matching : all
  const chosen = pool[Math.floor(Math.random() * pool.length)]

  const missing: Partial<Record<USState, Casino[]>> = {}
  for (const state of states) {
    const list = (chosen.missing_casinos as Partial<Record<string, Record<string, unknown>[]>>)[state]
    if (list) missing[state] = list.map((c) => ({ ...c, name: String(c.name), state, is_operational: true, source: 'Recorded sample' }))
  }
  return {
    variant: all.indexOf(chosen) + 1,
    variants: all.length,
    missing,
    comparisons: chosen.offer_comparisons.filter((c) => states.includes(c.state as USState)).map(toComparison),
    newOffers: chosen.new_offers.filter((o) => states.includes(o.state as USState)) as unknown as PromotionalOffer[],
    limitations: chosen.limitations,
  }
}

export function recordingToResult(rec: DemoRecording, startedAt: number, apiCalls: number): ResearchResult {
  return {
    timestamp: new Date().toISOString(),
    missing_casinos: rec.missing as ResearchResult['missing_casinos'],
    offer_comparisons: rec.comparisons,
    new_offers: rec.newOffers,
    limitations: ['Demo mode: these results replay a recorded sample run. No live research was done.', ...rec.limitations],
    execution_time_ms: Date.now() - startedAt,
    api_calls_made: apiCalls,
  }
}

/** Every casino the recording touches in one state, each once: what the offer step "visits". */
export function casinosToVisit(rec: DemoRecording): { name: string; state: USState }[] {
  const seen = new Map<string, { name: string; state: USState }>()
  for (const c of rec.comparisons) seen.set(`${c.state}:${c.casino}`, { name: c.casino, state: c.state })
  for (const o of rec.newOffers as unknown as { casino?: string; casino_name?: string; state: USState }[]) {
    const name = o.casino ?? o.casino_name ?? 'Unknown casino'
    seen.set(`${o.state}:${name}`, { name, state: o.state })
  }
  return [...seen.values()]
}
