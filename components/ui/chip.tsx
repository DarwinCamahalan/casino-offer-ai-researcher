import { cn } from '@/lib/utils'

const TONES = {
  neutral: 'bg-sunken text-soft',
  better: 'bg-better-bg text-better',
  fresh: 'bg-fresh-bg text-fresh',
  warn: 'bg-warn-bg text-warn',
  danger: 'bg-danger-bg text-danger',
  mark: 'bg-mark text-on-mark',
} as const

export function Chip({ tone = 'neutral', className, children }: { tone?: keyof typeof TONES; className?: string; children: React.ReactNode }) {
  return (
    <span className={cn('inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[11px] font-medium uppercase tracking-wide', TONES[tone], className)}>
      {children}
    </span>
  )
}
