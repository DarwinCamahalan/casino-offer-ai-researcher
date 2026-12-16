const DATE = new Intl.DateTimeFormat('en-US', { day: 'numeric', month: 'short', year: 'numeric' })
const TIME = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' })
const SHORT = new Intl.DateTimeFormat('en-US', { day: 'numeric', month: 'short' })

export const formatDate = (iso: string) => DATE.format(new Date(iso))
export const formatTime = (iso: string) => TIME.format(new Date(iso))
export const formatShortDate = (iso: string) => SHORT.format(new Date(iso))
export const formatDateTime = (iso: string) => `${formatDate(iso)}, ${formatTime(iso)}`

export function formatDuration(ms: number): string {
  if (!ms || ms < 0) return '0s'
  const seconds = ms / 1000
  if (seconds < 60) return `${seconds.toFixed(seconds < 10 ? 1 : 0)}s`
  const minutes = Math.floor(seconds / 60)
  return `${minutes}m ${Math.round(seconds % 60)}s`
}

export const formatPercent = (value: number | null) => (value === null ? 'n/a' : `${Math.round(value * 100)}%`)

export const plural = (count: number, one: string, many = `${one}s`) => `${count} ${count === 1 ? one : many}`

/** "https://www.example.com/nj/" becomes "example.com/nj". */
export function displayHost(url: string | null): string {
  if (!url) return ''
  return url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')
}

/** "$1,250" becomes 1250; anything without a dollar figure becomes null. */
export function parseMoney(value: string | null | undefined): number | null {
  if (!value) return null
  const match = value.replace(/,/g, '').match(/\$?\s*(\d+(?:\.\d+)?)/)
  return match ? Number(match[1]) : null
}

export const formatMoney = (value: number) => `$${value.toLocaleString('en-US')}`
