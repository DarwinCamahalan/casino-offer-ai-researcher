/**
 * Helpers both pipelines share: a running stats tally that streams itself, and a
 * task wrapper that streams a task's life (running, retrying, done, failed) and
 * retries it with backoff. A task's id is stable across retries, and its result
 * is kept by id, so a retried task can never be counted twice.
 */

import { withRetry } from './concurrency'
import type { PipelineContext, RunStats, StepId } from './types'

export function createStats(ctx: PipelineContext) {
  const stats: RunStats = {
    statesDone: 0,
    statesTotal: ctx.config.states.length,
    existingOffers: 0,
    casinosFound: 0,
    offersCollected: 0,
    comparisons: 0,
    better: 0,
    apiCalls: 0,
    retries: 0,
  }
  const set = (patch: Partial<RunStats>) => {
    Object.assign(stats, patch)
    ctx.emit({ type: 'stats', stats: { ...stats } })
  }
  const add = (patch: Partial<Record<keyof RunStats, number>>) => {
    const next: Partial<RunStats> = {}
    for (const [key, value] of Object.entries(patch) as [keyof RunStats, number][]) next[key] = stats[key] + value
    set(next)
  }
  return { stats, set, add }
}

export type Stats = ReturnType<typeof createStats>

export interface TaskSpec {
  step: StepId
  id: string
  label: string
  batch?: number
  batches?: number
}

const reason = (error: unknown) => (error instanceof Error ? error.message : 'Unknown error')

/**
 * Runs one unit of work as a visible, retried task. `describe` turns the value into
 * the short line shown when it finishes. Results are memoised by task id.
 */
export function createTaskRunner(ctx: PipelineContext, stats: Stats) {
  const done = new Map<string, unknown>()

  return async function runTask<T>(spec: TaskSpec, fn: (attempt: number) => Promise<T>, describe: (value: T) => string): Promise<T> {
    if (done.has(spec.id)) return done.get(spec.id) as T
    const base = { type: 'task' as const, step: spec.step, id: spec.id, label: spec.label, batch: spec.batch, batches: spec.batches }
    ctx.emit({ ...base, status: 'running', attempt: 1 })
    try {
      const value = await withRetry(
        (attempt) => {
          stats.add({ apiCalls: 1 })
          return fn(attempt)
        },
        {
          signal: ctx.signal,
          retries: ctx.config.maxRetries,
          onRetry: (attempt, wait, error) => {
            stats.add({ retries: 1 })
            ctx.emit({ ...base, status: 'retrying', attempt, detail: `${reason(error)}. Retrying in ${(wait / 1000).toFixed(1)}s` })
            ctx.emit({ type: 'log', level: 'warn', message: `${spec.label}: ${reason(error)}. Backing off ${wait}ms before attempt ${attempt}.` })
          },
        },
      )
      done.set(spec.id, value)
      ctx.emit({ ...base, status: 'done', detail: describe(value) })
      return value
    } catch (error) {
      if (!ctx.signal.aborted) {
        ctx.emit({ ...base, status: 'failed', detail: reason(error) })
        ctx.emit({ type: 'log', level: 'warn', message: `${spec.label} failed: ${reason(error)}` })
      }
      throw error
    }
  }
}
