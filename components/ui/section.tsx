import { cn } from '@/lib/utils'

interface SectionProps {
  title: string
  note?: React.ReactNode
  aside?: React.ReactNode
  id?: string
  className?: string
  children: React.ReactNode
}

/** A titled block under a heavy rule, the basic unit of every page. */
export function Section({ title, note, aside, id, className, children }: SectionProps) {
  const headingId = id ? `${id}-title` : undefined
  return (
    <section id={id} aria-labelledby={headingId} className={cn('rule-top pt-4', className)}>
      <div className="mb-5 flex items-end justify-between gap-4">
        <div>
          <h2 id={headingId} className="font-display text-2xl leading-tight md:text-[1.7rem]">
            {title}
          </h2>
          {note && <p className="mt-1 max-w-xl text-sm text-mute">{note}</p>}
        </div>
        {aside}
      </div>
      {children}
    </section>
  )
}
