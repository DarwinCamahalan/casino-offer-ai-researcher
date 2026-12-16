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
    <header className={cn('anim-rise flex flex-col gap-4 pb-6 pt-6 sm:flex-row sm:items-end sm:justify-between md:pb-8 md:pt-10', className)}>
      <div className="min-w-0 max-w-3xl">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="font-display mt-2 text-[2rem] leading-[1.1] md:text-[2.5rem]">{title}</h1>
        {lead && <div className="mt-2 max-w-2xl text-[15px] leading-relaxed text-soft">{lead}</div>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  )
}
