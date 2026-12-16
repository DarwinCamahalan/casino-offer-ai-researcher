'use client'

import { useEffect, useState } from 'react'

/** False for the first painted frame, then true: lets a CSS transition run from its start value on mount. */
export function useEntered() {
  const [entered, setEntered] = useState(false)
  useEffect(() => {
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setEntered(true)))
    return () => cancelAnimationFrame(id)
  }, [])
  return entered
}
