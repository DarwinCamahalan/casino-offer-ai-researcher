/**
 * POST /api/ai/research
 * Runs a research pass and streams its progress as newline-delimited JSON
 * (application/x-ndjson): one event per line, ending with a `result` or `error`.
 * Body: ResearchRequest plus `mode` ('auto' | 'demo' | 'live') and `use_cache`.
 * Aborting the request (closing the connection) cancels the run.
 */

import { NextRequest, NextResponse } from 'next/server'
import { resolveMode, startRunStream } from '@/lib/research/run'
import type { RequestedMode } from '@/lib/research/types'
import { US_STATES, type ResearchRequest, type USState } from '@/types'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 300

type Body = Partial<ResearchRequest> & { mode?: RequestedMode }

const fail = (status: number, error: string, message: string) => NextResponse.json({ success: false, error: { error, message } }, { status })

export async function POST(request: NextRequest) {
  let body: Body
  try {
    body = (await request.json()) as Body
  } catch {
    return fail(400, 'Bad Request', 'The request body must be JSON.')
  }

  const states = (Array.isArray(body.states) ? body.states : US_STATES).filter((s): s is USState => US_STATES.includes(s as USState))
  if (states.length === 0) return fail(400, 'Bad Request', 'Choose at least one of NJ, MI, PA or WV.')

  const resolved = resolveMode(body.mode)
  if ('error' in resolved) return fail(400, 'Live mode unavailable', resolved.error)

  const stream = startRunStream({ ...body, states }, resolved.mode, request.signal)
  return new Response(stream, {
    headers: {
      'Content-Type': 'application/x-ndjson; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      'X-Accel-Buffering': 'no',
      'X-Research-Mode': resolved.mode,
    },
  })
}
