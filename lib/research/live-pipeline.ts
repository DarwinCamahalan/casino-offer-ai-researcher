/**
 * Live mode: the real research run. Reads what the Xano database holds, asks
 * OpenAI for the licensed casinos in each state and for each casino's current
 * offers (batched, with a concurrency limit and retries), then compares.
 * A failed state or casino is reported and skipped; it does not end the run.
 */

import { discoverCasinosInState, researchCasinoOffers } from '@/lib/services/aiResearchService'
import { compareOffers, findMissingCasinos, findNewOffers } from '@/lib/services/comparisonService'
import { extractCasinosFromOffers, fetchExistingOffers, normalizeXanoOffers } from '@/lib/services/xanoService'
import { STATE_NAMES } from '@/types'
import type { Casino, PromotionalOffer, ResearchRequest, ResearchResult, USState } from '@/types'
import { isAbort, runBatches, type Settled } from './concurrency'
import { createStats, createTaskRunner } from './tasks'
import type { PipelineContext } from './types'

const MAX_CASINOS = Number(process.env.RESEARCH_MAX_CASINOS) || 12

const LIMITATIONS = [
  'Offers come from an AI model and change often: check each one at the casino before using it.',
  'The model may miss casinos or offers, or describe an expired promotion.',
  `At most ${MAX_CASINOS} casinos are researched per run, to keep cost and rate limits in check.`,
]

const keyOf = (c: { name: string; state: USState }) => `${c.state}:${c.name.toLowerCase().replace(/[^a-z0-9]/g, '')}`

function unique(casinos: Casino[]): Casino[] {
  const seen = new Map<string, Casino>()
  for (const c of casinos) if (!seen.has(keyOf(c))) seen.set(keyOf(c), c)
  return [...seen.values()]
}

/** If every call in a step failed, the run cannot say anything useful: stop with the first reason. */
function failIfAllFailed<R>(results: Settled<R>[], what: string) {
  if (!results.length || results.some((r) => r.ok)) return
  const first = results.find((r): r is { ok: false; error: unknown } => !r.ok)
  const why = first?.error instanceof Error ? first.error.message : 'unknown error'
  throw new Error(`Every ${what} call failed (${why}). Check OPENAI_API_KEY and the model name, or run in demo mode.`)
}

const rethrowAbort = (error: unknown, signal: AbortSignal) => {
  if (isAbort(error) || signal.aborted) throw error
}

export async function runLivePipeline(ctx: PipelineContext, request: ResearchRequest): Promise<ResearchResult> {
  const startedAt = Date.now()
  const { states, concurrency, batchSize } = ctx.config
  const stats = createStats(ctx)
  const runTask = createTaskRunner(ctx, stats)
  const exclude = request.exclude_casino_websites ?? []
  ctx.emit({ type: 'log', level: 'info', message: `Live mode: ${ctx.config.model}, concurrency ${concurrency}, batches of ${batchSize}, ${ctx.config.maxRetries} retries per call.` })

  // 1. What the database already holds. If it cannot be read, carry on with nothing held.
  ctx.emit({ type: 'step', step: 'fetch', status: 'running', total: 1 })
  let existing: PromotionalOffer[] = []
  try {
    const raw = await runTask({ step: 'fetch', id: 'fetch:existing', label: 'Existing offers database (Xano)' }, () => fetchExistingOffers(ctx.signal), (rows) => `${rows.length} offers read`)
    existing = normalizeXanoOffers(raw).filter((o) => states.includes(o.state))
  } catch (error) {
    rethrowAbort(error, ctx.signal)
    ctx.emit({ type: 'log', level: 'warn', message: 'Could not read the existing offers; every offer will count as new.' })
  }
  const existingCasinos = extractCasinosFromOffers(existing)
  stats.set({ existingOffers: existing.length })
  ctx.emit({ type: 'step', step: 'fetch', status: 'done', summary: `${existing.length} offers already tracked` })

  // 2. Licensed casinos, one model call per state.
  let missing: Casino[] = []
  if (request.include_casino_discovery !== false) {
    ctx.emit({ type: 'step', step: 'discover', status: 'running', total: states.length })
    const found = await runBatches(states, { signal: ctx.signal, batchSize: states.length, concurrency }, (state) =>
      runTask(
        { step: 'discover', id: `discover:${state}`, label: STATE_NAMES[state] },
        () => discoverCasinosInState(state, exclude, { signal: ctx.signal, throwOnError: true }),
        (list) => `${list.length} licensed casinos listed`,
      ).finally(() => stats.add({ statesDone: 1 })),
    )
    failIfAllFailed(found, 'casino discovery')
    const discovered = unique(found.flatMap((r) => (r.ok ? r.value : [])))
    missing = findMissingCasinos(discovered, existingCasinos)
    stats.set({ casinosFound: missing.length })
    ctx.emit({ type: 'step', step: 'discover', status: 'done', summary: `${missing.length} missing casinos across ${states.length} states` })
  } else {
    stats.set({ statesDone: states.length })
    ctx.emit({ type: 'step', step: 'discover', status: 'skipped' })
  }

  // 3. Current offers per casino: the missing ones first, then the ones already held.
  let discoveredOffers: PromotionalOffer[] = []
  if (request.include_offer_research !== false) {
    const visit = unique([...missing, ...existingCasinos]).slice(0, MAX_CASINOS)
    ctx.emit({ type: 'step', step: 'research', status: 'running', total: visit.length })
    const offers = await runBatches(
      visit,
      {
        signal: ctx.signal,
        batchSize,
        concurrency,
        pauseMs: 1000,
        onBatch: (b, total, items) => ctx.emit({ type: 'log', level: 'info', message: `Batch ${b}/${total}: ${items.length} casinos, up to ${concurrency} at a time.` }),
      },
      (casino, batch, batches) =>
        runTask(
          { step: 'research', id: `research:${keyOf(casino)}`, label: `${casino.name} (${casino.state})`, batch, batches },
          () => researchCasinoOffers(casino.name, casino.state, casino.website, { signal: ctx.signal, throwOnError: true }),
          (list) => `${list.length} current ${list.length === 1 ? 'offer' : 'offers'}`,
        ).then((list) => {
          stats.add({ offersCollected: list.length })
          return list
        }),
    )
    failIfAllFailed(offers, 'offer research')
    discoveredOffers = offers.flatMap((r) => (r.ok ? r.value : []))
    ctx.emit({ type: 'step', step: 'research', status: 'done', summary: `${discoveredOffers.length} offers from ${visit.length} casinos` })
  } else {
    ctx.emit({ type: 'step', step: 'research', status: 'skipped' })
  }

  // 4. Compare with what is held and with earlier runs.
  ctx.emit({ type: 'step', step: 'compare', status: 'running', total: 1 })
  const comparisons = compareOffers(discoveredOffers, existing, request.historical_offers)
  const newOffers = findNewOffers(discoveredOffers, existing)
  const better = comparisons.filter((c) => c.is_better).length
  stats.set({ comparisons: comparisons.length, better })
  ctx.emit({ type: 'step', step: 'compare', status: 'done', summary: `${better} of ${comparisons.length} offers beat yours` })

  const grouped: Partial<Record<USState, Casino[]>> = {}
  for (const c of missing) (grouped[c.state] ??= []).push(c)
  return {
    timestamp: new Date().toISOString(),
    missing_casinos: grouped as ResearchResult['missing_casinos'],
    offer_comparisons: comparisons,
    new_offers: newOffers,
    limitations: LIMITATIONS,
    execution_time_ms: Date.now() - startedAt,
    api_calls_made: stats.stats.apiCalls,
  }
}
