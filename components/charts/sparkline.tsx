'use client'

import { useEntered } from '@/lib/hooks/use-entered'

/** A tiny line that draws itself, for the headline figures. Decorative: the figure beside it carries the meaning. */
export function Sparkline({ values, width = 72, height = 30 }: { values: number[]; width?: number; height?: number }) {
  const entered = useEntered()
  if (values.length < 2) return null
  const min = Math.min(...values)
  const span = Math.max(1, Math.max(...values) - min)
  const pts = values.map((v, i) => [(i / (values.length - 1)) * (width - 4) + 2, height - 3 - ((v - min) / span) * (height - 8)])
  const d = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join('')
  const [lx, ly] = pts[pts.length - 1]
  return (
    <svg width={width} height={height} aria-hidden className="min-w-0 shrink overflow-visible">
      <path d={d} fill="none" stroke="hsl(var(--ink))" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={entered ? 0 : 1} style={{ transition: 'stroke-dashoffset 1100ms cubic-bezier(0.22,1,0.36,1) 250ms' }} />
      <circle cx={lx} cy={ly} r="3.5" fill="hsl(var(--mark))" stroke="hsl(var(--ink))" strokeWidth="1.5" style={{ opacity: entered ? 1 : 0, transition: 'opacity 300ms 1200ms' }} />
    </svg>
  )
}
