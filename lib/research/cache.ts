/**
 * In-memory cache of finished runs, keyed by everything that changes the answer.
 * It lives in the server process: it survives between requests in `next dev` and
 * `next start`, and starts empty after a restart or on a new serverless instance.
 */

import type { ResearchRequest, ResearchResult } from '@/types'
import type { RunMode } from './types'

const TTL_MS = 10 * 60 * 1000
const MAX_ENTRIES = 50

interface Entry {
  storedAt: number
  result: ResearchResult
}

const globalStore = globalThis as unknown as { __researchCache?: Map<string, Entry> }
const store = (globalStore.__researchCache ??= new Map<string, Entry>())

export function cacheKey(mode: RunMode, request: ResearchRequest): string {
  return JSON.stringify({
    mode,
    states: [...request.states].sort(),
    casinos: request.include_casino_discovery !== false,
    offers: request.include_offer_research !== false,
    skip: [...(request.exclude_casino_websites ?? [])].sort(),
  })
}

export function readCache(key: string): ResearchResult | null {
  const entry = store.get(key)
  if (!entry) return null
  if (Date.now() - entry.storedAt > TTL_MS) {
    store.delete(key)
    return null
  }
  return entry.result
}

export function writeCache(key: string, result: ResearchResult) {
  store.set(key, { storedAt: Date.now(), result })
  while (store.size > MAX_ENTRIES) {
    const oldest = store.keys().next().value
    if (oldest === undefined) break
    store.delete(oldest)
  }
}

export const CACHE_TTL_MINUTES = TTL_MS / 60000
