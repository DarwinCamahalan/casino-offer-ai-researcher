'use client'

import { useSyncExternalStore } from 'react'
import { DATA_CHANGED_EVENT, STORAGE_KEYS } from '@/lib/constants'
import { readResearched } from '@/lib/storage/research-storage'

const subscribe = (onChange: () => void) => {
  window.addEventListener(DATA_CHANGED_EVENT, onChange)
  window.addEventListener('storage', onChange)
  return () => {
    window.removeEventListener(DATA_CHANGED_EVENT, onChange)
    window.removeEventListener('storage', onChange)
  }
}

/** How many casinos the next run will skip because an earlier run already found them. */
export const useResearchedCount = () => useSyncExternalStore(subscribe, () => readResearched().length, () => 0)

export const RESEARCHED_KEY = STORAGE_KEYS.researched
