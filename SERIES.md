# Blog Series Tracker

This file tracks multi-part blog series for `veeresh-blog`.
Each daily scheduled run reads this file + `public/blogs/manifest.json` to publish the next unpublished part in the active series. When all parts of a series are published, mark it `completed` and start the next `planned` series.

---

## Active Series

### Series 1: Next.js From Scratch for React Developers (2026)
- **seriesSlug:** `nextjs-for-react-developers-2026`
- **seriesTitle:** `Next.js From Scratch for React Developers (2026)`
- **seriesTotal:** `7`
- **category:** `tech`
- **targetAudience:** Complete Next.js beginners who already know basic React (components, props, state, hooks) and want everything explained with plain JavaScript (JSX) and side-by-side React comparisons.
- **status:** `active` (Starts Dec 24, 2026 — Next.js 16.5+ LTS, App Router, JavaScript)

| Part | Status | Planned Topic / Focus |
| :--- | :--- | :--- |
| 1 | `pending` | Why Next.js Exists: React vs Next.js 16, SSR vs CSR, SEO & Your First App Router Project (Plain JS) |
| 2 | `pending` | File-Based Routing, Layouts, `Link`, `loading.jsx` & `error.jsx` (Replacing React Router) |
| 3 | `pending` | Server Components vs Client Components: `'use client'`, Hydration & Keeping Bundle Sizes Tiny |
| 4 | `pending` | Data Fetching & Caching in Next.js 16: Ditching `useEffect` Waterfalls, `Suspense` & `'use cache'` |
| 5 | `pending` | Forms, Server Actions & Route Handlers: Full-Stack Mutations Without Setting Up Express |
| 6 | `pending` | Performance & SEO Built-In: `next/image`, `next/font`, Dynamic `metadata` & Sitemaps |
| 7 | `pending` | Production Next.js: Auth Checks, `proxy.js` (Middleware), Deployment & Top React-to-Next.js Mistakes |

---

## Upcoming Series Queue (Planned)

### Series 2: AI Engineering for Web Developers (2026)
- **seriesSlug:** `ai-engineering-web-devs-2026`
- **seriesTitle:** `AI Engineering for Web Developers (2026)`
- **seriesTotal:** `5`
- **category:** `tech`
- **status:** `planned`
- **Topics:**
  1. Structured Outputs vs Function Calling: Strict JSON Schemas, Tool Use & App Boundaries
  2. Prompt Caching & Context Engineering for Web Apps: Cutting LLM Latency & Token Bills
  3. Building Reliable Multi-Step AI Workflows in JavaScript (State, Retries & Guardrails)
  4. Testing & Evaluating AI Features in Production (Golden Datasets, Evals & LLM-as-a-Judge)
  5. AI Security for Web Developers: Stopping Prompt Injection, Data Leaks & Unsafe Tool Calls

### Series 3: Browser Internals & Zero-Dependency Web APIs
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

### Series 4: System Design & Backend Architecture for Web Developers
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
