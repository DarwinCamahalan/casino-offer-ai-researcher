import { US_STATES } from '@/types'
import type { CasinoRecord, ComparisonRecord, Metrics, OfferFamily, OfferRecord, RunRecord, USState } from '@/types'
import { FAMILIES, FAMILY_LABEL } from '@/lib/constants'
import { parseMoney } from './format'

export const casinoKey = (c: CasinoRecord) => c.website ?? `${c.state}-${c.name}`

/** Every casino across all runs, counted once. */
export function uniqueCasinos(runs: RunRecord[]): CasinoRecord[] {
  const seen = new Map<string, CasinoRecord>()
  runs.forEach((run) => run.casinos.forEach((c) => !seen.has(casinoKey(c)) && seen.set(casinoKey(c), c)))
  return [...seen.values()]
}

/** Offers across all runs; the same casino and promo code keeps only its newest appearance. */
export function uniqueOffers(runs: RunRecord[]): OfferRecord[] {
  const seen = new Map<string, OfferRecord>()
  runs.forEach((run) =>
    run.offers.forEach((o) => seen.set(`${o.state}|${o.casino}|${o.promoCode ?? `${o.type}|${o.bonus}`}`, o)),
  )
  return [...seen.values()]
}

const emptyMatrix = () =>
  Object.fromEntries(
    US_STATES.map((s) => [s, Object.fromEntries(FAMILIES.map((f) => [f, 0])) as Record<OfferFamily, number>]),
  ) as Record<USState, Record<OfferFamily, number>>

export function computeMetrics(runs: RunRecord[]): Metrics {
  const casinos = uniqueCasinos(runs)
  const offers = uniqueOffers(runs)
  const comparisons = runs.flatMap((r) => r.comparisons)
  const matrix = emptyMatrix()
  offers.forEach((o) => (matrix[o.state][o.family] += 1))

  const seen = new Set<string>()
  const trend = runs.map((run) => {
    let found = 0
    run.casinos.forEach((c) => {
      if (!seen.has(casinoKey(c))) {
        seen.add(casinoKey(c))
        found += 1
      }
    })
    return {
      run: run.number,
      label: `Run ${run.number}`,
      found,
      cumulative: seen.size,
      better: run.comparisons.filter((c) => c.isBetter).length,
      comparisons: run.comparisons.length,
    }
  })

  return {
    runCount: runs.length,
    statesCovered: new Set(casinos.map((c) => c.state)).size,
    casinoCount: casinos.length,
    offerCount: offers.length,
    betterRate: comparisons.length ? comparisons.filter((c) => c.isBetter).length / comparisons.length : null,
    byState: US_STATES.map((state) => ({
      state,
      casinos: casinos.filter((c) => c.state === state).length,
      offers: offers.filter((o) => o.state === state).length,
      better: comparisons.filter((c) => c.state === state && c.isBetter).length,
    })),
    byFamily: FAMILIES.map((family) => ({
      family,
      label: FAMILY_LABEL[family],
      count: offers.filter((o) => o.family === family).length,
    })).sort((a, b) => b.count - a.count),
    trend,
    matrix,
  }
}

/** Dollar gain of a comparison where both sides state a dollar bonus. */
export function bonusGain(c: ComparisonRecord): number | null {
  const next = parseMoney(c.discovered.bonus)
  const prev = parseMoney(c.current?.bonus)
  return next !== null && prev !== null ? next - prev : null
}

/** The better-offer comparisons of a run, biggest dollar gain first. */
export function topGains(run: RunRecord, limit: number): ComparisonRecord[] {
  return run.comparisons
    .filter((c) => c.isBetter)
    .sort((a, b) => (bonusGain(b) ?? -1) - (bonusGain(a) ?? -1))
    .slice(0, limit)
}

export const casinosByState = (run: RunRecord) =>
  US_STATES.map((state) => ({ state, items: run.casinos.filter((c) => c.state === state) })).filter((g) => g.items.length)
