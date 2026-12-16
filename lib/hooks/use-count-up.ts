'use client'

import { useEffect, useState } from 'react'

const easeOut = (t: number) => 1 - Math.pow(1 - t, 4)

/** Counts from 0 up to `target`. People who prefer reduced motion get the final value at once. */
export function useCountUp(target: number, duration = 1100) {
  const [value, setValue] = useState(0)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setValue(target)
      return
    }
    let frame = 0
    const start = performance.now()
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration)
      setValue(target * easeOut(t))
      if (t < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [target, duration])

  return value
}
