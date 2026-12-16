'use client'

import { useInView } from '@/lib/hooks/use-in-view'
import { cn } from '@/lib/utils'

/** Fades and lifts its content in when it scrolls into view. `delay` staggers siblings. */
export function Reveal({ children, delay = 0, className }: { children: React.ReactNode; delay?: number; className?: string }) {
  const { ref, seen } = useInView<HTMLDivElement>()
  return (
    <div ref={ref} data-shown={seen} className={cn('reveal min-w-0', className)} style={{ ['--d' as string]: `${delay}ms` }}>
      {children}
    </div>
  )
}
