import { Card } from './card'
import { Reveal } from './reveal'
import { cn } from '@/lib/utils'

interface SectionProps {
  title: string
  note?: React.ReactNode
  aside?: React.ReactNode
  id?: string
  /** Stagger for the scroll reveal, in ms. */
  delay?: number
  className?: string
  bodyClassName?: string
  children: React.ReactNode
}

/** A titled card, the basic unit of every page. It reveals itself as it scrolls into view. */
export function Section({ title, note, aside, id, delay = 0, className, bodyClassName, children }: SectionProps) {
  const headingId = id ? `${id}-title` : undefined
  return (
    <Reveal delay={delay} className={className}>
      <section id={id} aria-labelledby={headingId} className="card h-full p-5 transition-shadow duration-300 hover:shadow-lift md:p-6">
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h2 id={headingId} className="text-[17px] font-bold leading-tight tracking-[-0.015em]">
              {title}
            </h2>
            {note && <p className="mt-1 max-w-xl text-[13px] leading-snug text-mute">{note}</p>}
          </div>
          {aside}
        </div>
        <div className={cn(bodyClassName)}>{children}</div>
      </section>
    </Reveal>
  )
}
