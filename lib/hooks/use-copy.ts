'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

/** Copy text to the clipboard and report "copied" for a moment. */
export function useCopy(resetMs = 1600) {
  const [copied, setCopied] = useState<string | null>(null)
  const timer = useRef<number>()

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const copy = useCallback(
    async (text: string) => {
      try {
        await navigator.clipboard.writeText(text)
        setCopied(text)
        window.clearTimeout(timer.current)
        timer.current = window.setTimeout(() => setCopied(null), resetMs)
      } catch {
        setCopied(null)
      }
    },
    [resetMs],
  )

  return { copied, copy }
}
