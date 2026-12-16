'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { NAV_ITEMS } from '@/lib/constants'
import { cn } from '@/lib/utils'
import { NavGlyph } from './nav-icon'
import { isActivePath } from './sidebar'

/** Phone and tablet navigation: the same six destinations pinned to the thumb. Hidden from 1024px up. */
export function BottomTabs() {
  const pathname = usePathname()
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-40 border-t border-rule bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
      <ul className="grid grid-cols-6">
        {NAV_ITEMS.map((item) => {
          const active = isActivePath(pathname, item.href)
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={cn('relative flex min-h-[58px] flex-col items-center justify-center gap-1 text-[10.5px] font-semibold transition-colors duration-200', active ? 'text-ink' : 'text-mute')}
              >
                <span aria-hidden className={cn('absolute inset-x-4 top-0 h-[3px] rounded-b-full bg-ink transition-transform duration-300 ease-out', active ? 'scale-x-100' : 'scale-x-0')} />
                <NavGlyph name={item.icon} className={cn('size-[19px] transition-transform duration-300 ease-out', active && '-translate-y-0.5 scale-110')} />
                {item.label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
