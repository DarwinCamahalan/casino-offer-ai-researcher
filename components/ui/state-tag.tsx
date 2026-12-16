import { STATE_VAR } from '@/lib/constants'
import { cn } from '@/lib/utils'
import { STATE_NAMES, type USState } from '@/types'

/** A state code with its colour key. The code is always printed, so colour is never the only signal. */
export function StateTag({ state, full = false, className }: { state: USState; full?: boolean; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-1.5 font-mono text-xs font-medium text-ink', className)}>
      <span aria-hidden className="size-2 shrink-0 rounded-[2px]" style={{ background: `hsl(${STATE_VAR[state]})` }} />
      {full ? STATE_NAMES[state] : state}
    </span>
  )
}
