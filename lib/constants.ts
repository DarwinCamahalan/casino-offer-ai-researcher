import type { OfferFamily, USState } from '@/types'

export const STORAGE_KEYS = {
  history: 'research_history',
  researched: 'researched_casinos',
  seeded: 'research_demo_seeded',
} as const

export const DATA_CHANGED_EVENT = 'research-data-changed'

export const FAMILY_LABEL: Record<OfferFamily, string> = {
  welcome: 'Welcome',
  deposit: 'Deposit match',
  spins: 'Free spins',
  nodeposit: 'No deposit',
  reload: 'Reload',
  loyalty: 'Loyalty',
}

export const FAMILIES = Object.keys(FAMILY_LABEL) as OfferFamily[]

export const STATE_VAR: Record<USState, string> = {
  NJ: 'var(--nj)',
  MI: 'var(--mi)',
  PA: 'var(--pa)',
  WV: 'var(--wv)',
}

export const NAV_ITEMS = [
  { href: '/', label: 'Overview', icon: 'overview' },
  { href: '/research', label: 'Research', icon: 'research' },
  { href: '/results', label: 'Results', icon: 'results' },
  { href: '/history', label: 'History', icon: 'history' },
  { href: '/analytics', label: 'Analytics', icon: 'analytics' },
  { href: '/offers', label: 'Offers', icon: 'offers' },
] as const

export type NavIcon = (typeof NAV_ITEMS)[number]['icon']

/** The steps a research run goes through, shown on Overview and while a run is in progress. */
export const RUN_STEPS = [
  { id: 'fetch', title: 'Read what you hold', detail: 'Load the offers and casinos already tracked.' },
  { id: 'discover', title: 'Find licensed casinos', detail: 'Check each state regulator for casinos you do not track yet.' },
  { id: 'research', title: 'Collect current offers', detail: 'Read promotions from official casino pages.' },
  { id: 'compare', title: 'Compare', detail: 'Flag missing casinos and offers that beat yours.' },
] as const
