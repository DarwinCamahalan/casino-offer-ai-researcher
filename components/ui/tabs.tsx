'use client'

import { useLayoutEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'

export interface TabItem<T extends string> {
  id: T
  label: string
  count?: number
}

interface TabsProps<T extends string> {
  tabs: TabItem<T>[]
  value: T
  onChange: (id: T) => void
  label: string
  idPrefix: string
}

/** Pill tabs with a thumb that slides to the active one. Arrow keys, Home and End move between them. Panels use `${idPrefix}-panel-${id}`. */
export function Tabs<T extends string>({ tabs, value, onChange, label, idPrefix }: TabsProps<T>) {
  const refs = useRef<(HTMLButtonElement | null)[]>([])
  const [thumb, setThumb] = useState<{ left: number; width: number } | null>(null)

  useLayoutEffect(() => {
    const measure = () => {
      const node = refs.current[tabs.findIndex((t) => t.id === value)]
      if (node) setThumb({ left: node.offsetLeft, width: node.offsetWidth })
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [value, tabs])

  const onKeyDown = (event: React.KeyboardEvent, index: number) => {
    const last = tabs.length - 1
    const next = event.key === 'ArrowRight' ? (index === last ? 0 : index + 1) : event.key === 'ArrowLeft' ? (index === 0 ? last : index - 1) : event.key === 'Home' ? 0 : event.key === 'End' ? last : -1
    if (next < 0) return
    event.preventDefault()
    onChange(tabs[next].id)
    refs.current[next]?.focus()
  }

  return (
    <div className="no-scrollbar -mx-4 overflow-x-auto px-4 md:mx-0 md:px-0">
      <div role="tablist" aria-label={label} className="relative inline-flex min-w-max gap-1 rounded-2xl border border-rule bg-sunken p-1">
        {thumb && (
          <span
            aria-hidden
            className="absolute bottom-1 top-1 rounded-xl bg-surface shadow-card transition-[transform,width] duration-300 ease-out"
            style={{ width: thumb.width, transform: `translateX(${thumb.left - 4}px)`, left: 4 }}
          />
        )}
        {tabs.map((tab, index) => {
          const active = tab.id === value
          return (
            <button
              key={tab.id}
              ref={(node) => {
                refs.current[index] = node
              }}
              role="tab"
              type="button"
              id={`${idPrefix}-tab-${tab.id}`}
              aria-selected={active}
              aria-controls={`${idPrefix}-panel-${tab.id}`}
              tabIndex={active ? 0 : -1}
              onClick={() => onChange(tab.id)}
              onKeyDown={(e) => onKeyDown(e, index)}
              className={cn('relative z-10 flex items-baseline gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors duration-200', active ? 'text-ink' : 'text-mute hover:text-ink')}
            >
              {tab.label}
              {tab.count !== undefined && <span className="data-mono text-xs text-mute">{tab.count}</span>}
            </button>
          )
        })}
      </div>
    </div>
  )
}
