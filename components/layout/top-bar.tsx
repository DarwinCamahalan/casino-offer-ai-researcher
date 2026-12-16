'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Plus } from 'lucide-react'
import { NAV_ITEMS } from '@/lib/constants'
import { cn } from '@/lib/utils'
import { buttonStyles } from '@/components/ui/button'
import { ThemeToggle } from '@/components/ui/theme-toggle'
import { Brand } from './brand'

export const isActivePath = (pathname: string, href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href))

export function TopBar() {
  const pathname = usePathname()
  return (
    <header className="sticky top-0 z-40 border-b border-ink bg-paper/95 backdrop-blur supports-[backdrop-filter]:bg-paper/85">
      <div className="mx-auto flex h-16 max-w-page items-center gap-6 px-4 md:px-8">
        <Brand />
        <nav aria-label="Main" className="ml-4 hidden h-full items-stretch gap-1 md:flex">
          {NAV_ITEMS.map((item) => {
            const active = isActivePath(pathname, item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={cn('relative flex items-center px-3 text-sm font-medium transition-colors', active ? 'text-ink' : 'text-mute hover:text-ink')}
              >
                {item.label}
                {active && <span aria-hidden className="absolute inset-x-3 -bottom-px h-[3px] bg-ink" />}
              </Link>
            )
          })}
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <Link href="/research" className={cn(buttonStyles({ variant: 'mark', size: 'sm' }), 'hidden sm:inline-flex')}>
            <Plus />
            New research
          </Link>
          <ThemeToggle />
        </div>
      </div>
    </header>
  )
}
