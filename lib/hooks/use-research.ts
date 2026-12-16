'use client'

import { useEffect, useMemo, useSyncExternalStore } from 'react'
import { DATA_CHANGED_EVENT, STORAGE_KEYS } from '@/lib/constants'
import { sampleHistory, sampleResearched } from '@/lib/data/sample'
import { isSeeded, loadSample, parseHistory, readHistoryRaw } from '@/lib/storage/research-storage'
import { computeMetrics } from '@/lib/utils/metrics'
import { normaliseHistory } from '@/lib/utils/normalise'
import type { Metrics, RunRecord } from '@/types'

interface Snapshot {
  /** False on the server, on the first client render, and while the sample runs are being loaded. */
  ready: boolean
  runs: RunRecord[]
  metrics: Metrics
}

const EMPTY_METRICS = computeMetrics([])
const SERVER: Snapshot = { ready: false, runs: [], metrics: EMPTY_METRICS }

let cache: { raw: string | null; seeded: boolean; snapshot: Snapshot } | null = null

function getSnapshot(): Snapshot {
  const raw = readHistoryRaw()
  const seeded = isSeeded()
  if (cache && cache.raw === raw && cache.seeded === seeded) return cache.snapshot
  const runs = normaliseHistory(parseHistory(raw))
  // Nothing saved and the sample never loaded: a first visit, so stay "not ready" until it is.
  const snapshot: Snapshot = { ready: raw !== null || seeded, runs, metrics: runs.length ? computeMetrics(runs) : EMPTY_METRICS }
  cache = { raw, seeded, snapshot }
  return snapshot
}

function subscribe(onChange: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === STORAGE_KEYS.history || e.key === STORAGE_KEYS.seeded) onChange()
  }
  window.addEventListener(DATA_CHANGED_EVENT, onChange)
  window.addEventListener('storage', onStorage)
  return () => {
    window.removeEventListener(DATA_CHANGED_EVENT, onChange)
    window.removeEventListener('storage', onStorage)
  }
}

/** All saved runs, normalised, with totals. Loads the sample runs once on a first visit. */
export function useResearch() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, () => SERVER)

  useEffect(() => {
    // The render that hydrates the page sees the empty server snapshot, so ask the real store
    // before loading anything: saved runs must never be overwritten by the sample.
    if (!getSnapshot().ready) loadSample(sampleHistory(), sampleResearched())
  }, [snapshot.ready])

  const latest = snapshot.runs.length ? snapshot.runs[snapshot.runs.length - 1] : null
  return useMemo(() => ({ ...snapshot, latest }), [snapshot, latest])
}
