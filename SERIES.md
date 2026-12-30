# Blog Series Tracker

This file tracks multi-part blog series for `veeresh-blog`.
Each daily scheduled run reads this file + `public/blogs/manifest.json` to publish the next unpublished part in the active series. When all parts of a series are published, mark it `completed` and start the next `planned` series.

---

## Active Series

### Series 1: HTML Beginner to Pro (2026)
- **seriesSlug:** `html-beginner-to-pro-2026`
- **seriesTitle:** `HTML Beginner to Pro (2026)`
- **seriesTotal:** `7`
- **category:** `tech`
- **targetAudience:** Complete beginners starting from zero—learning modern HTML5, document structure, semantic markup, forms, accessibility, SEO metadata, and 2026 native HTML features with zero frameworks required.
- **status:** `completed` (Dec 24 – Dec 30, 2026 — All 7 parts published)

| Part | Status | Slug / Planned Topic |
| :--- | :--- | :--- |
| 1 | `published` | `html-beginner-to-pro-part-1-2026` — What Is HTML? How Browsers Read Web Pages, Document Structure & Your First Page |
| 2 | `published` | `html-beginner-to-pro-part-2-2026` — Essential HTML Tags: Headings, Paragraphs, Links, Lists, Images & File Paths |
| 3 | `published` | `html-beginner-to-pro-part-3-2026` — Semantic HTML5 Explained: Header, Nav, Main, Article, Section & Why Div Soup Hurts SEO |
| 4 | `published` | `html-beginner-to-pro-part-4-2026` — HTML Forms & Input Validation Explained: Controls, Native Constraints & Accessible UX |
| 5 | `published` | `html-beginner-to-pro-part-5-2026` — HTML Tables, Media & Embeds Explained: `<table>`, `<video>`, `<audio>`, `<picture>` & Responsive Images |
| 6 | `published` | `html-beginner-to-pro-part-6-2026` — HTML Head, Meta Tags & Technical SEO Explained: Open Graph, Canonical URLs, Favicons & Structured Data |
| 7 | `published` | `html-beginner-to-pro-part-7-2026` — Modern Native HTML in 2026: `<dialog>`, `popover`, `<details>`, `inert`, ARIA & Accessibility Best Practices |

### Priority Post for Dec 31, 2026 (User Requested)
- **Slug:** `blood-programming-language-ai-agents-guide-2026`
- **Title:** `Blood Programming Language Explained (2026): Why Anomaly & OpenCode's New Language for AI Coding Agents Is Going Viral`
- **Status:** `requested-for-dec-31` (User explicitly requested on Dec 30, 2026: write tomorrow's post on **Blood** (`https://github.com/anomalyco/blood`), the viral new open-source programming language from **Anomaly** (the team behind **OpenCode**, introduced by Kit Langton on Dec 22, 2026). Cover what Blood is, why AI coding agents love its ~0.2s incremental `blood check` / `blood test` feedback loop, `blood map` & `blood show` symbol discovery, compile-time ownership without a GC, WebAssembly compilation, explicit service effects / property-based testing / `verify` model checking, real CLI & syntax examples verified from `github.com/anomalyco/blood` docs, and honest pre-alpha caveats (not production-ready before 1.0). Remember: verify all syntax/commands against `github.com/anomalyco/blood` before writing, and NO line inside any fenced code block may start with `## `.)

### Queued Posts (Publish After Dec 31 Priority Post)
1. **Slug:** `build-full-html-series-capstone-website-2026`
   - **Title:** `Building a Complete Website Using All 7 Parts of HTML Beginner to Pro (Zero CSS, Pure HTML5): Full Code & How It Works`
   - **Status:** `queued` (Moved from Dec 31 to next available slot after Dec 31 AI coding post: build a real-world **Veeresh Studio** website using **100% pure HTML5 and ZERO CSS** combining all 7 parts of the HTML Beginner to Pro series. Remember: NO line inside any fenced code block may start with `## `.)
2. **Slug:** `prompt-engineering-for-developers-guide-2026`
   - **Title:** `Prompt Engineering for Developers in 2026: Structured Outputs, Reasoning Budgets & Production Patterns`
   - **Status:** `queued` (Removed from live site on Dec 28, 2026; saved in `.github/queued-posts/` — move `.md` back to `public/blogs/` and `.webp` to `public/images/`, update its `date`/`lastModified` to publish date, prepend to `public/blogs/manifest.json`, and regenerate sitemap/RSS.)

---

## Upcoming Series Queue (Planned)

### Next.js Beginner to Pro (2026)
- **seriesSlug:** `nextjs-beginner-to-pro-2026`
- **seriesTitle:** `Next.js Beginner to Pro (2026)`
- **seriesTotal:** `7`
- **category:** `tech`
- **targetAudience:** Complete Next.js beginners starting from zero—explained in plain JavaScript (`.js`/`.jsx`) with clear mental models and simple comparisons for anyone who has seen basic React.
- **status:** `planned`
- **Topics:**
  1. What Is Next.js? Why the Industry Uses It & Step-by-Step Setup Guide
  2. File-Based Routing, Nested Layouts, `Link`, `loading.js` & `error.js`
  3. Server Components vs Client Components: `'use client'`, Hydration & Bundle Size
  4. Data Fetching & Caching: Ditching `useEffect` Waterfalls, `Suspense` & `'use cache'`
  5. Forms, Server Actions & Route Handlers: Full-Stack Mutations Without Express
  6. Performance & SEO Built-In: `next/image`, `next/font`, Dynamic `metadata` & Sitemaps
  7. Production Next.js: Auth Checks, `proxy.js` (Middleware), Deployment & Common Mistakes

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
