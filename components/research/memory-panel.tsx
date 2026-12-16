'use client'

import { useState } from 'react'
import { ConfirmDialog } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { clearEverything, forgetResearchedCasinos } from '@/lib/storage/research-storage'
import { plural } from '@/lib/utils/format'

/** What the agent remembers between runs, with the two ways to make it forget. */
export function MemoryPanel({ researched, runs }: { researched: number; runs: number }) {
  const [forgetOpen, setForgetOpen] = useState(false)
  const [clearOpen, setClearOpen] = useState(false)

  return (
    <div>
      <p className="text-sm leading-relaxed text-soft">
        {researched > 0 ? (
          <>The next run skips the {plural(researched, 'casino')} already found, so each run turns up new ones.</>
        ) : (
          <>Nothing is skipped yet. After a run, the casinos it found are skipped by the next one.</>
        )}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" variant="outline" disabled={researched === 0} onClick={() => setForgetOpen(true)}>Include them again</Button>
        <Button size="sm" variant="ghost" disabled={runs === 0 && researched === 0} onClick={() => setClearOpen(true)}>Delete all research data</Button>
      </div>

      <ConfirmDialog
        open={forgetOpen}
        onOpenChange={setForgetOpen}
        title="Include known casinos again?"
        description="Your runs stay as they are. The next run will look at every casino again, including ones it has already found."
        confirmLabel="Include them"
        onConfirm={forgetResearchedCasinos}
      />
      <ConfirmDialog
        open={clearOpen}
        onOpenChange={setClearOpen}
        tone="danger"
        title="Delete all research data?"
        description={`This removes ${plural(runs, 'saved run')} and the list of known casinos from this browser. It cannot be undone. You can load the sample runs again afterwards.`}
        confirmLabel="Delete everything"
        onConfirm={clearEverything}
      />
    </div>
  )
}
