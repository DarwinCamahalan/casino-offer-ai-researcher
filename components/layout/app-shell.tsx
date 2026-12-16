import { BottomTabs } from './bottom-tabs'
import { Footer } from './footer'
import { TopBar } from './top-bar'

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-mark focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-on-mark">
        Skip to content
      </a>
      <TopBar />
      <main id="main" className="mx-auto min-h-[70vh] max-w-page px-4 pb-24 md:px-8 md:pb-0">
        {children}
      </main>
      <div className="pb-16 md:pb-0">
        <Footer />
      </div>
      <BottomTabs />
    </>
  )
}
