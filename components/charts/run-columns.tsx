'use client'

import { useElementWidth } from '@/lib/hooks/use-element-width'
import { useEntered } from '@/lib/hooks/use-entered'
import type { TrendPoint } from '@/types'

const HEIGHT = 200
const PAD = { top: 10, right: 8, bottom: 28, left: 28 }

/** Per run: comparisons made (light) and how many of them were better than what you hold (dark). */
export function RunColumns({ points }: { points: TrendPoint[] }) {
  const { ref, width } = useElementWidth<HTMLDivElement>()
  const entered = useEntered()
  const innerW = Math.max(40, width - PAD.left - PAD.right)
  const innerH = HEIGHT - PAD.top - PAD.bottom
  const niceMax = Math.max(10, Math.ceil(Math.max(...points.map((p) => p.comparisons), 1) / 10) * 10)
  const slot = innerW / Math.max(points.length, 1)
  const barW = Math.max(3, Math.min(22, slot * 0.64))
  const y = (v: number) => PAD.top + innerH - (v / niceMax) * innerH
  const labelEvery = Math.max(1, Math.ceil(points.length / Math.max(2, Math.floor(innerW / 44))))

  return (
    <div ref={ref} className="w-full">
      <svg width={width} height={HEIGHT} aria-hidden className="block">
        {[0, niceMax / 2, niceMax].map((t) => (
          <g key={t}>
            <line x1={PAD.left} x2={PAD.left + innerW} y1={y(t)} y2={y(t)} stroke="hsl(var(--rule))" strokeDasharray={t === 0 ? undefined : '2 4'} />
            <text x={PAD.left - 6} y={y(t) + 4} textAnchor="end" className="fill-mute font-mono text-[10px]">
              {t}
            </text>
          </g>
        ))}
        {points.map((p, i) => {
          const cx = PAD.left + slot * i + slot / 2
          return (
            <g key={p.run}>
              <g style={{ transformBox: 'fill-box', transformOrigin: 'bottom', transform: entered ? 'scaleY(1)' : 'scaleY(0)', transition: `transform 800ms cubic-bezier(0.22,1,0.36,1) ${i * 35}ms` }}>
                <rect x={cx - barW / 2} y={y(p.comparisons)} width={barW} height={y(0) - y(p.comparisons)} rx="2" fill="hsl(var(--strong))" opacity="0.55" />
                <rect x={cx - barW / 2} y={y(p.better)} width={barW} height={y(0) - y(p.better)} rx="2" fill="hsl(var(--ink))" />
              </g>
              {(i % labelEvery === 0 || i === points.length - 1) && (
                <text x={cx} y={HEIGHT - 8} textAnchor="middle" className="fill-mute font-mono text-[10px]">
                  {p.run}
                </text>
              )}
            </g>
          )
        })}
      </svg>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-mute">
        <span className="flex items-center gap-4">
          <span className="flex items-center gap-1.5"><span aria-hidden className="size-2.5 bg-ink" />Better than yours</span>
          <span className="flex items-center gap-1.5"><span aria-hidden className="size-2.5 bg-strong/55" />All comparisons</span>
        </span>
        <span className="font-mono uppercase tracking-eyebrow">Research run</span>
      </div>
    </div>
  )
}
