import { cn } from '@/lib/utils'

/** The basic surface: white (or raised dark), a hairline border and a soft shadow. */
export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('card', className)} {...props} />
}
