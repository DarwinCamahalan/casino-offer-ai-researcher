'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Plus } from 'lucide-react'
import { NAV_ITEMS } from '@/lib/constants'
import { useResearch } from '@/lib/hooks/use-research'
import { cn } from '@/lib/utils'
import { buttonStyles } from '@/components/ui/button'
import { ThemeToggle } from '@/components/ui/theme-toggle'
import { Brand } from './brand'
import { NavGlyph } from './nav-icon'

export const isActivePath = (pathname: string, href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href))

/** Desktop navigation: a fixed left column. Below 1024px the top bar and bottom tabs take over. */
export function Sidebar() {
  const pathname = usePathname()
  const { ready, runs } = useResearch()
  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-[17rem] flex-col border-r border-rule bg-surface px-4 py-5 lg:flex">
      <div className="px-2"><Brand /></div>

      <Link href="/research" className={cn(buttonStyles({ variant: 'mark', size: 'lg' }), 'mt-7 w-full')}>
        <Plus /> New research
      </Link>

      <nav aria-label="Main" className="mt-6 flex-1">
        <ul className="space-y-1">
          {NAV_ITEMS.map((item, i) => {
            const active = isActivePath(pathname, item.href)
            return (
              <li key={item.href} className="anim-rise" style={{ ['--d' as string]: `${120 + i * 45}ms` }}>
                <Link
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors duration-200',
                    active ? 'bg-ink text-paper' : 'text-soft hover:bg-sunken hover:text-ink',
                  )}
                >
                  <NavGlyph name={item.icon} className="size-[18px] transition-transform duration-300 ease-out group-hover:scale-110" />
                  {item.label}
                  {item.href === '/history' && ready && runs.length > 0 && (
                    <span className={cn('data-mono ml-auto rounded-full px-2 py-0.5 text-[11px]', active ? 'bg-paper/15 text-paper' : 'bg-sunken text-mute')}>{runs.length}</span>
                  )}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      <div className="rounded-xl bg-sunken p-4 text-xs leading-relaxed text-soft">
        <p className="font-semibold text-ink">Demo build</p>
        <p className="mt-1">Runs are simulated from a sample dataset. Offers are not live; verify them at the source.</p>
      </div>
      <div className="mt-4 flex items-center justify-between px-1">
        <p className="text-[11px] text-mute">By Darwin Camahalan</p>
        <ThemeToggle />
      </div>
    </aside>
  )
}
