'use client'

import { useEffect, useRef } from 'react'
import { cn } from '@/lib/utils'
import type { LogLine } from '@/lib/research/types'

const TONE: Record<LogLine['level'], string> = { info: 'text-soft', warn: 'text-warn', error: 'text-danger' }

/** The raw event stream from the server, newest at the bottom. */
export function EventLog({ log, startedAt }: { log: LogLine[]; startedAt: number }) {
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    box.current?.scrollTo({ top: box.current.scrollHeight, behavior: 'smooth' })
  }, [log.length])

  return (
    <section aria-label="Event stream" className="card p-4 md:p-5">
      <div className="flex items-baseline justify-between">
        <h3 className="eyebrow">Event stream</h3>
        <span className="data-mono text-xs text-mute">NDJSON · {log.length} events</span>
      </div>
      <div ref={box} role="log" className="mt-3 h-64 overflow-y-auto rounded-lg bg-sunken p-3 font-mono text-[12px] leading-relaxed">
        {log.length === 0 && <p className="text-mute">Waiting for the first event…</p>}
        {log.map((line, i) => (
          <p key={i} className={cn('anim-fade grid grid-cols-[3.6rem_1fr] gap-2', TONE[line.level])}>
            <span className="text-mute">+{((line.at - startedAt) / 1000).toFixed(2)}s</span>
            <span className="break-words">{line.message}</span>
          </p>
        ))}
      </div>
    </section>
  )
}
