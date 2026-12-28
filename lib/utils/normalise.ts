/**
 * Turn raw research output into view-model records.
 *
 * Two raw shapes exist in saved data: the sample dataset (casino, offer_type,
 * operational_status ...) and the typed API shape (casino_name, offer_title,
 * is_operational ...). Both are accepted here so nothing already saved breaks.
 */

import { US_STATES } from '@/types'
import type {
  CasinoRecord,
  ComparisonRecord,
  OfferRecord,
  OfferTerms,
  RunRecord,
  StoredRun,
  USState,
} from '@/types'
import { cleanTerm, offerFamily } from './offers'

type Raw = Record<string, unknown>

const text = (value: unknown): string | null => (typeof value === 'string' && value.trim() ? value.trim() : null)
const asState = (value: unknown): USState | null => (US_STATES.includes(value as USState) ? (value as USState) : null)

/** The first version of the app dropped the state when it flattened casinos, so fall back to clues in the data. */
function inferState(raw: Raw, fallback: USState | null): USState {
  const direct = asState(raw.state)
  if (direct) return direct
  const license = text(raw.license_number)?.slice(0, 2)
  if (asState(license)) return license as USState
  const site = text(raw.website)?.match(/\/(nj|mi|pa|wv)\/?$/i)?.[1]?.toUpperCase()
  return asState(site) ?? fallback ?? 'NJ'
}

export function normaliseCasino(raw: Raw, fallbackState: USState | null = null): CasinoRecord {
  const state = inferState(raw, fallbackState)
  const name = text(raw.name) ?? 'Unnamed casino'
  const license = text(raw.license_number)
  const status = text(raw.operational_status)
  return {
    id: `${state}-${text(raw.website) ?? name}`,
    name,
    state,
    website: text(raw.website),
    // Placeholder licences such as LIC-0001 carry no information.
    license: license && !/^LIC-\d{4}$/.test(license) ? license : null,
    brand: text(raw.brand),
    operational: typeof raw.is_operational === 'boolean' ? raw.is_operational : status ? status.toLowerCase() === 'active' : true,
    verified: text(raw.last_verified),
  }
}

export function termsFromParts(type: string, bonus?: unknown, match?: unknown, wagering?: unknown): OfferTerms {
  return {
    type,
    family: offerFamily(type),
    bonus: cleanTerm(text(bonus)),
    match: cleanTerm(text(match)),
    wagering: cleanTerm(text(wagering)),
  }
}

/** "Free Spins | $25 bonus | 100% match | 30x wagering" */
export function termsFromString(value: string): OfferTerms {
  const [type = 'Offer', ...rest] = value.split('|').map((part) => part.trim())
  const pick = (suffix: string) => rest.find((part) => part.endsWith(suffix))?.replace(suffix, '').trim()
  return termsFromParts(type, pick(' bonus'), pick(' match'), pick(' wagering'))
}

export function normaliseOffer(raw: Raw, runId: string, index: number): OfferRecord {
  const type = text(raw.offer_type) ?? text(raw.offer_title) ?? 'Welcome Bonus'
  const casino = text(raw.casino) ?? text(raw.casino_name) ?? 'Unknown casino'
  const state = inferState(raw, null)
  return {
    ...termsFromParts(type, raw.bonus_amount, raw.match_percentage, raw.wagering_requirements),
    id: `${runId}-o${index}`,
    casino,
    state,
    promoCode: cleanTerm(text(raw.promo_code)),
    website: text(raw.website) ?? text(raw.terms_url) ?? text(raw.source),
    verified: text(raw.last_verified),
    runId,
  }
}

export function normaliseComparison(raw: Raw, runId: string, index: number): ComparisonRecord {
  const discovered = raw.discovered_offer
  const current = raw.current_offer
  const details = (raw.discovered_offer_details ?? {}) as Raw
  const discoveredTerms =
    typeof discovered === 'string'
      ? termsFromString(discovered)
      : termsFromParts(
          text((discovered as Raw)?.offer_type) ?? 'Offer',
          (discovered as Raw)?.bonus_amount,
          (discovered as Raw)?.match_percentage,
          (discovered as Raw)?.wagering_requirement,
        )
  const currentTerms =
    typeof current === 'string'
      ? termsFromString(current)
      : current
        ? termsFromParts(
            text((current as Raw).offer_type) ?? 'Offer',
            (current as Raw).bonus_amount,
            (current as Raw).match_percentage,
            (current as Raw).wagering_requirement,
          )
        : null
  const score = typeof raw.confidence_score === 'number' ? raw.confidence_score : null
  return {
    id: `${runId}-c${index}`,
    casino: text(raw.casino) ?? text(raw.casino_name) ?? 'Unknown casino',
    state: inferState(raw, null),
    website: text(raw.discovered_casino_website) ?? text(raw.casino_website),
    current: currentTerms,
    discovered: discoveredTerms,
    promoCode: cleanTerm(text(details.promo_code) ?? text((discovered as Raw)?.promo_code)),
    isBetter: Boolean(raw.is_better),
    isNew: Boolean(raw.is_new),
    note: text(raw.difference_notes) ?? text(raw.reason) ?? '',
    confidence: score === null ? null : Math.round(score <= 1 ? score * 100 : score),
  }
}

/** Saved runs in time order, each with an id. Two runs saved in the same millisecond get a suffix so ids stay unique. */
export function withIds(stored: StoredRun[]): { id: string; entry: StoredRun }[] {
  const seen = new Map<string, number>()
  return [...stored]
    .filter((entry) => entry && entry.timestamp)
    .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
    .map((entry) => {
      const count = seen.get(entry.timestamp) ?? 0
      seen.set(entry.timestamp, count + 1)
      return { id: count ? `${entry.timestamp}~${count}` : entry.timestamp, entry }
    })
}

export function normaliseRun(stored: StoredRun, id: string, order: number): RunRecord {
  return {
    id,
    number: order,
    timestamp: stored.timestamp,
    states: stored.states ?? [],
    casinos: (stored.casinos ?? []).map((c) => normaliseCasino(c as Raw)),
    offers: (stored.newOffers ?? []).map((o, i) => normaliseOffer(o as Raw, id, i)),
    comparisons: (stored.comparisons ?? []).map((c, i) => normaliseComparison(c as Raw, id, i)),
    limitations: stored.limitations ?? [],
    durationMs: stored.executionTime ?? 0,
    apiCalls: stored.apiCallsMade ?? 0,
    mode: stored.mode ?? 'demo',
    cached: stored.cached ?? false,
  }
}

export const normaliseHistory = (stored: StoredRun[]): RunRecord[] =>
  withIds(stored).map(({ id, entry }, index) => normaliseRun(entry, id, index + 1))
