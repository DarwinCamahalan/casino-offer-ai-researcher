'use client'

import { useEffect, useState } from 'react'

export interface ResearchStatus {
  liveAvailable: boolean
  model: string
  concurrency: number
  batchSize: number
  maxRetries: number
  cacheMinutes: number
}

/** Whether the server can run live research (an OpenAI key is set), and its limits. */
export function useResearchStatus() {
  const [status, setStatus] = useState<ResearchStatus | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    fetch('/api/ai/status', { signal: controller.signal })
      .then((r) => (r.ok ? (r.json() as Promise<ResearchStatus>) : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then(setStatus)
      .catch((error: unknown) => {
        if (!(error instanceof DOMException && error.name === 'AbortError')) setFailed(true)
      })
    return () => controller.abort()
  }, [])

  return { status, failed }
}
