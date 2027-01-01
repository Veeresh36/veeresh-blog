<div align="center">

<img src=".github/banner.svg" alt="Veeresh Bashetti — Engineering Blog" width="100%" />

<br />

[![Live Site](https://img.shields.io/badge/Live-veereshbashetti.com-0A66C2?style=for-the-badge&logo=googlechrome&logoColor=white)](https://www.veereshbashetti.com)
[![GitHub](https://img.shields.io/badge/Repo-Veeresh36%2Fveeresh--blog-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/Veeresh36/veeresh-blog)
[![React 19](https://img.shields.io/badge/React-19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![Vite SSG](https://img.shields.io/badge/Vite-SSG-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)

**[Explore the Blog](https://www.veereshbashetti.com/blog)** · **[Browse Series](https://www.veereshbashetti.com/series)** · **[RSS Feed](https://www.veereshbashetti.com/rss.xml)** · **[Sitemap](https://www.veereshbashetti.com/sitemap.xml)** · **[llms.txt](https://www.veereshbashetti.com/llms.txt)**

</div>

---

> [!NOTE]
> **Mission:** Zero-fluff, project-tested tutorials for developers — covering **Python, Django, React, SQL, HTML/CSS, and AI Engineering**, statically pre-rendered for instant loads and clean technical SEO.

## Publishing & Build Pipeline

Every merge to `main` automatically regenerates feeds, pre-renders static HTML + AMP pages, deploys to Vercel, and notifies subscribers:

```mermaid
flowchart LR
    A["Markdown Posts + SERIES.md"] --> B["generate-sitemap.js"]
    B --> C["sitemap.xml / rss.xml / llms.txt"]
    B --> D["vite-react-ssg build"]
    D --> E["generate-amp.mjs"]
    E --> F["Vercel Production + 308 Redirects"]
    A --> G["GitHub Actions Newsletter"]
```

---

## Featured Series & Flagship Guides

| Track | Status | Highlights | Link |
| :--- | :--- | :--- | :--- |
| **HTML Beginner to Pro (2026)** | Completed (7 Parts) | Document structure, semantic HTML5, forms, tables, SEO & native 2026 APIs | [Read Series](https://www.veereshbashetti.com/series/html-beginner-to-pro-2026) |
| **CSS Beginner to Pro (2027)** | Active (10 Parts) | Box model, Flexbox, Grid, Container Queries, `@layer` & animations | [Roadmap](SERIES.md) |
| **Developer Tools & AI** | Evergreen Guides | Prompt Engineering, 18 Free Websites, 15 SQL Queries, Chrome Extensions | [Browse Tech](https://www.veereshbashetti.com/category/tech) |

---

## Tech Stack

| Layer | Powered By |
| :--- | :--- |
| **Frontend & SSG** | React 19, Vite 8, `vite-react-ssg`, React Router v6 |
| **Styling** | Tailwind CSS v4 (`@tailwindcss/vite`) |
| **Markdown Pipeline** | `gray-matter`, `react-markdown`, `marked`, `remark-gfm`, `rehype-highlight` |
| **SEO & Discovery** | `react-helmet-async`, `generate-sitemap.js`, `generate-amp.mjs`, `llms.txt` |
| **Infra & Automation** | Vercel (`vercel.json`), Supabase, Vercel Analytics, GitHub Actions |

---

<details>
<summary><strong>Repository Structure</strong> — click to expand</summary>

```text
veeresh-blog/
├── .github/
│   ├── banner.svg           # Custom SVG hero banner
│   └── workflows/           # CI checks & automated new-post newsletter
├── api/                     # Vercel serverless API endpoints
├── public/
│   ├── blogs/               # Markdown articles & manifest.json
│   ├── robots.txt           # Crawler & AdSense rules
│   ├── rss.xml              # Auto-generated RSS feed (30 latest posts)
│   ├── sitemap.xml          # Auto-generated XML sitemap
│   └── llms.txt             # AI-friendly index of published guides
├── scripts/                 # Newsletter & utility scripts
├── src/
│   ├── components/          # Reusable UI & SEO head components
│   ├── pages/               # Home, Blog, Readblog, Series, Categories, About, Contact
│   ├── routees/             # Static & dynamic route definitions
│   └── utils/               # Series & content helpers
├── generate-sitemap.js      # Builds sitemap.xml, rss.xml, and llms.txt
├── generate-amp.mjs         # Generates AMP pages for indexable posts
├── SERIES.md                # Editorial roadmap & active series tracker
├── CHANGES-ADSENSE-FIX.md   # Niche & AdSense SEO documentation
└── vercel.json              # Permanent 301/308 redirects & security headers
```

</details>

<details>
<summary><strong>Local Development & Build Commands</strong> — click to expand</summary>

```bash
npm install                  # Install dependencies
npm run dev                  # Start Vite dev server
npm run generate:sitemap     # Rebuild sitemap.xml, rss.xml, and llms.txt
npm run build                # Full production SSG + AMP build
npm run lint                 # Run ESLint
```

</details>

---

<div align="center">
  Crafted by <a href="https://www.veereshbashetti.com/about">Veeresh Bashetti</a> · Built for speed, clarity, and searchability.
</div>
