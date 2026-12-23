---
title: "Next.js Beginner to Pro (Part 1): Why Next.js Exists, SSR vs CSR & Your First App in Plain JavaScript"
slug: "nextjs-beginner-to-pro-part-1-2026"
description: "Start learning Next.js from total scratch in plain JavaScript. Understand why Next.js exists, how Server-Side Rendering (SSR) beats plain React SPAs for SEO and speed, and build your first App Router project."
excerpt: "If you are starting Next.js from zero—or you already know basic React and wonder why everyone recommends Next.js—this first part of the Beginner to Pro series explains everything clearly without TypeScript bloat or confusing jargon."
author: "Veeresh Bashetti"
date: "2026-12-23"
lastModified: "2026-12-23"
category: "tech"
tag: "react"
emoji: "⚡"
gradient: "from-[#0B0D10] to-[#3B2F0B]"
readingTime: "14 min read"
meta: "14 min read · 23 December 2026 · Next.js Beginner to Pro (Part 1 of 7) · Plain JavaScript"
featured: true
image: "https://www.veereshbashetti.com/images/nextjs-beginner-to-pro-part-1-2026.webp"
imageAlt: "Next.js Beginner to Pro Part 1 of 7 thumbnail featuring Veeresh Bashetti, create-next-app --js, App Router, and SSR"
authorUrl: "https://www.veereshbashetti.com/about"
canonicalUrl: "https://www.veereshbashetti.com/blog/nextjs-beginner-to-pro-part-1-2026"

seriesTitle: "Next.js Beginner to Pro (2026)"
seriesSlug: "nextjs-beginner-to-pro-2026"
seriesPart: 1
seriesTotal: 7

tags:
  - Next.js
  - React
  - JavaScript
  - Web Development
  - App Router
  - SSR
  - SEO
  - Beginner Guide
  - 2026

seo:
  title: "Next.js Beginner to Pro (Part 1): Setup & Why It Exists"
  description: "Learn Next.js from scratch in plain JavaScript. Understand React vs Next.js, Client-Side vs Server-Side Rendering, App Router folder structure, and your first page."
  focusKeyword: "learn nextjs from scratch"
  keywords:
    - learn nextjs from scratch
    - nextjs beginner to pro
    - nextjs vs react for beginners
    - create next app javascript
    - nextjs app router explained
    - server side rendering vs client side rendering
    - nextjs folder structure app page layout
    - nextjs tutorial plain javascript
  robots: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"
  canonical: "https://www.veereshbashetti.com/blog/nextjs-beginner-to-pro-part-1-2026"
  locale: "en_IN"
  inLanguage: "en_IN"
  articleSection: "Technology"
  publishedTime: "2026-12-23T15:30:00+05:30"
  modifiedTime: "2026-12-23T15:30:00+05:30"
  og:
    type: "article"
    siteName: "Veeresh Bashetti"
    title: "Next.js Beginner to Pro (Part 1): Why Next.js Exists, SSR vs CSR & Your First App"
    description: "Start Next.js from zero in plain JavaScript. See how Next.js solves plain React's SEO and loading problems and set up your first App Router project."
    image: "https://www.veereshbashetti.com/images/nextjs-beginner-to-pro-part-1-2026.webp"
    imageAlt: "Next.js Beginner to Pro Part 1 — Guide by Veeresh Bashetti"
    url: "https://www.veereshbashetti.com/blog/nextjs-beginner-to-pro-part-1-2026"
  twitter:
    card: "summary_large_image"
    title: "Next.js Beginner to Pro (Part 1): Why Next.js Exists & Setup"
    description: "Complete beginner's start to Next.js in plain JavaScript—no TypeScript required. Understand SSR vs CSR, App Router, and build your first page."
    image: "https://www.veereshbashetti.com/images/nextjs-beginner-to-pro-part-1-2026.webp"
    imageAlt: "Next.js Beginner to Pro Part 1 — Guide by Veeresh Bashetti"
  schema:
    types:
      - Article
      - FAQPage
      - BreadcrumbList
    articleType: "TechArticle"
    about:
      - "Next.js"
      - "React"
      - "JavaScript"
      - "Web Development"
      - "Server-Side Rendering"

takeaways:
  - "Next.js is a full-stack React framework: React handles your UI components, while Next.js gives you routing, server rendering, SEO, image optimization, and backend APIs out of the box."
  - "A plain React app (Vite) sends an empty HTML shell and renders in the user's browser (Client-Side Rendering). Next.js sends real, ready-to-read HTML from the server (Server-Side Rendering), which makes Google SEO and first-load speed dramatically better."
  - "You do NOT need TypeScript to learn or ship Next.js—running `npx create-next-app@latest my-app --js` creates a clean, modern plain JavaScript App Router project."
  - "Inside the `app/` folder, `page.js` defines the UI for a URL (like `/`), and `layout.js` wraps pages with shared UI like your navbar and footer."

faqs:
  - q: "Do I need to know React before learning Next.js?"
    a: "Knowing basic React—how components, JSX, props, and `useState` work—makes Next.js much faster to pick up, because Next.js uses React for its UI. However, even if you are a beginner who only knows HTML, CSS, and JavaScript, this series explains every React and Next.js concept step by step."
  - q: "Is Next.js a replacement for React?"
    a: "No. Next.js is built on top of React. Think of React as the engine (for building UI components) and Next.js as the complete car (adding routing, server rendering, caching, image optimization, and backend endpoints)."
  - q: "Can I use Next.js with plain JavaScript instead of TypeScript?"
    a: "Yes! While TypeScript is the default prompt option in `create-next-app`, you can pass `--js` (or choose No to TypeScript in the CLI prompt) to build your entire Next.js app using `.js` and `.jsx` files."
  - q: "What is the difference between App Router and Pages Router in Next.js?"
    a: "The App Router (`app/` directory) is the modern standard in Next.js. It supports React Server Components, nested layouts, streaming, and Server Actions. The older Pages Router (`pages/` directory) is legacy and only maintained for backward compatibility. Always start new projects with the App Router."
  - q: "Why is Next.js better for SEO than a plain React app?"
    a: "A standard client-rendered React app sends an almost empty `<div id=\"root\"></div>` HTML file and waits for JavaScript to download and build the page. Next.js renders full HTML on the server before sending it to the browser, so search engine crawlers and social media previews see your actual headings, text, and meta tags immediately."
---

If you want to build real-world websites, dashboards, or full-stack web apps in 2026, you have probably heard one name everywhere: **Next.js**.

Maybe you are starting from zero and wondering what Next.js even does. Or maybe you already know a bit of React and are confused about why you need *another* tool when Vite + React already works on your laptop.

Welcome to **Part 1** of the **Next.js Beginner to Pro** series. Over 7 parts, we are going to go from your very first command in the terminal all the way to production-ready, full-stack Next.js apps—using **plain JavaScript (`.js` / `.jsx`)** with zero unnecessary complexity.

---

## 1. What Is Next.js (And Why Not Just Use HTML or Plain React)?

Let's start with the simplest possible mental model.

- **HTML + CSS + JS:** Great for small static pages, painful when your site grows to 20+ pages with shared navbars, dynamic data, and user logins.
- **React (e.g., Vite + React):** Amazing for building reusable UI components (`<Navbar />`, `<ProductCard />`, `<Modal />`) and interactive state. **But React by itself is only a UI library.** It does not include a router, a backend server, image optimization, or SEO-friendly server rendering.

When you build a production app with plain React, you immediately have to glue together 5–6 separate libraries yourself: React Router for pages, React Helmet for `<title>` tags, Express or a separate backend for APIs, plus custom code splitting.

**Next.js is a framework built on top of React** that gives you all of those missing pieces in one cohesive package:

| Feature | Plain React (Vite SPA) | Next.js (App Router) |
| :--- | :--- | :--- |
| **UI Components** | React (JSX) | React (JSX) — exact same syntax |
| **Routing / URLs** | Install `react-router-dom` & configure manually | Built-in! Create a folder inside `app/` |
| **Initial HTML sent to browser** | Empty `<div id="root"></div>` | Full, pre-rendered HTML ready to read |
| **Google SEO & Social Previews** | Hard (crawlers wait for JS) | Built-in Metadata API + Server HTML |
| **Backend / API Endpoints** | Need a separate Express/Django server | Built-in Route Handlers & Server Actions |
| **Image & Font Optimization** | Manual setup | Built-in (`next/image`, `next/font`) |
| **Bundler** | Rollup / Vite | Turbopack (ultra-fast Rust bundler) |

> **For React-knowing buddies:** Everything you already know about components, JSX, props, and hooks (`useState`, `useEffect`) still works in Next.js. You are not throwing React away—you are giving React superpowers.

---

## 2. The Core Difference: CSR vs. SSR (Visualized)

To understand *why* Next.js exists, look at what happens when a user visits `https://example.com/products`:

### Plain React: Client-Side Rendering (CSR)
```
1. Browser asks server for /products
2. Server sends:  <html><body><div id="root"></div><script src="bundle.js"></script></body></html>
                  (Screen is BLANK white while bundle.js downloads!)
3. Browser downloads & runs 300KB+ of JavaScript
4. React fetches API data in useEffect() -> shows loading spinner
5. Page finally appears!
```

### Next.js: Server-Side Rendering (SSR) & Pre-rendering
```
1. Browser asks server for /products
2. Next.js server fetches data & renders the React component into real HTML
3. Server sends:  <html><body><h1>All Products</h1><div>...</div></body></html>
                  (User sees the content IMMEDIATELY!)
4. Browser attaches small JavaScript for interactive buttons (Hydration)
```

That single difference explains why Next.js dominates blogs, e-commerce stores, SaaS landing pages, and dashboards:
1. **Faster First Paint:** Users on slow 4G mobile connections see content immediately instead of staring at a blank white screen.
2. **Better Core Web Vitals:** Your Largest Contentful Paint (LCP) drops dramatically (check out our [Core Web Vitals guide](/blog/core-web-vitals-guide-2026-inp-lcp-cls) if you want to go deeper on LCP and INP).
3. **Effortless SEO:** Googlebot, WhatsApp, LinkedIn, and Twitter link previews see the real HTML title, description, and content right away.

---

## 3. Setting Up Your First Next.js Project (Plain JavaScript)

Make sure you have **Node.js (v20 or v22+)** installed on your machine. Check by running:

```bash
node -v
```

Now, let's create a brand-new Next.js project in **plain JavaScript** using the official CLI:

```bash
npx create-next-app@latest my-first-nextjs --js
```

When the CLI asks you a few quick setup questions, choose:
- **Would you like to use Tailwind CSS?** &rarr; **Yes** (makes styling effortless)
- **Would you like your code inside a `src/` directory?** &rarr; **No** (keeps the folder tree super clean while learning)
- **Would you like to use App Router? (recommended)** &rarr; **Yes**
- **Would you like to customize the import alias (`@/*`)?** &rarr; **No**

Then move into the folder and start the development server:

```bash
cd my-first-nextjs
npm run dev
```

Open `http://localhost:3000` in your browser. Your Next.js app is live—powered by **Turbopack**, which hot-reloads edits in milliseconds.

---

## 4. Understanding Every File Inside Your New Project

If you open `my-first-nextjs` in VS Code or Cursor, you will see a clean structure like this:

```text
my-first-nextjs/
├── app/
│   ├── favicon.ico
│   ├── globals.css      # Global CSS & Tailwind setup
│   ├── layout.js        # Root HTML shell (wraps every page)
│   └── page.js          # Home page (renders at "/")
├── public/              # Static files: images, logos, robots.txt
├── next.config.mjs      # Next.js configuration file
└── package.json         # Dependencies & scripts (dev, build, start)
```

Let's inspect the two most important files in `app/`.

### 1. `app/layout.js` (Your App's Outer Shell)
In a plain Vite + React app, you had an `index.html` file with `<head>` and `<div id="root"></div>`. In Next.js App Router, **`app/layout.js` replaces `index.html`** and wraps every single page in your app:

```jsx
// app/layout.js
import "./globals.css";

export const metadata = {
  title: "My First Next.js App",
  description: "Built while learning Next.js from scratch!",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-zinc-950 text-zinc-100 antialiased">
        <header className="border-b border-zinc-800 px-6 py-4">
          <nav className="max-w-4xl mx-auto flex justify-between items-center">
            <span className="font-bold text-yellow-400">MySite</span>
            <span className="text-sm text-zinc-400">Built with Next.js</span>
          </nav>
        </header>

        {/* Every page.js renders right here inside {children} */}
        <main className="max-w-4xl mx-auto px-6 py-10">
          {children}
        </main>
      </body>
    </html>
  );
}
```

Look at two neat things happening here:
1. **`export const metadata`:** Next.js automatically turns this object into `<title>` and `<meta name="description">` tags in your HTML `<head>`. No third-party library required!
2. **`{children}`:** Whenever a user visits `/`, `/about`, or `/contact`, Next.js keeps this `RootLayout` mounted and swaps only `{children}` with the matching `page.js`.

### 2. `app/page.js` (Your Homepage at `/`)
Open `app/page.js` and replace its contents with a clean component:

```jsx
// app/page.js
export default function HomePage() {
  const skills = [
    "File-based Routing",
    "Server Rendering (SSR)",
    "Built-in SEO Metadata",
    "Zero-Config Bundling",
  ];

  return (
    <section className="space-y-6">
      <span className="inline-block rounded-full bg-yellow-400/10 border border-yellow-400/30 px-3 py-1 text-xs font-semibold text-yellow-400">
        Part 1 Complete
      </span>

      <h1 className="text-4xl font-bold tracking-tight">
        Welcome to My First Next.js App
      </h1>

      <p className="text-zinc-400 leading-relaxed">
        This page was rendered on the server by Next.js and sent to the browser
        as clean HTML.
      </p>

      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
        {skills.map((skill) => (
          <li
            key={skill}
            className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 text-sm font-medium"
          >
            ✅ {skill}
          </li>
        ))}
      </ul>
    </section>
  );
}
```

Save the file and look at `http://localhost:3000`. Right-click the page and click **"View Page Source"**—you will see your actual `<h1>Welcome to My First Next.js App</h1>` and all 4 `<li>` items right inside the raw HTML!

---

## 5. Three Beginner Traps to Avoid on Day 1

When developers first try Next.js, these three small misunderstandings cause 90% of early confusion:

1. **Naming a page file `home.js` instead of `page.js`:**
   In Next.js App Router, only a file named **`page.js`** (or `page.jsx`) becomes a public webpage. Putting `about.js` inside `app/about/` won't work—it must be `app/about/page.js`.
2. **Trying to use `useState` inside `app/page.js` right away:**
   By default, every component inside `app/` is a **Server Component** (it runs on the server, not in the browser). If you try to use `useState` or `onClick` directly without marking the file `'use client'`, Next.js will throw an error. We will master Server vs. Client Components in **Part 3**!
3. **Mixing up old tutorials (`pages/` folder) with modern Next.js (`app/` folder):**
   If you watch a 2022 tutorial that mentions `pages/index.js` or `getServerSideProps`, close that tab. Everything modern uses the **`app/`** folder (App Router).

---

## 6. What's Next in Part 2?

You now know *why* Next.js exists, how Server-Side Rendering differs from plain React, and how `app/layout.js` + `app/page.js` work together.

In **Part 2**, we will dive into **File-Based Routing, Nested Layouts, `<Link>`, `loading.js`, and `error.js`**—and see how Next.js completely replaces `react-router-dom` with simple folders.

---

## Related Guides on Veeresh's Blog

- [Frontend Developer Roadmap 2026: Learn in This Exact Order](/blog/frontend-developer-roadmap-2026-learn-in-this-order)
- [React State: 12 Things Every Developer Should Know](/blog/react-state-12-things-every-developer-should-know)
- [12 Ways to Build Faster React Apps](/blog/12-ways-to-build-faster-react-apps)
- [Core Web Vitals in 2026: The Complete INP, LCP & CLS Optimization Guide](/blog/core-web-vitals-guide-2026-inp-lcp-cls)
- [Edge vs Serverless vs VPS in 2026: Where Should You Host Web Apps?](/blog/edge-vs-serverless-vs-vps-hosting-2026)
