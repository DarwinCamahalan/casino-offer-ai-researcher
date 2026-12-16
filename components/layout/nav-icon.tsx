import { BarChart3, ClipboardList, History, LayoutGrid, Search, Tags } from 'lucide-react'
import type { NavIcon } from '@/lib/constants'

const ICONS = { overview: LayoutGrid, research: Search, results: ClipboardList, history: History, analytics: BarChart3, offers: Tags }

export function NavGlyph({ name, className }: { name: NavIcon; className?: string }) {
  const Icon = ICONS[name]
  return <Icon aria-hidden className={className} />
}
