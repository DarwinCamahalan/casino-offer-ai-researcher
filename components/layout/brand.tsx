import Link from 'next/link'

/**
 * The mark: a casino chip (spotted rim, inner ring) seen through a magnifier handle,
 * which is the product in one picture: researching casino promotions.
 */
export function BrandMark({ className = 'size-9' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden>
      <rect width="48" height="48" rx="12" className="fill-[#0F1218] dark:fill-[#1B2029]" />
      <circle cx="22" cy="22" r="13" stroke="#D5F23F" strokeWidth="3.6" strokeDasharray="6.4 3.81" transform="rotate(9.5 22 22)" />
      <circle cx="22" cy="22" r="6.4" stroke="#fff" strokeWidth="2.6" />
      <path d="M33.6 33.6l6.4 6.4" stroke="#D5F23F" strokeWidth="5" strokeLinecap="round" />
    </svg>
  )
}

export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="group flex items-center gap-3 rounded-lg" aria-label="Casino Offer AI Researcher, overview">
      <BrandMark className="size-10 transition-transform duration-500 ease-out group-hover:rotate-[-8deg] group-hover:scale-105" />
      {!compact && (
        <span className="leading-tight">
          <span className="block text-[15px] font-extrabold tracking-[-0.02em]">Offer Researcher</span>
          <span className="block text-[11px] font-medium text-mute">Casino promotions, compared</span>
        </span>
      )}
    </Link>
  )
}
