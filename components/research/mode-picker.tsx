import { Check, KeyRound, PlayCircle, Radio } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { ResearchStatus } from '@/lib/hooks/use-research-status'
import type { ResearchMode } from '@/types'

interface ModePickerProps {
  mode: ResearchMode
  onModeChange: (mode: ResearchMode) => void
  useCache: boolean
  onUseCacheChange: (value: boolean) => void
  status: ResearchStatus | null
}

/** Demo or live, and whether a recent identical run may be served from the cache. */
export function ModePicker({ mode, onModeChange, useCache, onUseCacheChange, status }: ModePickerProps) {
  const live = status?.liveAvailable ?? false
  const options = [
    {
      id: 'demo' as const,
      icon: PlayCircle,
      title: 'Demo',
      detail: 'Replays a recorded sample run through the same pipeline: batching, concurrency limit, a simulated rate-limit retry. No API key or cost.',
      disabled: false,
    },
    {
      id: 'live' as const,
      icon: Radio,
      title: `Live${status ? ` · ${status.model}` : ''}`,
      detail: live ? 'Researches with OpenAI and compares with the Xano offers database. Uses API credit.' : 'Add OPENAI_API_KEY to .env.local and restart the server to enable live research.',
      disabled: !live,
    },
  ]

  return (
    <div className="space-y-4">
      <fieldset>
        <legend className="sr-only">Run mode</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {options.map((o) => {
            const on = mode === o.id
            return (
              <label
                key={o.id}
                className={cn(
                  'flex items-start gap-3 rounded-xl border p-4 transition-[border-color,background-color] duration-200 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink',
                  o.disabled ? 'cursor-not-allowed border-dashed border-strong opacity-70' : 'cursor-pointer',
                  on ? 'border-ink bg-sunken' : !o.disabled && 'border-strong hover:border-ink',
                )}
              >
                <input type="radio" name="mode" value={o.id} checked={on} disabled={o.disabled} onChange={() => onModeChange(o.id)} className="sr-only" />
                <o.icon aria-hidden className={cn('mt-0.5 size-5 shrink-0', on ? 'text-ink' : 'text-mute')} />
                <span className="min-w-0">
                  <span className="flex items-center gap-2 text-[15px] font-semibold">
                    {o.title}
                    {on && <Check aria-hidden className="anim-pop size-4" strokeWidth={3} />}
                    {o.disabled && <KeyRound aria-hidden className="size-3.5 text-mute" />}
                  </span>
                  <span className="mt-1 block text-sm leading-relaxed text-soft">{o.detail}</span>
                </span>
              </label>
            )
          })}
        </div>
      </fieldset>
      <label className="flex cursor-pointer items-start gap-3 text-sm">
        <input type="checkbox" checked={useCache} onChange={(e) => onUseCacheChange(e.target.checked)} className="mt-0.5 size-4 accent-[hsl(var(--ink))]" />
        <span>
          <span className="font-medium">Reuse a recent result</span>
          <span className="block text-mute">If the same run finished in the last {status?.cacheMinutes ?? 10} minutes, the server returns it at once instead of researching again.</span>
        </span>
      </label>
    </div>
  )
}
