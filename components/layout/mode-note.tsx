'use client'

import { useResearchStatus } from '@/lib/hooks/use-research-status'

/** Tells the viewer whether this server can research live, or only replay the recorded sample. */
export function ModeNote() {
  const { status } = useResearchStatus()
  const live = status?.liveAvailable ?? false
  return (
    <div className="rounded-xl bg-sunken p-4 text-xs leading-relaxed text-soft">
      <p className="flex items-center gap-2 font-semibold text-ink">
        <span aria-hidden className={live ? 'size-2 rounded-full bg-better' : 'size-2 rounded-full bg-warn'} />
        {status === null ? 'Checking server…' : live ? `Live research ready · ${status.model}` : 'Demo mode'}
      </p>
      <p className="mt-1">
        {status === null
          ? 'Looking for an OpenAI key on the server.'
          : live
          ? 'Runs call OpenAI. Offers come from the model; verify them at the source.'
          : 'No OpenAI key on this server, so runs replay a recorded sample. Offers are not live.'}
      </p>
    </div>
  )
}
