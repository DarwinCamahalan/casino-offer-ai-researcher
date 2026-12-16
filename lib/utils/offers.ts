import type { OfferFamily } from '@/types'

/**
 * Group the many offer names found in research into six families.
 * The order matters: the more specific names are tested first.
 */
export function offerFamily(type: string): OfferFamily {
  const t = type.toLowerCase()
  if (t.includes('spin')) return 'spins'
  if (t.includes('no deposit') || t.includes('no-deposit')) return 'nodeposit'
  if (t.includes('reload') || t.includes('weekend')) return 'reload'
  if (t.includes('cashback') || t.includes('vip') || t.includes('loyal')) return 'loyalty'
  if (t.includes('deposit match') || t.includes('first deposit')) return 'deposit'
  return 'welcome'
}

const isUsable = (value: string | undefined | null) => !!value && value.trim() !== '' && value.trim().toUpperCase() !== 'N/A'

export const cleanTerm = (value: string | undefined | null): string | null => (isUsable(value) ? value!.trim() : null)
