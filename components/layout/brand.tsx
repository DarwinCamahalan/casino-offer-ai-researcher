import Link from 'next/link'

/** The mark: two offers side by side, the better one longer and highlighted. */
export function BrandMark({ className = 'size-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <rect width="32" height="32" rx="6" className="fill-ink" />
      <rect x="6" y="8" width="13" height="5" rx="1.5" className="fill-paper" opacity="0.55" />
      <rect x="6" y="19" width="20" height="5" rx="1.5" style={{ fill: 'hsl(var(--mark))' }} />
    </svg>
  )
}

export function Brand() {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label="Casino Offer AI Researcher, overview">
      <BrandMark />
      <span className="font-display text-[1.35rem] leading-none tracking-[-0.01em]">
        Offer Researcher
      </span>
    </Link>
  )
}
