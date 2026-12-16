'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { NAV_ITEMS } from '@/lib/constants'
import { cn } from '@/lib/utils'
import { NavGlyph } from './nav-icon'
import { isActivePath } from './top-bar'

/** Phone navigation: the same six destinations pinned to the thumb. Hidden from tablet width up. */
export function BottomTabs() {
  const pathname = usePathname()
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-40 border-t border-ink bg-paper pb-[env(safe-area-inset-bottom)] md:hidden">
      <ul className="grid grid-cols-6">
        {NAV_ITEMS.map((item) => {
          const active = isActivePath(pathname, item.href)
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={cn('relative flex min-h-[56px] flex-col items-center justify-center gap-1 text-[10.5px] font-medium', active ? 'text-ink' : 'text-mute')}
              >
                {active && <span aria-hidden className="absolute inset-x-3 top-0 h-[3px] bg-ink" />}
                <NavGlyph name={item.icon} className="size-[18px]" />
                {item.label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
