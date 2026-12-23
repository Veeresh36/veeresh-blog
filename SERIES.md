# Blog Series Tracker

This file tracks multi-part blog series for `veeresh-blog`.
Each daily scheduled run reads this file + `public/blogs/manifest.json` to publish the next unpublished part in the active series. When all parts of a series are published, mark it `completed` and start the next `planned` series.

---

## Active Series

### Series 1: AI Engineering for Web Developers (2026)
- **seriesSlug:** `ai-engineering-web-devs-2026`
- **seriesTitle:** `AI Engineering for Web Developers (2026)`
- **seriesTotal:** `5`
- **category:** `tech`
- **status:** `active` (Starts Dec 24, 2026)

| Part | Status | Planned Topic / Focus |
| :--- | :--- | :--- |
| 1 | `pending` | Structured Outputs vs Function Calling: Strict JSON Schemas, Tool Use & App Boundaries |
| 2 | `pending` | Prompt Caching & Context Engineering for Web Apps: Cutting LLM Latency & Token Bills |
| 3 | `pending` | Building Reliable Multi-Step AI Workflows in JavaScript (State, Retries & Guardrails) |
| 4 | `pending` | Testing & Evaluating AI Features in Production (Golden Datasets, Evals & LLM-as-a-Judge) |
| 5 | `pending` | AI Security for Web Developers: Stopping Prompt Injection, Data Leaks & Unsafe Tool Calls |

---

## Upcoming Series Queue (Planned)

### Series 2: Browser Internals & Zero-Dependency Web APIs
- **seriesSlug:** `browser-internals-web-apis-2026`
- **seriesTitle:** `Browser Internals & Zero-Dependency Web APIs`
- **seriesTotal:** `5`
- **category:** `tech`
- **status:** `planned`
- **Topics:**
  1. Service Workers, Cache Storage & Background Sync in 2026
  2. Web Workers, SharedArrayBuffer & Off-Main-Thread Compute
  3. WebAuthn & Passkeys Under the Hood: Passwordless Auth for Web Apps
  4. Modern Browser DevTools: Memory Leaks, Flamegraphs & Network Waterfall Debugging
  5. WebAssembly (WASM) in 2026: When It Beats JavaScript & How to Ship It

### Series 3: System Design & Backend Architecture for Web Developers
- **seriesSlug:** `system-design-web-devs-2026`
- **seriesTitle:** `System Design & Backend Architecture for Web Developers`
- **seriesTotal:** `5`
- **category:** `tech`
- **status:** `planned`
- **Topics:**
  1. Database Indexing, Query Plans (EXPLAIN ANALYZE) & N+1 Fixes in PostgreSQL/MySQL
  2. Caching Strategies That Don't Break: Redis, HTTP Cache-Control & Stale-While-Revalidate
  3. Rate Limiting, Idempotency Keys & Webhook Reliability in Production APIs
  4. Background Jobs, Queues & Dead-Letter Handling Without Over-Engineering
  5. Observability for Web Apps: Structured Logging, OpenTelemetry & Error Budgets
