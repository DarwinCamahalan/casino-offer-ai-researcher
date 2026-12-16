import { BottomTabs } from './bottom-tabs'
import { MobileHeader } from './mobile-header'
import { Sidebar } from './sidebar'

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-mark focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-on-mark">
        Skip to content
      </a>
      <Sidebar />
      <div className="lg:pl-[17rem]">
        <MobileHeader />
        <main id="main" className="mx-auto min-h-screen max-w-page px-4 pb-28 md:px-8 lg:px-10 lg:pb-16">
          {children}
        </main>
      </div>
      <BottomTabs />
    </>
  )
}
