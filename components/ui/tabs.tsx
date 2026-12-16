'use client'

import { useRef } from 'react'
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

/** Underlined tabs with arrow-key navigation (automatic activation). Panels use `${idPrefix}-panel-${id}`. */
export function Tabs<T extends string>({ tabs, value, onChange, label, idPrefix }: TabsProps<T>) {
  const refs = useRef<(HTMLButtonElement | null)[]>([])

  const onKeyDown = (event: React.KeyboardEvent, index: number) => {
    const last = tabs.length - 1
    const next = event.key === 'ArrowRight' ? (index === last ? 0 : index + 1) : event.key === 'ArrowLeft' ? (index === 0 ? last : index - 1) : event.key === 'Home' ? 0 : event.key === 'End' ? last : -1
    if (next < 0) return
    event.preventDefault()
    onChange(tabs[next].id)
    refs.current[next]?.focus()
  }

  return (
    <div role="tablist" aria-label={label} className="no-scrollbar -mx-4 flex gap-6 overflow-x-auto border-b border-rule px-4 md:mx-0 md:px-0">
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
            className={cn(
              '-mb-px flex shrink-0 items-baseline gap-2 border-b-2 py-3 text-sm font-medium transition-colors',
              active ? 'border-ink text-ink' : 'border-transparent text-mute hover:text-ink',
            )}
          >
            {tab.label}
            {tab.count !== undefined && <span className="data-mono text-xs text-mute">{tab.count}</span>}
          </button>
        )
      })}
    </div>
  )
}
