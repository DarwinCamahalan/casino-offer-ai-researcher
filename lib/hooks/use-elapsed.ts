'use client'

import { useEffect, useState } from 'react'

/** Milliseconds since `since`, updated every `everyMs` while `running`. */
export function useElapsed(since: number, running = true, everyMs = 100) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (!running) return
    const timer = window.setInterval(() => setNow(Date.now()), everyMs)
    return () => window.clearInterval(timer)
  }, [running, everyMs])
  return Math.max(0, now - since)
}
