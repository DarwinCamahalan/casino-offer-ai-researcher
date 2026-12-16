'use client'

import { useEffect, useState } from 'react'

/**
 * Walks through the steps of a run while it is in progress. The simulated run
 * answers in two to three seconds, so each step takes a short, fixed time and
 * the last one waits for the real answer.
 */
export function useRunProgress(stepCount: number, stepMs = 650) {
  const [step, setStep] = useState(0)
  const [elapsed, setElapsed] = useState(0)

  useEffect(() => {
    const started = Date.now()
    const timer = window.setInterval(() => {
      const ms = Date.now() - started
      setElapsed(ms)
      setStep(Math.min(stepCount - 1, Math.floor(ms / stepMs)))
    }, 200)
    return () => window.clearInterval(timer)
  }, [stepCount, stepMs])

  return { step, elapsedSeconds: elapsed / 1000 }
}
