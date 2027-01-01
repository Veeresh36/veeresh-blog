<div align="center">

# Veeresh Bashetti — Engineering Blog

**Practical Python, Django, React, SQL, HTML/CSS & AI Engineering Guides**

[![Live Website](https://img.shields.io/badge/Live-veereshbashetti.com-0A66C2?style=for-the-badge&logo=googlechrome&logoColor=white)](https://www.veereshbashetti.com)
[![React 19](https://img.shields.io/badge/React-19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![Vite SSG](https://img.shields.io/badge/Vite-SSG-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Deployed on Vercel](https://img.shields.io/badge/Vercel-Deployed-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://vercel.com/)

[Website](https://www.veereshbashetti.com) · [All Articles](https://www.veereshbashetti.com/blog) · [Series](https://www.veereshbashetti.com/series) · [RSS Feed](https://www.veereshbashetti.com/rss.xml) · [Sitemap](https://www.veereshbashetti.com/sitemap.xml)

</div>

---

## Overview

Source repository for **[veereshbashetti.com](https://www.veereshbashetti.com)** — a statically generated developer blog focused on project-tested tutorials, beginner-to-pro series, and practical web engineering guides.

Every post is authored in Markdown, pre-rendered at build time with `vite-react-ssg`, and paired with automated sitemap, RSS, `llms.txt`, AMP, and newsletter workflows.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Framework & SSG** | React 19, Vite 8, `vite-react-ssg`, React Router v6 |
| **Styling** | Tailwind CSS v4 (`@tailwindcss/vite`) |
| **Content & Markdown** | `gray-matter`, `react-markdown`, `marked`, `remark-gfm`, `rehype-highlight` |
| **SEO & Feeds** | `react-helmet-async`, custom `generate-sitemap.js` (`sitemap.xml`, `rss.xml`, `llms.txt`), `generate-amp.mjs` |
| **Backend & Analytics** | Vercel Serverless Functions (`api/`), Supabase, Vercel Analytics |
| **Automation** | GitHub Actions (`.github/workflows/`) for CI & new-post newsletters |

---

## Repository Structure

```text
veeresh-blog/
├── .github/workflows/       # CI checks & automated newsletter workflows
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
└── vercel.json              # Permanent 301/308 redirects & security headers
```

---

## Editorial & Series Workflow

Multi-part series and upcoming posts are tracked in **[SERIES.md](SERIES.md)** alongside `public/blogs/manifest.json`:

- **Completed:** *HTML Beginner to Pro (2026)* (7 parts)
- **Active:** *CSS Beginner to Pro (2027)* (10 parts)
- **Planned:** *Next.js Beginner to Pro*, *AI Engineering for Web Developers*, *Browser Internals*, *System Design*

When new posts are merged to `main`, GitHub Actions (`.github/workflows/newsletter-on-new-post.yml`) and Vercel handle feed updates and deployment automatically.

---

## Local Development

```bash
# 1. Install dependencies
npm install

# 2. Start local dev server
npm run dev

# 3. Regenerate sitemap, RSS, and llms.txt
npm run generate:sitemap

# 4. Full production SSG + AMP build
npm run build

# 5. Lint codebase
npm run lint
```

---

## SEO & Maintenance

- **Redirects & Headers:** Managed in [vercel.json](vercel.json) (`non-www` → `www`, legacy category/review redirects, security headers).
- **Niche & AdSense Configuration:** Documented in [CHANGES-ADSENSE-FIX.md](CHANGES-ADSENSE-FIX.md) (`noindex` rules for off-niche posts, indexable `tech` and `career` categories).

---

<div align="center">
  Built and maintained by <a href="https://www.veereshbashetti.com/about">Veeresh Bashetti</a>
</div>
