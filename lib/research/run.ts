/**
 * Starts a research run and returns it as a stream of newline-delimited JSON
 * events. Chooses demo or live mode, serves a cached result when allowed, and
 * stops all work as soon as the client disconnects or cancels.
 */

import { hasOpenAIKey, RESEARCH_MODEL } from '@/lib/services/aiResearchService'
import type { ResearchRequest } from '@/types'
import { cacheKey, readCache, writeCache } from './cache'
import { isAbort } from './concurrency'
import { runDemoPipeline } from './demo-pipeline'
import { runLivePipeline } from './live-pipeline'
import type { Emit, PipelineContext, ProgressEvent, RequestedMode, RunConfig, RunMode } from './types'

export const CONCURRENCY = Number(process.env.RESEARCH_CONCURRENCY) || 3
export const BATCH_SIZE = Number(process.env.RESEARCH_BATCH_SIZE) || 4
export const MAX_RETRIES = 2

export function resolveMode(requested: RequestedMode | undefined): { mode: RunMode } | { error: string } {
  const live = hasOpenAIKey()
  if (requested === 'live' && !live) return { error: 'Live mode needs OPENAI_API_KEY in .env.local. Restart the server after adding it, or run in demo mode.' }
  if (requested === 'demo' || ((!requested || requested === 'auto') && !live)) return { mode: 'demo' }
  return { mode: 'live' }
}

export function startRunStream(request: ResearchRequest, mode: RunMode, clientSignal: AbortSignal): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder()
  const abort = new AbortController()
  const onClientAbort = () => abort.abort()
  clientSignal.addEventListener('abort', onClientAbort, { once: true })

  return new ReadableStream<Uint8Array>({
    async start(controller) {
      let open = true
      const emit: Emit = (event) => {
        if (!open) return
        try {
          controller.enqueue(encoder.encode(JSON.stringify({ ...event, at: Date.now() } as ProgressEvent) + '\n'))
        } catch {
          open = false
        }
      }

      const key = cacheKey(mode, request)
      const cached = request.use_cache ? readCache(key) : null
      const config: RunConfig = {
        runId: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
        mode,
        model: mode === 'live' ? RESEARCH_MODEL : null,
        states: request.states,
        concurrency: CONCURRENCY,
        batchSize: BATCH_SIZE,
        maxRetries: MAX_RETRIES,
        cached: Boolean(cached),
      }
      emit({ type: 'run', config })

      try {
        if (cached) {
          emit({ type: 'log', level: 'info', message: 'Served from the cache: the same run finished a few minutes ago. Untick "Reuse a recent result" to research again.' })
          emit({ type: 'result', data: cached })
        } else {
          const ctx: PipelineContext = { emit, signal: abort.signal, config }
          const result = mode === 'live' ? await runLivePipeline(ctx, request) : await runDemoPipeline(ctx, request)
          writeCache(key, result)
          emit({ type: 'result', data: result })
        }
      } catch (error) {
        if (isAbort(error) || abort.signal.aborted) {
          console.info(`Research run ${config.runId} cancelled by the client; pending calls aborted.`)
        } else {
          console.error('Research run failed:', error)
          emit({ type: 'error', message: error instanceof Error ? error.message : 'The research run failed.' })
        }
      } finally {
        open = false
        clientSignal.removeEventListener('abort', onClientAbort)
        try {
          controller.close()
        } catch {
          // Already closed by a cancelled client.
        }
      }
    },
    cancel() {
      abort.abort()
    },
  })
}
