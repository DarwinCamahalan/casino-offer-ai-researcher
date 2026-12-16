'use client'

import { useEffect, useRef, useState } from 'react'

/** Track the rendered width of an element so SVG charts can draw at their real size. */
export function useElementWidth<T extends HTMLElement>(fallback = 640) {
  const ref = useRef<T>(null)
  const [width, setWidth] = useState(fallback)

  useEffect(() => {
    const node = ref.current
    if (!node) return
    setWidth(node.clientWidth || fallback)
    const observer = new ResizeObserver(([entry]) => setWidth(Math.round(entry.contentRect.width) || fallback))
    observer.observe(node)
    return () => observer.disconnect()
  }, [fallback])

  return { ref, width }
}
