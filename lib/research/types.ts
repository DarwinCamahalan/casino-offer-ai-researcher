/**
 * Shared types for the research pipeline: the events the server streams while a
 * run is in progress, and the progress state the client builds from them.
 */

import type { ResearchMode, ResearchResult, USState } from '@/types'

/** demo: replays the recorded sample dataset. live: calls OpenAI and the Xano offers API. */
export type RunMode = ResearchMode
export type RequestedMode = RunMode | 'auto'

export type StepId = 'fetch' | 'discover' | 'research' | 'compare'
export type StepStatus = 'waiting' | 'running' | 'done' | 'skipped' | 'failed'
export type TaskStatus = 'queued' | 'running' | 'retrying' | 'done' | 'failed'

export interface RunStats {
  statesDone: number
  statesTotal: number
  existingOffers: number
  casinosFound: number
  offersCollected: number
  comparisons: number
  better: number
  apiCalls: number
  retries: number
}

export interface RunConfig {
  runId: string
  mode: RunMode
  model: string | null
  states: USState[]
  concurrency: number
  batchSize: number
  maxRetries: number
  cached: boolean
}

export type ProgressEvent =
  | { type: 'run'; at: number; config: RunConfig }
  | { type: 'step'; at: number; step: StepId; status: Exclude<StepStatus, 'waiting'>; total?: number; summary?: string }
  | {
      type: 'task'
      at: number
      step: StepId
      id: string
      label: string
      status: TaskStatus
      attempt?: number
      batch?: number
      batches?: number
      detail?: string
    }
  | { type: 'stats'; at: number; stats: Partial<RunStats> }
  | { type: 'log'; at: number; level: 'info' | 'warn'; message: string }
  | { type: 'result'; at: number; data: ResearchResult }
  | { type: 'error'; at: number; message: string }

/** Emits one event to whoever is listening (the NDJSON stream). */
export type Emit = (event: DistributiveOmit<ProgressEvent, 'at'>) => void

type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never

export interface PipelineContext {
  emit: Emit
  signal: AbortSignal
  config: RunConfig
}

export interface TaskView {
  id: string
  step: StepId
  label: string
  status: TaskStatus
  attempt: number
  batch: number | null
  batches: number | null
  detail: string | null
  startedAt: number | null
  endedAt: number | null
}

export interface StepView {
  id: StepId
  status: StepStatus
  total: number | null
  summary: string | null
  startedAt: number | null
  endedAt: number | null
}

export interface LogLine {
  at: number
  level: 'info' | 'warn' | 'error'
  message: string
}

export interface ProgressState {
  config: RunConfig | null
  startedAt: number
  steps: Record<StepId, StepView>
  tasks: TaskView[]
  stats: RunStats
  log: LogLine[]
}
