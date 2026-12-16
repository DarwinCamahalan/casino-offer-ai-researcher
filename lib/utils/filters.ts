import type { ComparisonRecord, OfferFamily, OfferRecord, USState } from '@/types'
import { parseMoney } from './format'

export type StateFilter = USState | 'all'
export type FamilyFilter = OfferFamily | 'all'
export type OfferSort = 'newest' | 'bonus' | 'casino'

const matches = (query: string, ...fields: (string | null)[]) => {
  const q = query.trim().toLowerCase()
  return !q || fields.some((f) => f?.toLowerCase().includes(q))
}

export function filterOffers(offers: OfferRecord[], opts: { state: StateFilter; family: FamilyFilter; query: string }) {
  return offers.filter(
    (o) =>
      (opts.state === 'all' || o.state === opts.state) &&
      (opts.family === 'all' || o.family === opts.family) &&
      matches(opts.query, o.casino, o.type, o.promoCode),
  )
}

export function sortOffers(offers: OfferRecord[], sort: OfferSort): OfferRecord[] {
  const copy = [...offers]
  if (sort === 'bonus') return copy.sort((a, b) => (parseMoney(b.bonus) ?? -1) - (parseMoney(a.bonus) ?? -1))
  if (sort === 'casino') return copy.sort((a, b) => a.casino.localeCompare(b.casino))
  return copy.reverse()
}

export function filterComparisons(items: ComparisonRecord[], opts: { state: StateFilter; betterOnly: boolean; query: string }) {
  return items.filter(
    (c) => (opts.state === 'all' || c.state === opts.state) && (!opts.betterOnly || c.isBetter) && matches(opts.query, c.casino, c.discovered.type, c.current?.type ?? null),
  )
}

/** Count items per state for the filter pills. */
export function countByState<T extends { state: USState }>(items: T[]): Record<StateFilter, number> {
  const counts: Record<StateFilter, number> = { all: items.length, NJ: 0, MI: 0, PA: 0, WV: 0 }
  items.forEach((i) => (counts[i.state] += 1))
  return counts
}
