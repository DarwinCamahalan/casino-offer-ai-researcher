# Casino Offer AI Researcher

An AI research agent that compares licensed online casino promotions in New Jersey, Michigan,
Pennsylvania and West Virginia. It finds licensed casinos your database does not track, collects
their current offers, and flags the offers that beat the ones you hold. Every run streams its
progress step by step: which state or casino is being researched, how many calls are in flight
against the concurrency limit, which batch is running, and every retry with its backoff.

The app has two run modes, and every screen says which one produced a result:

- **Demo**: replays a recorded sample run (`lib/data/mockResearchData.json`) through the same
  pipeline, with simulated latency and one simulated rate-limit error so the retry path is
  visible. No API key, no cost, and the offers are not live.
- **Live**: calls OpenAI (default `gpt-6.2-sol`) for each state and each casino, and compares the answers
  with the existing offers database. Needs `OPENAI_API_KEY`.

When no key is set the app starts in demo mode and the Live option is disabled with a note
on how to enable it.

---

## Screenshots

Choosing states, what to look for, and the run mode.

![Setting up a run](docs/screenshots/research-modes.jpg)

A run in progress: the running tally, the four pipeline steps with per-step and per-task timing,
the worker slots (calls in flight against the limit, current batch, queue) and the raw event stream.

![A run in progress](docs/screenshots/research-running.jpg)

The same view in the light theme, with one call backing off after a (simulated) 429.

![A run in progress, light theme](docs/screenshots/research-running-light.jpg)

Results: each comparison puts what you hold beside what the agent found, with the better offer
marked, filters by state, a better-only switch, search, and CSV or JSON export.

![Comparisons](docs/screenshots/results.jpg)

Run notes: limits of the run, how it was produced, and links to the state regulators.

![Notes and sources](docs/screenshots/results-sources.jpg)

Other screens: [overview](docs/screenshots/overview.jpg),
[overview, dark](docs/screenshots/overview-dark.jpg),
[new offers](docs/screenshots/new-offers.jpg),
[missing casinos](docs/screenshots/missing-casinos.jpg),
[offers index](docs/screenshots/offers.jpg),
[analytics](docs/screenshots/analytics.jpg),
[history](docs/screenshots/history.jpg).

---

## Quick start

Requires Node.js 18 or newer.

```bash
npm install
npm run dev            # http://localhost:3000
```

Open <http://localhost:3000/research>, pick states and press **Start research**. Without a key the
run is a demo; it takes about 10 to 15 seconds for all four states.

To enable live research:

```bash
cp .env.example .env.local
# edit .env.local and set OPENAI_API_KEY=sk-...
npm run dev            # restart so the server reads the key
```

Other scripts:

| Command | What it does |
| --- | --- |
| `npm run type-check` | `tsc --noEmit` |
| `npm run lint` | ESLint (`next/core-web-vitals`) |
| `npm run build` | Production build |
| `npm start` | Serve the production build |

### Environment variables

| Name | Default | Purpose |
| --- | --- | --- |
| `OPENAI_API_KEY` | unset | Enables live mode. Never sent to the browser. |
| `OPENAI_MODEL` | `gpt-6.2-sol` | Model used for research. |
| `RESEARCH_CONCURRENCY` | `3` | Calls in flight at once. |
| `RESEARCH_BATCH_SIZE` | `4` | Casinos per batch in the offer step. |
| `RESEARCH_MAX_CASINOS` | `12` | Cap on casinos researched per live run. |
| `XANO_API_URL` | project default | Existing offers database. |

---

## How a run works

A run is four steps. The server streams each change as one line of JSON
(`application/x-ndjson`), and the client folds the events into the live view.

1. **Read what you hold**: fetch the existing offers (Xano). If that fails after retries, the run
   carries on and every offer counts as new.
2. **Find licensed casinos**: one model call per state, run in parallel up to the concurrency
   limit. Casinos already found by earlier runs are excluded (the browser sends their websites).
3. **Collect current offers**: one call per casino (missing casinos first), split into batches of
   `RESEARCH_BATCH_SIZE`; each batch runs through a worker pool of `RESEARCH_CONCURRENCY`, with a
   pause between batches to stay under rate limits.
4. **Compare**: match discovered offers to held ones by normalised casino name and state, mark the
   better ones with a reason and confidence, and list offers not held at all.

Reliability details, all in `lib/research/`:

- **Retries with backoff**: transient failures (network errors, timeouts, 429, 5xx) are retried up
  to 2 times with exponential backoff and jitter (`concurrency.ts`); a bad key or bad request fails
  at once. Retries show in the task list, the worker slots and the event stream.
- **Idempotent tasks**: each task has a stable id (`research:NJ:borgata`); its result is memoised
  by id, so a retried task is never counted twice, and casinos are de-duplicated before research.
- **Partial failure**: a state or casino that still fails is marked failed and skipped; the run
  finishes with what it has. If every call in a step fails (for example an invalid key), the run
  stops with an error that says so.
- **Cancel**: the Cancel button aborts the fetch (`AbortController`). The server sees the closed
  connection, aborts in-flight OpenAI and Xano calls, and stops scheduling new ones. Nothing is saved.
- **Cache**: finished runs are cached in server memory for 10 minutes, keyed by mode, states, scope
  and the excluded casinos. Tick **Reuse a recent result** to be served from it. The cache lives in
  the server process and is empty after a restart.
- **Saved results**: every finished run is stored in the browser (`localStorage`) with its mode, and
  is listed under History. On a first visit the 19 recorded sample runs are loaded, marked as demo.

### Event stream

```jsonc
{"type":"run","config":{"mode":"demo","concurrency":3,"batchSize":4,"maxRetries":2,"cached":false, ...}}
{"type":"step","step":"discover","status":"running","total":4}
{"type":"task","step":"research","id":"research:NJ:...","label":"Borgata (NJ)","status":"retrying","attempt":2,"batch":1,"batches":4,"detail":"429 Too Many Requests. Retrying in 0.4s"}
{"type":"stats","stats":{"statesDone":4,"casinosFound":7,"offersCollected":12,"apiCalls":17,"retries":1, ...}}
{"type":"log","level":"info","message":"Batch 2/4: 4 casinos, up to 3 at a time."}
{"type":"result","data":{ /* ResearchResult */ }}
```

A run ends with exactly one `result` or `error` line, or with nothing if it was cancelled.

---

## API

| Route | Description |
| --- | --- |
| `POST /api/ai/research` | Starts a run and streams NDJSON events. Body: `states`, `include_casino_discovery`, `include_offer_research`, `mode` (`auto`, `demo`, `live`), `use_cache`, `exclude_casino_websites`. Asking for `live` without a key returns `400` with a message. |
| `GET /api/ai/status` | `{ liveAvailable, model, concurrency, batchSize, maxRetries, cacheMinutes }`. Never returns the key. |
| `GET /api/offers/existing` | Existing offers from Xano, normalised. |
| `GET`/`POST /api/scheduler/config` | Reads or sets an in-process `node-cron` schedule for unattended live runs. Only meaningful on a long-running server, not on serverless hosting. |

Try a demo run from the terminal:

```bash
curl -N -X POST http://localhost:3000/api/ai/research \
  -H 'content-type: application/json' \
  -d '{"states":["NJ","PA"],"mode":"demo"}'
```

---

## Project structure

```
app/
  api/ai/research/route.ts   NDJSON streaming endpoint
  api/ai/status/route.ts     live-mode availability and limits
  research, results, history, analytics, offers, page.tsx   pages (thin; render components)
components/
  research/   form, mode picker, live run view (steps, stats, worker slots, event log)
  results/    comparisons, new offers, missing casinos, notes and sources
  overview, analytics, history, offers, charts, layout, ui
lib/
  research/   pipeline: types, concurrency (pool, batches, retry), tasks, demo and live
              pipelines, cache, run stream (server) and progress reducer (client)
  services/   OpenAI research prompts, Xano client, comparison logic, scheduler
  hooks/      use-run-research (stream + cancel), use-research-status, use-research-form, ...
  storage/    localStorage history
  utils/      normalising saved runs, metrics, filters, CSV/JSON export, formatting
types/        shared TypeScript types
```

## Technology

Next.js 14 (App Router, Node runtime route handlers), React 18, TypeScript, Tailwind CSS,
Radix UI dialog, lucide-react icons, next-themes (light and dark), the OpenAI Node SDK, axios and
node-cron. Charts are hand-written SVG components.

---

## Limitations

- Live offers come from a language model, not from scraping the casino pages, so they can be
  incomplete or out of date. Check each one at the source before using it.
- The default Xano endpoint answered `404` when this build was tested (28 Dec 2026). Live runs
  still work, but every discovered offer then counts as new. Point `XANO_API_URL` at a working
  endpoint to get real comparisons.
- The recorded sample data is synthetic: its casino names, codes and amounts are illustrative.
- The server cache is per process; on serverless hosting each instance has its own.

## License

This project was created as part of a developer trial project. All rights reserved.
