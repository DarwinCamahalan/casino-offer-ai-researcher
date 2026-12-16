import { ThemeToggle } from '@/components/ui/theme-toggle'
import { Brand } from './brand'

/** The top bar on phones and tablets, where the sidebar is hidden. */
export function MobileHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-rule bg-surface/90 backdrop-blur lg:hidden">
      <div className="flex h-16 items-center justify-between px-4 md:px-8">
        <Brand />
        <ThemeToggle />
      </div>
    </header>
  )
}
