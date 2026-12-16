import { cn } from '@/lib/utils'

interface PageHeaderProps {
  eyebrow: string
  title: React.ReactNode
  lead?: React.ReactNode
  actions?: React.ReactNode
  className?: string
}

export function PageHeader({ eyebrow, title, lead, actions, className }: PageHeaderProps) {
  return (
    <header className={cn('flex flex-col gap-6 pb-8 pt-8 md:flex-row md:items-end md:justify-between md:pb-10 md:pt-12', className)}>
      <div className="max-w-3xl">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="mt-3 font-display text-[2.5rem] leading-[1.02] tracking-[-0.01em] md:text-[3.5rem]">{title}</h1>
        {lead && <p className="mt-4 max-w-2xl text-base leading-relaxed text-soft md:text-lg">{lead}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  )
}
