/**
 * Client side of the run stream: reads NDJSON events from a fetch response and
 * folds them into one progress state for the live run view.
 */

import type { LogLine, ProgressEvent, ProgressState, RunStats, StepId, StepView, TaskView } from './types'

export const STEP_ORDER: StepId[] = ['fetch', 'discover', 'research', 'compare']
const MAX_LOG = 60

const EMPTY_STATS: RunStats = { statesDone: 0, statesTotal: 0, existingOffers: 0, casinosFound: 0, offersCollected: 0, comparisons: 0, better: 0, apiCalls: 0, retries: 0 }

const emptyStep = (id: StepId): StepView => ({ id, status: 'waiting', total: null, summary: null, startedAt: null, endedAt: null })

export function initialProgress(statesTotal: number): ProgressState {
  return {
    config: null,
    startedAt: Date.now(),
    steps: { fetch: emptyStep('fetch'), discover: emptyStep('discover'), research: emptyStep('research'), compare: emptyStep('compare') },
    tasks: [],
    stats: { ...EMPTY_STATS, statesTotal },
    log: [],
  }
}

const addLog = (log: LogLine[], line: LogLine) => [...log, line].slice(-MAX_LOG)

function applyTask(tasks: TaskView[], e: Extract<ProgressEvent, { type: 'task' }>): TaskView[] {
  const index = tasks.findIndex((t) => t.id === e.id)
  const prev = index >= 0 ? tasks[index] : null
  const next: TaskView = {
    id: e.id,
    step: e.step,
    label: e.label,
    status: e.status,
    attempt: e.attempt ?? prev?.attempt ?? 1,
    batch: e.batch ?? prev?.batch ?? null,
    batches: e.batches ?? prev?.batches ?? null,
    detail: e.detail ?? (e.status === 'running' ? null : prev?.detail ?? null),
    startedAt: prev?.startedAt ?? e.at,
    endedAt: e.status === 'done' || e.status === 'failed' ? e.at : null,
  }
  if (index < 0) return [...tasks, next]
  const copy = tasks.slice()
  copy[index] = next
  return copy
}

export function reduceProgress(state: ProgressState, e: ProgressEvent): ProgressState {
  switch (e.type) {
    case 'run':
      return { ...state, config: e.config, startedAt: e.at }
    case 'step': {
      const prev = state.steps[e.step]
      const step: StepView = {
        ...prev,
        status: e.status,
        total: e.total ?? prev.total,
        summary: e.summary ?? prev.summary,
        startedAt: e.status === 'running' ? e.at : prev.startedAt ?? e.at,
        endedAt: e.status === 'running' ? null : e.at,
      }
      const log = e.summary ? addLog(state.log, { at: e.at, level: 'info', message: e.summary }) : state.log
      return { ...state, steps: { ...state.steps, [e.step]: step }, log }
    }
    case 'task': {
      const tasks = applyTask(state.tasks, e)
      const finished = e.status === 'done' || e.status === 'failed'
      const log = finished ? addLog(state.log, { at: e.at, level: e.status === 'failed' ? 'error' : 'info', message: `${e.label}: ${e.detail ?? e.status}` }) : state.log
      return { ...state, tasks, log }
    }
    case 'stats':
      return { ...state, stats: { ...state.stats, ...e.stats } }
    case 'log':
      return { ...state, log: addLog(state.log, { at: e.at, level: e.level, message: e.message }) }
    case 'error':
      return { ...state, log: addLog(state.log, { at: e.at, level: 'error', message: e.message }) }
    default:
      return state
  }
}

/** Yields each event in an NDJSON response body as it arrives. */
export async function* readEvents(body: ReadableStream<Uint8Array>): AsyncGenerator<ProgressEvent> {
  const reader = body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  try {
    for (;;) {
      const { value, done } = await reader.read()
      if (done) break
      buffer += decoder.decode(value, { stream: true })
      let newline = buffer.indexOf('\n')
      while (newline >= 0) {
        const line = buffer.slice(0, newline).trim()
        buffer = buffer.slice(newline + 1)
        if (line) yield JSON.parse(line) as ProgressEvent
        newline = buffer.indexOf('\n')
      }
    }
    if (buffer.trim()) yield JSON.parse(buffer) as ProgressEvent
  } finally {
    reader.releaseLock()
  }
}

/** 0 to 100, weighting the four steps equally and the active step by its finished tasks. */
export function percentDone(state: ProgressState): number {
  const active = STEP_ORDER.filter((id) => state.steps[id].status !== 'skipped')
  if (!active.length) return 0
  const share = 100 / active.length
  return Math.min(
    100,
    active.reduce((sum, id) => {
      const step = state.steps[id]
      if (step.status === 'done' || step.status === 'failed') return sum + share
      if (step.status !== 'running') return sum
      const tasks = state.tasks.filter((t) => t.step === id)
      const finished = tasks.filter((t) => t.status === 'done' || t.status === 'failed').length
      return sum + share * (step.total ? finished / step.total : 0.3)
    }, 0),
  )
}
