'use client'

import { Check, Copy } from 'lucide-react'
import { useCopy } from '@/lib/hooks/use-copy'
import { cn } from '@/lib/utils'

/** A promo code you can copy. Shows the code in mono and confirms the copy to assistive tech. */
export function CopyCode({ code, className }: { code: string; className?: string }) {
  const { copied, copy } = useCopy()
  const done = copied === code
  return (
    <button
      type="button"
      onClick={() => copy(code)}
      aria-label={done ? `Copied code ${code}` : `Copy promo code ${code}`}
      className={cn('inline-flex items-center gap-2 rounded-lg border border-dashed border-strong bg-surface px-2.5 py-1.5 font-mono text-xs font-medium text-ink transition-colors hover:border-ink', className)}
    >
      {code}
      {done ? <Check aria-hidden className="anim-pop size-3.5 text-better" /> : <Copy aria-hidden className="size-3.5 text-mute" />}
      <span role="status" className="sr-only">{done ? 'Copied' : ''}</span>
    </button>
  )
}
