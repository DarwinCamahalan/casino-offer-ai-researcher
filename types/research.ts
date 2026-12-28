/**
 * View-model types. Raw research output (see ./api/responses) comes in two
 * shapes, one from the sample dataset and one from older saved sessions; the
 * normalisers in lib/utils/normalise.ts turn both into these records.
 */

import type { USState } from './casino/states'

/** demo: replays the recorded sample dataset. live: researched with OpenAI. */
export type ResearchMode = 'demo' | 'live'

export type OfferFamily = 'welcome' | 'deposit' | 'spins' | 'nodeposit' | 'reload' | 'loyalty'

export interface OfferTerms {
  type: string
  family: OfferFamily
  bonus: string | null
  match: string | null
  wagering: string | null
}

export interface CasinoRecord {
  id: string
  name: string
  state: USState
  website: string | null
  license: string | null
  brand: string | null
  operational: boolean
  verified: string | null
}

export interface OfferRecord extends OfferTerms {
  id: string
  casino: string
  state: USState
  promoCode: string | null
  website: string | null
  verified: string | null
  runId: string
}

export interface ComparisonRecord {
  id: string
  casino: string
  state: USState
  website: string | null
  current: OfferTerms | null
  discovered: OfferTerms
  promoCode: string | null
  isBetter: boolean
  isNew: boolean
  note: string
  /** 0 to 100 */
  confidence: number | null
}

export interface RunRecord {
  /** The ISO timestamp, unique per run. */
  id: string
  /** 1-based position in time order. */
  number: number
  timestamp: string
  states: USState[]
  casinos: CasinoRecord[]
  offers: OfferRecord[]
  comparisons: ComparisonRecord[]
  limitations: string[]
  durationMs: number
  apiCalls: number
  mode: ResearchMode
  /** True when the result was served from the server cache. */
  cached: boolean
}

/** A saved session as written to localStorage (shape kept from the first version of the app). */
export interface StoredRun {
  timestamp: string
  states: USState[]
  casinosFound: number
  offersFound: number
  comparisonsFound: number
  betterOffersFound: number
  casinos: unknown[]
  newOffers: unknown[]
  comparisons: unknown[]
  limitations?: string[]
  executionTime: number
  apiCallsMade: number
  /** Missing in runs saved before modes existed: those all came from the sample dataset. */
  mode?: ResearchMode
  cached?: boolean
}

export interface StateTotals {
  state: USState
  casinos: number
  offers: number
  better: number
}

export interface FamilyTotal {
  family: OfferFamily
  label: string
  count: number
}

export interface TrendPoint {
  run: number
  label: string
  found: number
  cumulative: number
  better: number
  comparisons: number
}

export interface Metrics {
  runCount: number
  statesCovered: number
  casinoCount: number
  offerCount: number
  betterRate: number | null
  byState: StateTotals[]
  byFamily: FamilyTotal[]
  trend: TrendPoint[]
  matrix: Record<USState, Record<OfferFamily, number>>
}
