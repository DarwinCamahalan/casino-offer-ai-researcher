'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Plus } from 'lucide-react'
import { Button, buttonStyles } from '@/components/ui/button'
import { ConfirmDialog } from '@/components/ui/dialog'
import { EmptyState } from '@/components/ui/empty-state'
import { PageHeader } from '@/components/ui/page-header'
import { sampleHistory, sampleResearched } from '@/lib/data/sample'
import { useResearch } from '@/lib/hooks/use-research'
import { clearEverything, loadSample, removeRun } from '@/lib/storage/research-storage'
import { plural } from '@/lib/utils/format'
import { RunEntry } from './run-entry'
import type { RunRecord } from '@/types'

export function HistoryPage() {
  const { ready, runs, latest } = useResearch()
  const [toDelete, setToDelete] = useState<RunRecord | null>(null)
  const [clearOpen, setClearOpen] = useState(false)

  return (
    <div>
      <PageHeader
        eyebrow="History"
        title="Every run, newest first"
        lead={ready ? `${plural(runs.length, 'run')} saved in this browser. Open one to see its full results.` : undefined}
        actions={
          <>
            <Button variant="ghost" disabled={runs.length === 0} onClick={() => setClearOpen(true)}>Delete all</Button>
            <Link href="/research" className={buttonStyles({ variant: 'mark' })}><Plus /> New research</Link>
          </>
        }
      />

      {ready && runs.length === 0 ? (
        <EmptyState title="No runs saved" body="Run a research to start a history, or load the project's sample runs to look around.">
          <Link href="/research" className={buttonStyles({ variant: 'primary' })}>Start research</Link>
          <Button variant="outline" onClick={() => loadSample(sampleHistory(), sampleResearched())}>Load sample runs</Button>
        </EmptyState>
      ) : (
        <ol className="space-y-3" aria-label="Saved runs">
          {[...runs].reverse().map((run, i) => (
            <RunEntry key={run.id} run={run} latest={run.id === latest?.id} index={i} onDelete={setToDelete} />
          ))}
        </ol>
      )}

      <ConfirmDialog
        open={toDelete !== null}
        onOpenChange={(open) => !open && setToDelete(null)}
        tone="danger"
        title={toDelete ? `Delete run ${toDelete.number}?` : 'Delete run?'}
        description="This run is removed from this browser and from the analytics. It cannot be undone."
        confirmLabel="Delete run"
        onConfirm={() => toDelete && removeRun(toDelete.id)}
      />
      <ConfirmDialog
        open={clearOpen}
        onOpenChange={setClearOpen}
        tone="danger"
        title="Delete all runs?"
        description={`This removes ${plural(runs.length, 'saved run')} and the list of known casinos from this browser. It cannot be undone.`}
        confirmLabel="Delete everything"
        onConfirm={clearEverything}
      />
    </div>
  )
}
