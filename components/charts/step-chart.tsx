'use client'

import { useElementWidth } from '@/lib/hooks/use-element-width'
import { useEntered } from '@/lib/hooks/use-entered'
import type { TrendPoint } from '@/types'

const HEIGHT = 240
const PAD = { top: 12, right: 12, bottom: 28, left: 36 }

/** Running total of casinos found, drawn as a stepped line: it only ever rises when a run finds something new. */
export function StepChart({ points }: { points: TrendPoint[] }) {
  const { ref, width } = useElementWidth<HTMLDivElement>()
  const entered = useEntered()
  const innerW = Math.max(40, width - PAD.left - PAD.right)
  const innerH = HEIGHT - PAD.top - PAD.bottom
  const maxValue = Math.max(10, ...points.map((p) => p.cumulative))
  const niceMax = Math.ceil(maxValue / 20) * 20
  const x = (i: number) => PAD.left + (points.length <= 1 ? innerW / 2 : (i / (points.length - 1)) * innerW)
  const y = (v: number) => PAD.top + innerH - (v / niceMax) * innerH

  const path = points.map((p, i) => (i === 0 ? `M${x(i)},${y(p.cumulative)}` : `H${x(i)}V${y(p.cumulative)}`)).join('')
  const area = points.length ? `${path}V${y(0)}H${x(0)}Z` : ''
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(niceMax * f))
  const labelEvery = Math.max(1, Math.ceil(points.length / Math.max(2, Math.floor(innerW / 56))))
  const last = points[points.length - 1]

  return (
    <div ref={ref} className="w-full">
      <svg width={width} height={HEIGHT} aria-hidden className="block overflow-visible">
        {ticks.map((t) => (
          <g key={t}>
            <line x1={PAD.left} x2={PAD.left + innerW} y1={y(t)} y2={y(t)} stroke="hsl(var(--rule))" strokeDasharray={t === 0 ? undefined : '2 4'} />
            <text x={PAD.left - 8} y={y(t) + 4} textAnchor="end" className="fill-mute font-mono text-[10px]">
              {t}
            </text>
          </g>
        ))}
        <path d={area} fill="hsl(var(--mark))" style={{ opacity: entered ? 0.4 : 0, transition: 'opacity 900ms ease-out 700ms' }} />
        <path d={path} fill="none" stroke="hsl(var(--ink))" strokeWidth="2.25" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={entered ? 0 : 1} style={{ transition: 'stroke-dashoffset 1600ms cubic-bezier(0.22,1,0.36,1) 150ms' }} />
        {points.map((p, i) =>
          i % labelEvery === 0 || i === points.length - 1 ? (
            <text key={p.run} x={x(i)} y={HEIGHT - 8} textAnchor="middle" className="fill-mute font-mono text-[10px]">
              {p.run}
            </text>
          ) : null,
        )}
        {last && (
          <g style={{ opacity: entered ? 1 : 0, transition: 'opacity 400ms ease-out 1500ms' }}>
            <circle cx={x(points.length - 1)} cy={y(last.cumulative)} r="5" fill="hsl(var(--mark))" stroke="hsl(var(--ink))" strokeWidth="2" />
            <text x={x(points.length - 1) - 10} y={y(last.cumulative) - 10} textAnchor="end" className="fill-ink font-mono text-[11px] font-medium">
              {last.cumulative} casinos
            </text>
          </g>
        )}
      </svg>
      <p className="mt-1 text-center font-mono text-[10px] uppercase tracking-eyebrow text-mute">Research run</p>
    </div>
  )
}
