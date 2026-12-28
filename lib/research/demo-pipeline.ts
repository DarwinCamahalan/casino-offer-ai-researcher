/**
 * Demo mode: replays a recorded sample run through the same pipeline the live
 * mode uses (same steps, batching, concurrency limit, retries and events), with
 * simulated latency in place of network calls. Nothing here calls OpenAI.
 */

import { STATE_NAMES } from '@/types'
import type { ResearchRequest, ResearchResult } from '@/types'
import { runBatches, sleep } from './concurrency'
import { casinosToVisit, pickRecording, recordingToResult } from './demo-data'
import { createStats, createTaskRunner } from './tasks'
import type { PipelineContext } from './types'

const latency = (min: number, max: number) => min + Math.random() * (max - min)

/** Fails the first attempt of one chosen task, so the retry and backoff path is visible in every demo. */
function flaky(ctx: PipelineContext, failFirst: boolean, ms: number) {
  return async (attempt: number) => {
    await sleep(ms, ctx.signal)
    if (failFirst && attempt === 1) throw new Error('429 Too Many Requests (simulated)')
  }
}

export async function runDemoPipeline(ctx: PipelineContext, request: ResearchRequest): Promise<ResearchResult> {
  const startedAt = Date.now()
  const { states, concurrency, batchSize } = ctx.config
  const stats = createStats(ctx)
  const runTask = createTaskRunner(ctx, stats)
  const rec = pickRecording(states)
  ctx.emit({ type: 'log', level: 'info', message: `Demo mode: replaying recorded sample run ${rec.variant} of ${rec.variants}. No OpenAI calls are made.` })

  // 1. What the database already holds.
  ctx.emit({ type: 'step', step: 'fetch', status: 'running', total: 1 })
  const held = rec.comparisons.filter((c) => c.current_offer).length
  await runTask({ step: 'fetch', id: 'fetch:existing', label: 'Existing offers database' }, flaky(ctx, false, latency(450, 700)), () => `${held} offers held for these states`)
  stats.set({ existingOffers: held })
  ctx.emit({ type: 'step', step: 'fetch', status: 'done', summary: `${held} offers already tracked` })

  // 2. One regulator check per state, in parallel up to the concurrency limit.
  if (request.include_casino_discovery !== false) {
    ctx.emit({ type: 'step', step: 'discover', status: 'running', total: states.length })
    await runBatches(states, { signal: ctx.signal, batchSize: states.length, concurrency }, (state) =>
      runTask(
        { step: 'discover', id: `discover:${state}`, label: STATE_NAMES[state] },
        async (attempt) => {
          await flaky(ctx, false, latency(900, 1700))(attempt)
          return rec.missing[state] ?? []
        },
        (found) => `${found.length} licensed casinos you do not track`,
      ).then((found) => stats.add({ statesDone: 1, casinosFound: found.length })),
    )
    ctx.emit({ type: 'step', step: 'discover', status: 'done', summary: `${stats.stats.casinosFound} missing casinos across ${states.length} states` })
  } else {
    stats.set({ statesDone: states.length })
    ctx.emit({ type: 'step', step: 'discover', status: 'skipped' })
  }

  // 3. Offer research per casino, in batches, each batch through the worker pool.
  if (request.include_offer_research !== false) {
    const visit = casinosToVisit(rec).slice(0, 16)
    ctx.emit({ type: 'step', step: 'research', status: 'running', total: visit.length })
    const offersFor = (name: string) =>
      rec.comparisons.filter((c) => c.casino === name).length +
      (rec.newOffers as unknown as { casino?: string; casino_name?: string }[]).filter((o) => (o.casino ?? o.casino_name) === name).length
    await runBatches(
      visit,
      {
        signal: ctx.signal,
        batchSize,
        concurrency,
        pauseMs: 250,
        onBatch: (b, total, items) => ctx.emit({ type: 'log', level: 'info', message: `Batch ${b}/${total}: ${items.length} casinos, up to ${concurrency} at a time.` }),
      },
      (casino, batch, batches) =>
        runTask(
          { step: 'research', id: `research:${casino.state}:${casino.name}`, label: `${casino.name} (${casino.state})`, batch, batches },
          async (attempt) => {
            await flaky(ctx, casino === visit[1], latency(600, 1300))(attempt)
            return offersFor(casino.name)
          },
          (n) => `${n} current ${n === 1 ? 'offer' : 'offers'}`,
        ).then((n) => stats.add({ offersCollected: n })),
    )
    ctx.emit({ type: 'step', step: 'research', status: 'done', summary: `${stats.stats.offersCollected} offers from ${visit.length} casinos` })
  } else {
    ctx.emit({ type: 'step', step: 'research', status: 'skipped' })
  }

  // 4. Compare.
  ctx.emit({ type: 'step', step: 'compare', status: 'running', total: 1 })
  await sleep(latency(500, 800), ctx.signal)
  const compared = request.include_offer_research !== false ? rec.comparisons : []
  const better = compared.filter((c) => c.is_better).length
  stats.set({ comparisons: compared.length, better })
  ctx.emit({ type: 'step', step: 'compare', status: 'done', summary: `${better} of ${compared.length} offers beat yours` })

  // Leave out whatever the run was not asked to look for.
  const scoped = {
    ...rec,
    missing: request.include_casino_discovery !== false ? rec.missing : {},
    comparisons: request.include_offer_research !== false ? rec.comparisons : [],
    newOffers: request.include_offer_research !== false ? rec.newOffers : [],
  }
  return recordingToResult(scoped, startedAt, stats.stats.apiCalls)
}
