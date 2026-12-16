/**
 * Everything the app remembers lives in three localStorage keys:
 *  - research_history: every saved run (the shape the first version used)
 *  - researched_casinos: websites already found, skipped by the next run
 *  - research_demo_seeded: set once the sample runs have been loaded
 */

import { DATA_CHANGED_EVENT, STORAGE_KEYS } from '@/lib/constants'
import { withIds } from '@/lib/utils/normalise'
import type { StoredRun } from '@/types'

const canUseStorage = () => typeof window !== 'undefined' && !!window.localStorage

function readJson<T>(key: string, fallback: T): T {
  if (!canUseStorage()) return fallback
  try {
    const raw = window.localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function write(key: string, value: unknown) {
  window.localStorage.setItem(key, JSON.stringify(value))
}

export function notifyDataChanged() {
  window.dispatchEvent(new Event(DATA_CHANGED_EVENT))
}

/** Raw text of the history, used by the store as a cheap "did anything change" check. */
export function readHistoryRaw(): string | null {
  return canUseStorage() ? window.localStorage.getItem(STORAGE_KEYS.history) : null
}

export const isSeeded = () => canUseStorage() && window.localStorage.getItem(STORAGE_KEYS.seeded) === '1'

export function parseHistory(raw: string | null): StoredRun[] {
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export const readHistory = (): StoredRun[] => readJson<StoredRun[]>(STORAGE_KEYS.history, [])

export function saveHistory(history: StoredRun[]) {
  write(STORAGE_KEYS.history, history)
  notifyDataChanged()
}

export function appendRun(run: StoredRun) {
  saveHistory([...readHistory(), run])
}

/** Remove the run with this id (see withIds); the rest stay in time order. */
export const removeRun = (id: string) =>
  saveHistory(
    withIds(readHistory())
      .filter((r) => r.id !== id)
      .map((r) => r.entry),
  )

export const readResearched = (): string[] => readJson<string[]>(STORAGE_KEYS.researched, [])

export function addResearched(websites: string[]) {
  if (!websites.length) return
  write(STORAGE_KEYS.researched, [...new Set([...readResearched(), ...websites])])
  notifyDataChanged()
}

/** Forget the exclusion list and every saved run. The sample data is not reloaded on its own. */
export function clearEverything() {
  window.localStorage.removeItem(STORAGE_KEYS.history)
  window.localStorage.removeItem(STORAGE_KEYS.researched)
  window.localStorage.setItem(STORAGE_KEYS.seeded, '1')
  notifyDataChanged()
}

export function forgetResearchedCasinos() {
  window.localStorage.removeItem(STORAGE_KEYS.researched)
  notifyDataChanged()
}

export function loadSample(history: StoredRun[], researched: string[]) {
  write(STORAGE_KEYS.history, history)
  write(STORAGE_KEYS.researched, researched)
  window.localStorage.setItem(STORAGE_KEYS.seeded, '1')
  notifyDataChanged()
}
