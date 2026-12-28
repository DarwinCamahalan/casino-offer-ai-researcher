'use client'

import { AlertTriangle, Check, Minus, RotateCw } from 'lucide-react'
import { RUN_STEPS } from '@/lib/constants'
import { useElapsed } from '@/lib/hooks/use-elapsed'
import { STEP_ORDER } from '@/lib/research/progress'
import type { ProgressState, StepView, TaskView } from '@/lib/research/types'
import { cn } from '@/lib/utils'

const seconds = (ms: number) => `${(ms / 1000).toFixed(1)}s`

function Timer({ from, to }: { from: number | null; to: number | null }) {
  const live = useElapsed(from ?? Date.now(), from !== null && to === null)
  if (from === null) return null
  return <span className="data-mono text-xs text-mute">{seconds(to !== null ? to - from : live)}</span>
}

function StepIcon({ step, index }: { step: StepView; index: number }) {
  const base = 'flex size-8 shrink-0 items-center justify-center rounded-full border text-xs transition-colors duration-500'
  if (step.status === 'done') return <span className={cn(base, 'border-ink bg-ink text-paper')}><Check className="anim-pop size-4" strokeWidth={3} /></span>
  if (step.status === 'failed') return <span className={cn(base, 'border-danger bg-danger-bg text-danger')}><AlertTriangle className="size-4" /></span>
  if (step.status === 'skipped') return <span className={cn(base, 'border-dashed border-strong text-mute')}><Minus className="size-4" /></span>
  if (step.status === 'running') return <span className={cn(base, 'border-ink bg-mark text-on-mark')}><span className="data-mono anim-tick">{index + 1}</span></span>
  return <span className={cn(base, 'border-strong text-mute')}><span className="data-mono">{index + 1}</span></span>
}

const TASK_TONE: Record<TaskView['status'], string> = {
  queued: 'bg-strong',
  running: 'bg-fresh anim-tick',
  retrying: 'bg-warn anim-tick',
  done: 'bg-better',
  failed: 'bg-danger',
}

function TaskRow({ task }: { task: TaskView }) {
  return (
    <li className="anim-fade grid grid-cols-[0.6rem_1fr_auto] items-start gap-x-2.5 rounded-lg px-2 py-1.5 text-sm odd:bg-sunken/60">
      <span aria-hidden className={cn('mt-1.5 size-2 rounded-full', TASK_TONE[task.status])} />
      <span className="min-w-0">
        <span className="flex flex-wrap items-center gap-x-2">
          <span className="truncate font-medium">{task.label}</span>
          {task.batch && task.batches && task.batches > 1 && <span className="data-mono text-[11px] text-mute">B{task.batch}/{task.batches}</span>}
          {task.attempt > 1 && (
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-warn"><RotateCw aria-hidden className="size-3" /> try {task.attempt}</span>
          )}
        </span>
        <span className={cn('block text-xs', task.status === 'failed' ? 'text-danger' : task.status === 'retrying' ? 'text-warn' : 'text-mute')}>
          {task.detail ?? (task.status === 'running' ? 'Working…' : task.status)}
        </span>
      </span>
      <Timer from={task.startedAt} to={task.endedAt} />
    </li>
  )
}

/** The four pipeline steps, each with its timing and its tasks as they run. */
export function RunSteps({ progress }: { progress: ProgressState }) {
  return (
    <section aria-label="Pipeline steps" className="card p-4 md:p-5">
      <h3 className="eyebrow mb-3">Pipeline</h3>
      <ol className="space-y-2">
        {STEP_ORDER.map((id, i) => {
          const step = progress.steps[id]
          const meta = RUN_STEPS.find((s) => s.id === id)
          const tasks = progress.tasks.filter((t) => t.step === id)
          const active = step.status === 'running'
          return (
            <li key={id} aria-current={active ? 'step' : undefined} className={cn('rounded-xl border p-3.5 transition-[border-color,background-color,opacity] duration-500', active ? 'border-ink bg-sunken/50' : 'border-transparent', step.status === 'waiting' && 'opacity-55')}>
              <div className="flex items-start gap-3">
                <StepIcon step={step} index={i} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="text-[15px] font-semibold">{meta?.title}</p>
                    <Timer from={step.startedAt} to={step.endedAt} />
                  </div>
                  <p className="mt-0.5 text-sm text-soft">
                    {step.status === 'skipped' ? 'Skipped for this run' : step.summary ?? (active ? meta?.detail : step.status === 'waiting' ? 'Waiting' : '')}
                    {active && step.total ? <span className="data-mono ml-2 text-xs text-mute">{tasks.filter((t) => t.endedAt).length}/{step.total}</span> : null}
                  </p>
                </div>
              </div>
              {tasks.length > 0 && step.status !== 'skipped' && (
                <ul className={cn('mt-2.5 grid gap-x-3 pl-11', tasks.length > 4 && 'md:grid-cols-2')}>
                  {tasks.map((t) => <TaskRow key={t.id} task={t} />)}
                </ul>
              )}
            </li>
          )
        })}
      </ol>
    </section>
  )
}
