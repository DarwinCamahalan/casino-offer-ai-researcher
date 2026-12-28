/**
 * GET /api/ai/status
 * Tells the client whether live research is possible (an OpenAI key is set),
 * and with which model and limits. Never returns the key itself.
 */

import { NextResponse } from 'next/server'
import { BATCH_SIZE, CONCURRENCY, MAX_RETRIES } from '@/lib/research/run'
import { CACHE_TTL_MINUTES } from '@/lib/research/cache'
import { hasOpenAIKey, RESEARCH_MODEL } from '@/lib/services/aiResearchService'

export const dynamic = 'force-dynamic'

export function GET() {
  return NextResponse.json({
    liveAvailable: hasOpenAIKey(),
    model: RESEARCH_MODEL,
    concurrency: CONCURRENCY,
    batchSize: BATCH_SIZE,
    maxRetries: MAX_RETRIES,
    cacheMinutes: CACHE_TTL_MINUTES,
  })
}
