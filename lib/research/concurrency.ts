/**
 * Small, dependency-free helpers for running many slow calls safely:
 * an abortable sleep, retries with exponential backoff and jitter, and a
 * batched worker pool with a fixed concurrency limit.
 */

export class AbortError extends Error {
  constructor() {
    super('The run was cancelled.')
    this.name = 'AbortError'
  }
}

export const isAbort = (error: unknown) => error instanceof Error && error.name === 'AbortError'

export function throwIfAborted(signal: AbortSignal) {
  if (signal.aborted) throw new AbortError()
}

/** Resolves after `ms`, or rejects with AbortError as soon as the signal fires. */
export function sleep(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) return reject(new AbortError())
    const timer = setTimeout(() => {
      signal.removeEventListener('abort', onAbort)
      resolve()
    }, ms)
    const onAbort = () => {
      clearTimeout(timer)
      reject(new AbortError())
    }
    signal.addEventListener('abort', onAbort, { once: true })
  })
}

export interface RetryOptions {
  signal: AbortSignal
  /** Extra attempts after the first one. */
  retries: number
  baseDelayMs?: number
  maxDelayMs?: number
  onRetry?: (attempt: number, delayMs: number, error: unknown) => void
  /** Return false for errors that will not go away on their own. Defaults to isTransient. */
  shouldRetry?: (error: unknown) => boolean
}

/** HTTP status of an OpenAI SDK or axios error, if it has one. */
function statusOf(error: unknown): number | null {
  if (typeof error !== 'object' || error === null) return null
  const e = error as { status?: unknown; response?: { status?: unknown } }
  const status = typeof e.status === 'number' ? e.status : typeof e.response?.status === 'number' ? e.response.status : null
  return status
}

/** Network errors, timeouts, 408, 429 and 5xx are worth retrying; other 4xx (bad key, bad request) are not. */
export function isTransient(error: unknown): boolean {
  const status = statusOf(error)
  if (status === null) return true
  return status === 408 || status === 429 || status >= 500
}

/** Exponential backoff with full jitter: base * 2^n, capped, times a random 0.5 to 1. */
export const backoffDelay = (attempt: number, base = 500, max = 8000) =>
  Math.round(Math.min(max, base * 2 ** (attempt - 1)) * (0.5 + Math.random() / 2))

/** Runs `fn` until it succeeds or the retries run out. Cancellation is never retried. */
export async function withRetry<T>(fn: (attempt: number) => Promise<T>, options: RetryOptions): Promise<T> {
  const { signal, retries, baseDelayMs = 500, maxDelayMs = 8000, onRetry, shouldRetry = isTransient } = options
  for (let attempt = 1; ; attempt++) {
    throwIfAborted(signal)
    try {
      return await fn(attempt)
    } catch (error) {
      if (isAbort(error) || signal.aborted || attempt > retries || !shouldRetry(error)) throw error
      const wait = backoffDelay(attempt, baseDelayMs, maxDelayMs)
      onRetry?.(attempt + 1, wait, error)
      await sleep(wait, signal)
    }
  }
}

export interface BatchOptions<T> {
  signal: AbortSignal
  batchSize: number
  concurrency: number
  /** Pause between batches, to stay under provider rate limits. */
  pauseMs?: number
  onBatch?: (batch: number, batches: number, items: T[]) => void
}

export type Settled<R> = { ok: true; value: R } | { ok: false; error: unknown }

export function chunk<T>(items: T[], size: number): T[][] {
  const out: T[][] = []
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size))
  return out
}

/** Runs `worker` over `items` in limited parallel, one item at a time per slot. Never rejects except on cancel. */
export async function pool<T, R>(items: T[], concurrency: number, signal: AbortSignal, worker: (item: T, index: number) => Promise<R>): Promise<Settled<R>[]> {
  const results: Settled<R>[] = new Array(items.length)
  let next = 0
  const lane = async () => {
    while (next < items.length) {
      throwIfAborted(signal)
      const index = next++
      try {
        results[index] = { ok: true, value: await worker(items[index], index) }
      } catch (error) {
        if (isAbort(error) || signal.aborted) throw new AbortError()
        results[index] = { ok: false, error }
      }
    }
  }
  await Promise.all(Array.from({ length: Math.max(1, Math.min(concurrency, items.length)) }, lane))
  return results
}

/** Splits `items` into batches and runs each batch through a pool of `concurrency` workers. */
export async function runBatches<T, R>(items: T[], options: BatchOptions<T>, worker: (item: T, batch: number, batches: number) => Promise<R>): Promise<Settled<R>[]> {
  const { signal, batchSize, concurrency, pauseMs = 0, onBatch } = options
  const batches = chunk(items, Math.max(1, batchSize))
  const all: Settled<R>[] = []
  for (let b = 0; b < batches.length; b++) {
    throwIfAborted(signal)
    onBatch?.(b + 1, batches.length, batches[b])
    all.push(...(await pool(batches[b], concurrency, signal, (item) => worker(item, b + 1, batches.length))))
    if (pauseMs && b < batches.length - 1) await sleep(pauseMs, signal)
  }
  return all
}
