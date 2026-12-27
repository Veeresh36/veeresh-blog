import { useState, useEffect, useRef, useCallback, useMemo, memo, useSyncExternalStore } from "react";
import { useParams, Link, useLoaderData } from "react-router-dom";
import { Head } from "vite-react-ssg";
import { parseFrontmatter as sharedParseFrontmatter } from "../utils/blogData.js";
import { hasConsent } from "../pages/CookieBanner";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import NotFound from "./NotFound";
import NewsletterSubscribe from "../components/NewsletterSubscribe.jsx";
import SeriesBox from "../components/SeriesBox.jsx";
import InteractiveCodeBlock from "../components/InteractiveCodeBlock.jsx";

// ═══════════════════════════════════════════════
// CONFIG
// ═══════════════════════════════════════════════

const SITE = {
  name: "Veeresh Bashetti",
  tagline: "Writer & Curator",
  pinterestUrl: "https://in.pinterest.com/veereshbbashetti/",
  email: "veeresh.b.bashetti@gmail.com",
  baseUrl: "https://www.veereshbashetti.com",
  locale: "en_IN",
};

const BASE_URL = "https://www.veereshbashetti.com"; // match sitemap — use www consistently

// TODO: update these to match your real GitHub repo path/branch and profile URLs
const AUTHOR_SOCIALS = {
  github: "https://github.com/Veeresh36",
  linkedin: "https://www.linkedin.com/in/veeresh-bashetti",
  pinterest: SITE.pinterestUrl,
};

const TOC_EMOJIS = ["📌", "💡", "📊", "🔥", "🧠", "✨", "🚀", "🎯", "📝", "⚡"];
const REACTIONS = ["❤️", "🔥", "💡", "🤔"];
const REACTION_LABELS = { "❤️": "Love", "🔥": "Fire", "💡": "Insightful", "🤔": "Thoughtful" };

// ═══════════════════════════════════════════════
// GOOGLE ADSENSE CONFIG
// ═══════════════════════════════════════════════

const ADSENSE_CLIENT = "ca-pub-1349373945527283";

const AD_SLOTS = {
  inArticle: "1507061897",
  sidebar: "1507061897",
  headerBanner: "1507061897",
  footerBanner: "1507061897",
};

// ═══════════════════════════════════════════════
// UTILITIES
// ═══════════════════════════════════════════════

function buildTOC(md) {
  const lines = md.split("\n");
  const headings = [];
  let inFence = false;
  for (const l of lines) {
    if (/^\s*```/.test(l)) {
      inFence = !inFence;
      continue;
    }
    if (!inFence && /^## /.test(l)) {
      headings.push(l);
    }
  }
  return headings.map((l, i) => {
    const raw = l.replace(/^## /, "").trim();
    const label = raw.replace(/`/g, "");
    const id = raw.toLowerCase().replace(/[^\w\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-").trim();
    return { id, label, emoji: TOC_EMOJIS[i % TOC_EMOJIS.length] };
  });
}

function slugToId(text) {
  return String(text).toLowerCase().replace(/[^\w\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-").trim();
}

function formatDateShort(d) {
  if (!d) return "";
  try {
    return new Date(d).toLocaleDateString("en-IN", { year: "numeric", month: "short", day: "numeric" });
  } catch { return d; }
}

function estimateReadTime(text) {
  const words = text.trim().split(/\s+/).length;
  return Math.max(1, Math.round(words / 238));
}

function normalizeTags(tags) {
  if (!Array.isArray(tags)) return [];
  return tags
    .map(t => {
      if (typeof t === "string") return t.trim();
      if (t && typeof t === "object") {
        const key = Object.keys(t)[0];
        return key ? String(key).trim() : null;
      }
      return null;
    })
    .filter(Boolean);
}

function flattenNode(node) {
  if (node === null || node === undefined) return "";
  if (typeof node === "string") return node;
  if (typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(flattenNode).join("");
  if (node?.props?.children !== undefined) return flattenNode(node.props.children);
  return "";
}

// Split markdown into [intro, ...sections] at every "## " heading.
// Safer than splitting on blank lines (never cuts through a code fence).
function splitSections(md) {
  const parts = md.split(/\n(?=## )/);
  if (parts[0].startsWith("## ")) return ["", ...parts];
  return parts;
}

// CTA can be a nested `cta:` object or flat ctaTitle/ctaText/ctaHref/ctaLabel keys
// (flat keys are safest if your frontmatter parser doesn't do nested maps).
function getCta(fm) {
  if (fm.cta && typeof fm.cta === "object" && fm.cta.href) return fm.cta;
  if (fm.ctaHref && fm.ctaTitle) return { title: fm.ctaTitle, text: fm.ctaText, href: fm.ctaHref, label: fm.ctaLabel };
  return null;
}

// ── Marketplace link detection ──────────────────────────────
const AFFILIATE_PLATFORMS = {
  amazon: { match: /amazon\.[a-z.]+|amzn\.to|amzn\.in/i, label: "Amazon", color: "#FF9900", bg: "#FFF6E5", icon: "📦" },
  flipkart: { match: /flipkart\.com|fkrt\.(it|co|cc)/i, label: "Flipkart", color: "#2874F0", bg: "#EAF1FF", icon: "🛍️" },
  myntra: { match: /myntra\.com/i, label: "Myntra", color: "#FF3F6C", bg: "#FFEFF3", icon: "👗" },
  meesho: { match: /meesho\.com|meesho\.onelink\.me/i, label: "Meesho", color: "#9F2089", bg: "#FBEEFA", icon: "🧺" },
};

function getPlatform(href = "") {
  for (const key in AFFILIATE_PLATFORMS) {
    if (AFFILIATE_PLATFORMS[key].match.test(href)) return { key, ...AFFILIATE_PLATFORMS[key] };
  }
  return { key: "default", label: "View", color: "#1A1612", bg: "#F0EBE3", icon: "🔗" };
}

function isAffiliateLink(href = "") {
  return Object.values(AFFILIATE_PLATFORMS).some(p => p.match.test(href));
}

// ═══════════════════════════════════════════════
// HOOKS
// ═══════════════════════════════════════════════

function useReadingProgress() {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    let rafId = null;
    const onScroll = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = null;
        const doc = document.documentElement;
        const total = doc.scrollHeight - doc.clientHeight;
        const next = total > 0 ? Math.round((doc.scrollTop / total) * 100) : 0;
        setProgress(prev => (prev === next ? prev : next));
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);
  return progress;
}

function useActiveTOC(tocItems) {
  const [activeId, setActiveId] = useState(tocItems[0]?.id || "");
  const [sectionProgress, setSectionProgress] = useState({});

  useEffect(() => {
    if (!tocItems.length) return;

    let rafId = null;
    const calc = () => {
      const ids = tocItems.map(t => t.id);

      // Anchor the final section's end to the article itself, not the whole page
      const articleEl = document.querySelector(".prose");
      const articleBottom = articleEl
        ? articleEl.getBoundingClientRect().bottom + window.scrollY
        : document.documentElement.scrollHeight;

      const cursor = window.scrollY + window.innerHeight * 0.2;
      const result = {};
      let currentActive = ids[0] || "";

      ids.forEach((id, i) => {
        const el = document.getElementById(id);
        if (!el) return;
        const next = i < ids.length - 1 ? document.getElementById(ids[i + 1]) : null;
        const top = el.getBoundingClientRect().top + window.scrollY;
        const bottom = next
          ? next.getBoundingClientRect().top + window.scrollY
          : articleBottom;
        const span = bottom - top;
        const scrolled = cursor - top;
        result[id] = span > 0 ? Math.round(Math.min(100, Math.max(0, (scrolled / span) * 100))) : 0;
        if (top <= cursor) {
          currentActive = id;
        }
      });

      setActiveId(prev => (prev === currentActive ? prev : currentActive));
      setSectionProgress(prev => {
        const prevKeys = Object.keys(prev);
        const nextKeys = Object.keys(result);
        if (prevKeys.length === nextKeys.length && nextKeys.every(k => prev[k] === result[k])) {
          return prev;
        }
        return result;
      });
    };

    const onScroll = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = null;
        calc();
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    calc();
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [tocItems]);

  return { activeId, sectionProgress };
}

const subscribeTheme = (cb) => {
  window.addEventListener("storage", cb);
  window.addEventListener("blog-theme-change", cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener("blog-theme-change", cb);
  };
};

function useDarkMode() {
  const dark = useSyncExternalStore(
    subscribeTheme,
    () => {
      try { return localStorage.getItem("blog-theme") === "dark"; } catch { return false; }
    },
    () => false
  );

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
  }, [dark]);

  const toggle = useCallback(() => {
    const next = !dark;
    try { localStorage.setItem("blog-theme", next ? "dark" : "light"); } catch { /* ignore */ }
    window.dispatchEvent(new Event("blog-theme-change"));
  }, [dark]);

  return [dark, toggle];
}

function useFontSize() {
  const [size, setSize] = useState(17);
  const increase = () => setSize(s => Math.min(s + 1, 21));
  const decrease = () => setSize(s => Math.max(s - 1, 14));
  return [size, increase, decrease];
}

function useFontFamily() {
  const [family, setFamily] = useState("sans");
  const cycle = () => setFamily(f => (f === "sans" ? "serif" : f === "serif" ? "mono" : "sans"));
  return [family, cycle];
}

function useSpeechReader(content) {
  const [speaking, setSpeaking] = useState(false);
  useEffect(() => () => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
  }, []);
  const toggle = useCallback(() => {
    if (typeof window === "undefined" || !window.speechSynthesis || !content) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    const plain = content
      .replace(/```[\s\S]*?```/g, " ")
      .replace(/[#>*_`~[\]()-]/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 12000);
    const utter = new SpeechSynthesisUtterance(plain);
    utter.rate = 1.0;
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utter);
    setSpeaking(true);
  }, [speaking, content]);
  return [speaking, toggle];
}

function useSelectionToolbar() {
  const [tooltip, setTooltip] = useState(null);
  useEffect(() => {
    const onMouseUp = () => {
      const sel = window.getSelection();
      if (!sel || sel.isCollapsed || sel.toString().trim().length < 3) { setTooltip(null); return; }
      const range = sel.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      setTooltip({ text: sel.toString().trim(), x: rect.left + rect.width / 2, y: rect.top + window.scrollY - 48 });
    };
    const onMouseDown = e => { if (!e.target.closest("[data-selection-toolbar]")) setTooltip(null); };
    document.addEventListener("mouseup", onMouseUp);
    document.addEventListener("mousedown", onMouseDown);
    return () => { document.removeEventListener("mouseup", onMouseUp); document.removeEventListener("mousedown", onMouseDown); };
  }, []);
  return [tooltip, setTooltip];
}

function useScrollToTop() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 600);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return show;
}

function useFadeIn(delay = 0) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.opacity = "0";
    el.style.transform = "translateY(16px)";
    el.style.transition = `opacity 0.5s ease ${delay}ms, transform 0.5s ease ${delay}ms`;
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { el.style.opacity = "1"; el.style.transform = "none"; obs.unobserve(el); }
    }, { threshold: 0.06 });
    obs.observe(el);
    return () => obs.disconnect();
  }, [delay]);
  return ref;
}

// ═══════════════════════════════════════════════
// SEO HEAD
// ═══════════════════════════════════════════════

function SEOHead({ frontmatter: fm, slug, content = "", morePosts = [] }) {
  if (!fm.title) return null;

  const title = fm.seo?.title || `${fm.title} — ${SITE.name}`;
  const desc = fm.seo?.description || fm.description || fm.excerpt || "";
  const url = `${BASE_URL}/blog/${slug}`;
  const img = fm.image || "";
  const words = content.trim().split(/\s+/).length;
  const readMinutes = Math.max(1, Math.round(words / 238));
  const tags = normalizeTags(fm.tags);
  const modified = fm.updated || fm.date || "";

  const currentIdx = morePosts.findIndex(p => p.slug === slug);
  const prevPost = morePosts[currentIdx - 1];
  const nextPost = morePosts[currentIdx + 1];

  const graph = [
    {
      "@type": "BlogPosting",
      "@id": `${url}#article`,
      headline: fm.title,
      description: desc,
      image: img ? [img] : undefined,
      datePublished: fm.date || "",
      dateModified: modified,
      mainEntityOfPage: { "@type": "WebPage", "@id": url },
      author: {
        "@type": "Person",
        name: fm.author || SITE.name,
        url: `${BASE_URL}/about`,
        sameAs: [AUTHOR_SOCIALS.github, AUTHOR_SOCIALS.linkedin, AUTHOR_SOCIALS.pinterest].filter(Boolean),
      },
      publisher: { "@type": "Person", name: SITE.name, url: BASE_URL },
      keywords: tags.join(", "),
      inLanguage: "en-IN",
      url,
      wordCount: words,
      timeRequired: `PT${readMinutes}M`,
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: BASE_URL },
        { "@type": "ListItem", position: 2, name: "Blog", item: `${BASE_URL}/blog` },
        ...(fm.category ? [{ "@type": "ListItem", position: 3, name: fm.category, item: `${BASE_URL}/category/${fm.category.toLowerCase().replace(/\s+/g, "-")}` }] : []),
        { "@type": "ListItem", position: fm.category ? 4 : 3, name: fm.title, item: url },
      ],
    },
    ...(Array.isArray(fm.faqs) && fm.faqs.length ? [{
      "@type": "FAQPage",
      mainEntity: fm.faqs.map(({ q, a }) => ({
        "@type": "Question", name: q,
        acceptedAnswer: { "@type": "Answer", text: a },
      })),
    }] : []),
  ];

  return (
    <Head>
      <title>{title}</title>
      <meta name="description" content={desc} />
      {fm.seo?.keywords?.length ? <meta name="keywords" content={fm.seo.keywords.join(", ")} /> : null}
      <meta name="robots" content={fm.seo?.robots || "index, follow"} />
      <meta name="googlebot" content={fm.seo?.robots || "index, follow"} />
      <meta name="author" content={fm.author || SITE.name} />

      <link rel="canonical" href={url} />
      {!fm.seo?.robots?.includes("noindex") ? (
        <link rel="amphtml" href={`${BASE_URL}/amp/blog/${slug}`} />
      ) : null}
      {fm.seo?.hreflang?.map(h => (
        <link key={h.lang} rel="alternate" hrefLang={h.lang} href={h.href} />
      ))}

      <meta property="og:type" content="article" />
      <meta property="og:title" content={fm.title} />
      <meta property="og:description" content={desc} />
      <meta property="og:url" content={url} />
      <meta property="og:site_name" content={SITE.name} />
      <meta property="og:locale" content={SITE.locale} />
      {img ? <meta property="og:image" content={img} /> : null}
      {img && fm.seo?.imageWidth ? <meta property="og:image:width" content={String(fm.seo.imageWidth)} /> : null}
      {img && fm.seo?.imageHeight ? <meta property="og:image:height" content={String(fm.seo.imageHeight)} /> : null}
      {img ? <meta property="og:image:alt" content={fm.imageAlt || fm.title} /> : null}
      {fm.date ? <meta property="article:published_time" content={fm.date} /> : null}
      {modified ? <meta property="article:modified_time" content={modified} /> : null}
      {fm.author ? <meta property="article:author" content={fm.author} /> : null}
      {tags.map(t => <meta key={t} property="article:tag" content={t} />)}

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fm.title} />
      <meta name="twitter:description" content={desc} />
      {img ? <meta name="twitter:image" content={img} /> : null}
      {fm.seo?.twitterHandle ? <meta name="twitter:site" content={fm.seo.twitterHandle} /> : null}
      {fm.seo?.twitterHandle ? <meta name="twitter:creator" content={fm.seo.twitterHandle} /> : null}

      {prevPost ? <link rel="prev" href={`${BASE_URL}/blog/${prevPost.slug}`} /> : null}
      {nextPost ? <link rel="next" href={`${BASE_URL}/blog/${nextPost.slug}`} /> : null}

      <script type="application/ld+json">
        {JSON.stringify({ "@context": "https://schema.org", "@graph": graph })}
      </script>
    </Head>
  );
}

function useSyncedSidebarScroll(containerRef, layoutRef) {
  useEffect(() => {
    const container = containerRef.current;
    const layout = layoutRef.current;
    if (!container || !layout) return;

    let rafId = null;
    const syncScroll = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        if (window.innerWidth < 1024) return;
        const layoutRect = layout.getBoundingClientRect();
        const stickyTopOffset = 96;
        const totalLayoutScrollable = layoutRect.height - window.innerHeight + stickyTopOffset;
        const layoutsScrolledAmount = -layoutRect.top + stickyTopOffset;
        if (totalLayoutScrollable <= 0) return;
        const progressRatio = Math.min(1, Math.max(0, layoutsScrolledAmount / totalLayoutScrollable));
        const sidebarScrollableHeight = container.scrollHeight - container.clientHeight;
        if (sidebarScrollableHeight <= 0) return;
        container.scrollTop = sidebarScrollableHeight * progressRatio;
      });
    };

    window.addEventListener("scroll", syncScroll, { passive: true });
    window.addEventListener("resize", syncScroll, { passive: true });
    syncScroll();
    return () => {
      window.removeEventListener("scroll", syncScroll);
      window.removeEventListener("resize", syncScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [containerRef, layoutRef]);
}

const subscribeStreak = (cb) => {
  window.addEventListener("reading-streak-change", cb);
  return () => window.removeEventListener("reading-streak-change", cb);
};

function getStoredStreak() {
  try {
    const today = new Date().toDateString();
    const stored = JSON.parse(localStorage.getItem("reading-streak") || "{}");
    if (stored.lastDate === today) return stored.count || 0;
    const yesterday = new Date(Date.now() - 86400000).toDateString();
    if (stored.lastDate === yesterday) return (stored.count || 0) + 1;
    return 1;
  } catch {
    return 0;
  }
}

function useReadingStreak() {
  const streak = useSyncExternalStore(subscribeStreak, getStoredStreak, () => 0);

  useEffect(() => {
    try {
      const today = new Date().toDateString();
      const stored = JSON.parse(localStorage.getItem("reading-streak") || "{}");
      if (stored.lastDate === today) return;
      const yesterday = new Date(Date.now() - 86400000).toDateString();
      const next = stored.lastDate === yesterday ? (stored.count || 0) + 1 : 1;
      localStorage.setItem("reading-streak", JSON.stringify({ lastDate: today, count: next }));
      window.dispatchEvent(new Event("reading-streak-change"));
    } catch { /* ignore */ }
  }, []);

  return streak;
}

function useReadingMode() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    document.documentElement.setAttribute("data-reading-mode", on ? "on" : "off");
    return () => document.documentElement.removeAttribute("data-reading-mode");
  }, [on]);
  return [on, () => setOn(o => !o)];
}

function useHighlights(slug) {
  const [highlights, setHighlights] = useState(() => {
    try { return JSON.parse(localStorage.getItem(`highlights:${slug}`) || "[]"); }
    catch { return []; }
  });

  const save = useCallback((text) => {
    setHighlights(prev => {
      if (prev.find(h => h.text === text)) return prev;
      const next = [{ id: Date.now(), text, date: new Date().toISOString() }, ...prev].slice(0, 20);
      localStorage.setItem(`highlights:${slug}`, JSON.stringify(next));
      return next;
    });
  }, [slug]);

  const remove = useCallback((id) => {
    setHighlights(prev => {
      const next = prev.filter(h => h.id !== id);
      localStorage.setItem(`highlights:${slug}`, JSON.stringify(next));
      return next;
    });
  }, [slug]);

  return { highlights, save, remove };
}

function useReactions(slug, supabaseUrl, supabaseKey) {
  const [counts, setCounts] = useState({});
  const [myVotes, setMyVotes] = useState(() => {
    try { return JSON.parse(localStorage.getItem(`reactions:${slug}`) || "{}"); }
    catch { return {}; }
  });

  useEffect(() => {
    let active = true;
    (async () => {
      if (!supabaseUrl || !supabaseKey) return;
      try {
        const res = await fetch(
          `${supabaseUrl}/rest/v1/reactions?slug=eq.${encodeURIComponent(slug)}&select=emoji`,
          { headers: { apikey: supabaseKey, Authorization: `Bearer ${supabaseKey}` } }
        );
        const rows = await res.json();
        const map = {};
        (rows || []).forEach(r => { map[r.emoji] = (map[r.emoji] || 0) + 1; });
        if (active) setCounts(map);
      } catch { /* silent */ }
    })();
    return () => { active = false; };
  }, [slug, supabaseUrl, supabaseKey]);

  const react = useCallback(async (emoji) => {
    if (myVotes[emoji]) return;
    const next = { ...myVotes, [emoji]: true };
    setMyVotes(next);
    localStorage.setItem(`reactions:${slug}`, JSON.stringify(next));
    setCounts(c => ({ ...c, [emoji]: (c[emoji] || 0) + 1 }));
    if (!supabaseUrl || !supabaseKey) return;
    try {
      await fetch(`${supabaseUrl}/rest/v1/reactions`, {
        method: "POST",
        headers: {
          apikey: supabaseKey, Authorization: `Bearer ${supabaseKey}`,
          "Content-Type": "application/json", Prefer: "return=minimal",
        },
        body: JSON.stringify({ slug, emoji }),
      });
    } catch { /* silent */ }
  }, [slug, myVotes, supabaseUrl, supabaseKey]);

  return { counts, myVotes, react };
}

// ═══════════════════════════════════════════════
// ICONS
// ═══════════════════════════════════════════════

const Icon = ({ d, size = 18, className = "" }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" width={size} height={size} className={className} aria-hidden="true"><path d={d} /></svg>
);

const PinterestIcon = ({ size = 16 }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" width={size} height={size} aria-hidden="true">
    <path d="M12 0C5.373 0 0 5.373 0 12c0 5.084 3.163 9.426 7.627 11.174-.105-.949-.2-2.405.042-3.441.218-.937 1.407-5.965 1.407-5.965s-.359-.719-.359-1.782c0-1.668.967-2.914 2.171-2.914 1.023 0 1.518.769 1.518 1.69 0 1.029-.655 2.568-.994 3.995-.283 1.194.599 2.169 1.777 2.169 2.133 0 3.772-2.249 3.772-5.495 0-2.873-2.064-4.882-5.012-4.882-3.414 0-5.418 2.561-5.418 5.207 0 1.031.397 2.138.893 2.738a.36.36 0 0 1 .083.345l-.333 1.36c-.053.22-.174.267-.402.161-1.499-.698-2.436-2.889-2.436-4.649 0-3.785 2.75-7.262 7.929-7.262 4.163 0 7.398 2.967 7.398 6.931 0 4.136-2.607 7.464-6.227 7.464-1.216 0-2.359-.632-2.75-1.378l-.748 2.853c-.271 1.043-1.002 2.35-1.492 3.146C9.57 23.812 10.763 24 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0z" />
  </svg>
);

const SunIcon = () => <Icon d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10z" />;
const MoonIcon = () => <Icon d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />;
const ShareIcon = () => <Icon d="M18 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM18 22a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM8.59 13.51l6.83 3.98M15.41 6.51L8.59 10.49" />;
const CheckIcon = () => <Icon d="M20 6L9 17l-5-5" size={14} />;
const CopyIcon = () => <Icon d="M8 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2M8 4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2V4z" size={14} />;
const BookmarkIcon = ({ filled }) => filled
  ? <svg viewBox="0 0 24 24" fill="currentColor" width={16} height={16} aria-hidden="true"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" /></svg>
  : <Icon d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" size={16} />;

// ═══════════════════════════════════════════════
// COMPONENTS
// ═══════════════════════════════════════════════

const ProgressBar = ({ progress }) => (
  <div className="fixed top-[68px] left-0 right-0 h-[3px] z-[99] bg-neutral-200 dark:bg-neutral-800" aria-hidden="true">
    <div className="h-full bg-gradient-to-r from-red-500 to-pink-500 transition-[width] duration-75 ease-linear" style={{ width: `${progress}%` }} />
  </div>
);

const Navbar = ({ dark, toggleDark, incFont, decFont, fontFamily, cycleFontFamily, speaking, toggleSpeech, readingMode, toggleReadingMode, timeLeft }) => {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);

  const shareUrl = async () => {
    if (navigator.share) {
      try { await navigator.share({ title: document.title, url: window.location.href }); } catch { /* ignore cancelled share */ }
    } else {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <nav className={`fixed top-0 left-0 right-0 z-[100] transition-all duration-300 ${scrolled ? "shadow-sm" : ""}`}
      style={{ background: dark ? "rgba(15,14,13,0.92)" : "rgba(250,248,244,0.92)", backdropFilter: "blur(20px)", borderBottom: scrolled ? `1px solid ${dark ? "rgba(255,255,255,0.06)" : "rgba(26,22,18,0.08)"}` : "1px solid transparent" }}>
      <div className="max-w-[1280px] mx-auto px-6 h-[68px] flex items-center justify-between gap-4">

        <div className="flex items-center gap-4">
          <Link to="/" className="font-['DM_Serif_Display',serif] text-[1.3rem] tracking-tight flex-shrink-0" style={{ color: dark ? "#FAF8F4" : "#1A1612" }}>
            Veeresh<span className="text-red-500">.</span>
          </Link>
          <Link to="/blog"
            className="hidden md:inline-flex items-center gap-1.5 text-[0.75rem] font-semibold px-3 py-1.5 rounded-full border transition-all duration-200 hover:opacity-70"
            style={{ borderColor: dark ? "rgba(255,255,255,0.1)" : "rgba(26,22,18,0.12)", color: dark ? "rgba(250,248,244,0.55)" : "#7A6E64", background: "transparent" }}>
            ← All Posts
          </Link>
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden md:flex items-center gap-0.5 px-2 py-1 rounded-lg border" style={{ borderColor: dark ? "rgba(255,255,255,0.1)" : "rgba(26,22,18,0.12)" }}>
            <button onClick={decFont} className="w-7 h-7 flex items-center justify-center text-[0.68rem] font-bold rounded-md transition-all hover:opacity-60" style={{ color: dark ? "#FAF8F4" : "#3D3530" }} aria-label="Decrease font size">A−</button>
            <div className="w-px h-3 mx-0.5" style={{ background: dark ? "rgba(255,255,255,0.15)" : "rgba(26,22,18,0.15)" }} />
            <button onClick={incFont} className="w-7 h-7 flex items-center justify-center text-[0.82rem] font-bold rounded-md transition-all hover:opacity-60" style={{ color: dark ? "#FAF8F4" : "#3D3530" }} aria-label="Increase font size">A+</button>
            <div className="w-px h-3 mx-0.5" style={{ background: dark ? "rgba(255,255,255,0.15)" : "rgba(26,22,18,0.15)" }} />
            <button onClick={cycleFontFamily} className="px-2 h-7 flex items-center justify-center text-[0.7rem] font-bold uppercase rounded-md transition-all hover:opacity-60" style={{ color: "#E60023" }} aria-label="Switch reading font" title="Switch font (Sans / Serif / Mono)">
              {fontFamily}
            </button>
          </div>

          <button onClick={toggleSpeech}
            className="hidden lg:flex items-center gap-1 text-[0.74rem] font-semibold px-2.5 py-2 rounded-lg border transition-all duration-200 hover:opacity-70"
            style={{
              borderColor: speaking ? "#E60023" : (dark ? "rgba(255,255,255,0.1)" : "rgba(26,22,18,0.12)"),
              color: speaking ? "#E60023" : (dark ? "#FAF8F4" : "#3D3530"),
              background: speaking ? (dark ? "rgba(230,0,35,0.1)" : "#FFF5F6") : "transparent",
            }}
            aria-label={speaking ? "Stop listening" : "Listen to article"}
            title="Listen to article">
            {speaking ? "⏸ Stop" : "🔊 Listen"}
          </button>

          {timeLeft !== null && (
            <span className="hidden xl:inline-flex items-center text-[0.72rem] font-semibold px-2.5 py-1.5 rounded-lg"
              style={{ background: dark ? "rgba(255,255,255,0.05)" : "#F0EBE3", color: dark ? "rgba(250,248,244,0.65)" : "#7A6E64" }}>
              {timeLeft}m left
            </span>
          )}

          <button onClick={toggleDark}
            className="w-9 h-9 flex items-center justify-center rounded-lg border transition-all duration-200 hover:opacity-70"
            style={{ borderColor: dark ? "rgba(255,255,255,0.1)" : "rgba(26,22,18,0.12)", color: dark ? "#FAF8F4" : "#3D3530" }}
            aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}>
            {dark ? <SunIcon /> : <MoonIcon />}
          </button>

          <button onClick={toggleReadingMode}
            className="hidden md:flex items-center gap-1.5 text-[0.75rem] font-semibold px-3 py-2 rounded-lg border transition-all duration-200 hover:opacity-70"
            style={{
              borderColor: readingMode ? "#E60023" : (dark ? "rgba(255,255,255,0.1)" : "rgba(26,22,18,0.12)"),
              color: readingMode ? "#E60023" : (dark ? "#FAF8F4" : "#3D3530"),
              background: readingMode ? (dark ? "rgba(230,0,35,0.1)" : "#FFF5F6") : "transparent",
            }}
            aria-label={readingMode ? "Exit focus mode" : "Focus mode"}
            aria-pressed={readingMode}>
            {readingMode ? "✕ Exit focus" : "⊡ Focus"}
          </button>

          <button onClick={shareUrl}
            className="hidden md:flex items-center gap-1.5 text-[0.78rem] font-semibold px-3.5 py-2 rounded-lg border transition-all duration-200 hover:opacity-70"
            style={{ borderColor: dark ? "rgba(255,255,255,0.1)" : "rgba(26,22,18,0.12)", color: dark ? "#FAF8F4" : "#3D3530" }}
            aria-label="Share article">
            {copied ? <><CheckIcon /> Copied!</> : <><ShareIcon /> Share</>}
          </button>

          <a href={SITE.pinterestUrl} target="_blank" rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-1.5 text-[0.78rem] font-bold px-4 py-2 rounded-full transition-all duration-300 hover:-translate-y-px hover:opacity-90"
            style={{ background: "#E60023", color: "#fff" }}>
            <PinterestIcon size={13} /> Follow
          </a>

          <button className="lg:hidden flex flex-col gap-1.5 p-2" onClick={() => setOpen(o => !o)} aria-label={open ? "Close menu" : "Open menu"}>
            <span className={`block w-5 h-0.5 transition-all duration-300 ${open ? "rotate-45 translate-y-2" : ""}`} style={{ background: dark ? "#FAF8F4" : "#1A1612" }} />
            <span className={`block w-5 h-0.5 transition-all duration-300 ${open ? "opacity-0" : ""}`} style={{ background: dark ? "#FAF8F4" : "#1A1612" }} />
            <span className={`block w-5 h-0.5 transition-all duration-300 ${open ? "-rotate-45 -translate-y-2" : ""}`} style={{ background: dark ? "#FAF8F4" : "#1A1612" }} />
          </button>
        </div>
      </div>

      {open && (
        <div className="lg:hidden px-6 pb-6 pt-2 flex flex-col gap-4 border-t"
          style={{ borderColor: dark ? "rgba(255,255,255,0.06)" : "rgba(26,22,18,0.08)", background: dark ? "#0F0E0D" : "#FAF8F4" }}>
          <Link to="/" onClick={() => setOpen(false)} className="text-[0.88rem] font-semibold py-1" style={{ color: dark ? "rgba(250,248,244,0.7)" : "#3D3530" }}>← All Posts</Link>
          <div className="flex items-center gap-3 pt-2">
            <button onClick={decFont} className="text-xs font-bold px-3 py-1.5 rounded border" style={{ color: dark ? "#FAF8F4" : "#3D3530", borderColor: dark ? "rgba(255,255,255,0.15)" : "rgba(26,22,18,0.15)" }}>A−</button>
            <button onClick={incFont} className="text-sm font-bold px-3 py-1.5 rounded border" style={{ color: dark ? "#FAF8F4" : "#3D3530", borderColor: dark ? "rgba(255,255,255,0.15)" : "rgba(26,22,18,0.15)" }}>A+</button>
            <button onClick={toggleReadingMode} className="text-xs font-bold px-3 py-1.5 rounded border" style={{ color: readingMode ? "#E60023" : (dark ? "#FAF8F4" : "#3D3530"), borderColor: readingMode ? "#E60023" : (dark ? "rgba(255,255,255,0.15)" : "rgba(26,22,18,0.15)") }}>
              {readingMode ? "Exit Focus" : "Focus"}
            </button>
          </div>
          <a href={SITE.pinterestUrl} target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-bold px-4 py-2 rounded-full w-fit"
            style={{ background: "#E60023", color: "#fff" }}>
            <PinterestIcon size={12} /> Follow on Pinterest
          </a>
        </div>
      )}
    </nav>
  );
};

const Breadcrumb = ({ category, title, dark }) => (
  <nav className="max-w-[1280px] mx-auto px-6 pt-28 pb-0 flex items-center gap-2 text-xs font-medium flex-wrap" style={{ color: dark ? "rgba(250,248,244,0.65)" : "#9C8E84" }} aria-label="Breadcrumb">
    <Link to="/" className="hover:text-red-500 transition-colors">Home</Link>
    <span>›</span>
    <Link to="/blog" className="hover:text-red-500 transition-colors">Blog</Link>
    {category && (<><span>›</span><Link to={`/category/${category.toLowerCase().replace(/\s+/g, "-")}`} className="hover:text-red-500 transition-colors capitalize">{category}</Link></>)}
    <span>›</span>
    <span className="truncate max-w-[180px]" style={{ color: dark ? "rgba(250,248,244,0.7)" : "#3D3530" }}>{title}</span>
  </nav>
);

const ArticleHeader = ({ fm, readTime, dark, onBookmark, bookmarked, streak, views }) => {
  const initials = (fm.author || SITE.name).split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase();
  const shownDate = fm.updated || fm.date;

  return (
    <header className="max-w-[1280px] mx-auto px-6 pt-7" style={{ animation: "fadeUp 0.65s ease forwards" }}>
      {fm.category && (
        <Link to={`/category/${fm.category.toLowerCase().replace(/\s+/g, "-")}`}
          className="inline-block text-[0.7rem] font-bold tracking-[0.1em] uppercase px-3 py-1.5 rounded-full mb-5 cursor-pointer transition-all duration-200"
          style={{ background: "#E600230F", color: "#E60023", border: "1px solid #E6002322" }}>
          {fm.category}
        </Link>
      )}

      <h1 className="font-['DM_Serif_Display',serif] leading-[1.06] tracking-[-0.022em] mb-5 max-w-[840px]"
        style={{ fontSize: "clamp(2.1rem, 4.5vw, 3.1rem)", color: dark ? "#FAF8F4" : "#1A1612" }}>
        {fm.title}
      </h1>

      {(fm.excerpt || fm.description) && (
        <p className="text-[1.1rem] leading-[1.8] mb-7 pb-7 max-w-[840px]"
          style={{ color: dark ? "rgba(250,248,244,0.5)" : "#7A6E64", borderBottom: `1px solid ${dark ? "rgba(255,255,255,0.07)" : "#EAE4DC"}` }}>
          {fm.excerpt || fm.description}
        </p>
      )}

      <div className="w-[90%] flex items-center justify-between flex-wrap gap-4 mb-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0"
            style={{ background: "#1A1612", color: "#FAF8F4", border: `2px solid ${dark ? "rgba(255,255,255,0.12)" : "#EAE4DC"}` }}>
            {initials}
          </div>
          <div>
            <div className="text-[0.88rem] font-semibold" style={{ color: dark ? "#FAF8F4" : "#1A1612" }}>{fm.author || SITE.name}</div>
            <div className="flex items-center gap-2 text-[0.73rem] flex-wrap" style={{ color: dark ? "rgba(250,248,244,0.65)" : "#9C8E84" }}>
              {readTime && <span>{readTime} min read</span>}
              {shownDate && (
                <>
                  {readTime && <span>·</span>}
                  <time dateTime={shownDate}>
                    {fm.updated ? "Updated" : "Published"} {formatDateShort(shownDate)}
                  </time>
                </>
              )}
              {views && (
                <>
                  <span>·</span>
                  <span>{views.toLocaleString()} views</span>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {streak > 1 && (
            <div className="flex items-center gap-1.5 text-[0.72rem] font-semibold px-3 py-1.5 rounded-full"
              style={{ background: dark ? "rgba(255,180,0,0.12)" : "#FFFBEC", color: "#B97A00", border: "1px solid rgba(245,199,80,0.3)" }}>
              🔥 {streak}-day streak
            </div>
          )}
          <button onClick={onBookmark} title={bookmarked ? "Remove bookmark" : "Bookmark"}
            className="w-9 h-9 flex items-center justify-center rounded-lg border transition-all duration-200 hover:opacity-60"
            style={{ borderColor: dark ? "rgba(255,255,255,0.1)" : "rgba(26,22,18,0.12)", color: bookmarked ? "#E60023" : (dark ? "rgba(250,248,244,0.5)" : "#7A6E64") }}
            aria-label={bookmarked ? "Remove bookmark" : "Bookmark this article"}>
            <BookmarkIcon filled={bookmarked} />
          </button>
        </div>
      </div>
    </header>
  );
};

const HeroImage = ({ src, alt, dark }) => {
  if (!src) return null;
  return (
    <div className="max-w-[1280px] mx-auto px-6 mb-14">
      <div
        className="rounded-2xl overflow-hidden max-w-[1100px] mx-auto aspect-[16/9] flex items-center justify-center"
        style={{ background: dark ? "#1A1612" : "#F0EBE3" }}
      >
        <img
          src={src}
          alt={alt || "Article hero"}
          width={1200}
          height={675}
          className="w-full h-full object-contain block"
          loading="eager"
          decoding="async"
          fetchPriority="high"
        />
      </div>
    </div>
  );
};

// ═══════════════════════════════════════════════
// AD SLOTS — Google AdSense
// ═══════════════════════════════════════════════

// Legacy placeholder — kept only as a fallback if a slot ID is ever missing.
const AdSlot = ({ dark, label = "Ad Space", height = 250, className = "" }) => (
  <div
    className={`ad-wrapper overflow-hidden clear-both my-8 text-center flex items-center justify-center rounded-xl ${className}`}
    style={{
      minHeight: height,
      width: "100%",
      border: `1px dashed ${dark ? "rgba(255,255,255,0.15)" : "rgba(26,22,18,0.15)"}`,
      background: dark ? "rgba(255,255,255,0.02)" : "#F5F1EB",
    }}
  >
    <span
      className="text-[0.68rem] tracking-[0.2em] uppercase font-medium"
      style={{ color: dark ? "rgba(250,248,244,0.3)" : "#B4A99C" }}
    >
      {label}
    </span>
  </div>
);

/**
 * Real Google AdSense ad unit.
 * - format="fluid" + layout="in-article" -> use for the "In-article" ad unit
 * - format="auto" (responsive) -> use for the "Display" ad unit, sidebar/banners
 */
const GoogleAd = ({
  slot,
  dark,
  format = "auto",
  layout,
  responsive = true,
  height = 250,
  label,
  className = "",
}) => {
  const pushedRef = useRef(false);
  const insRef = useRef(null);
  const showAds = import.meta.env.PROD; // AdSense never serves on localhost

  useEffect(() => {
    if (!showAds || !slot || pushedRef.current) return;
    const el = insRef.current;
    if (!el) return;

    const tryPush = () => {
      if (pushedRef.current || el.offsetWidth === 0) return false;
      try {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
        pushedRef.current = true;
      } catch (e) {
        console.error("AdSense push failed:", e);
      }
      return true;
    };

    if (tryPush()) return;
    const ro = new ResizeObserver(() => { if (tryPush()) ro.disconnect(); });
    ro.observe(el);
    return () => ro.disconnect();
  }, [slot, showAds]);

  if (!showAds) return null;
  if (!slot) return <AdSlot dark={dark} height={height} label={label || "Ad Space"} className={className} />;

  return (
    <div
      className={`ad-wrapper overflow-hidden clear-both my-8 ${className}`}
      style={{ width: "100%", maxHeight: 320 }}
    >
      <ins
        ref={insRef}
        className="adsbygoogle"
        style={{ display: "block", textAlign: "center" }}
        data-ad-client={ADSENSE_CLIENT}
        data-ad-slot={slot}
        {...(layout ? { "data-ad-layout": layout } : { "data-ad-format": format })}
        data-full-width-responsive={responsive ? "true" : "false"}
      />
    </div>
  );
};

const ScanYourToolBanner = ({ dark }) => (
  <div className="my-5 flex flex-col items-center">
    <style>{`
      @keyframes sytOrbFloat {
        0%, 100% { transform: translate(0, 0) scale(1); opacity: 0.55; }
        50% { transform: translate(8px, -10px) scale(1.12); opacity: 0.85; }
      }
      @keyframes sytShimmer {
        0% { transform: translateX(-140%) skewX(-20deg); }
        60%, 100% { transform: translateX(240%) skewX(-20deg); }
      }
      @keyframes sytPulseGlow {
        0%, 100% { box-shadow: 0 0 14px rgba(230, 0, 35, 0.35); }
        50% { box-shadow: 0 0 24px rgba(255, 59, 78, 0.65); }
      }
      @keyframes sytPillPop {
        0%, 100% { border-color: rgba(255, 75, 92, 0.25); transform: translateY(0); }
        50% { border-color: rgba(255, 75, 92, 0.6); transform: translateY(-2px); }
      }
      .syt-orb-1 { animation: sytOrbFloat 6s ease-in-out infinite; }
      .syt-orb-2 { animation: sytOrbFloat 7.5s ease-in-out infinite reverse; }
      .syt-cta { animation: sytPulseGlow 2.8s ease-in-out infinite; }
      .syt-cta-shine { animation: sytShimmer 3.4s ease-in-out infinite; }
      .syt-pill-0 { animation: sytPillPop 3.6s ease-in-out 0s infinite; }
      .syt-pill-1 { animation: sytPillPop 3.6s ease-in-out 0.9s infinite; }
      .syt-pill-2 { animation: sytPillPop 3.6s ease-in-out 1.8s infinite; }
      .syt-pill-3 { animation: sytPillPop 3.6s ease-in-out 2.7s infinite; }
      @media (prefers-reduced-motion: reduce) {
        .syt-orb-1, .syt-orb-2, .syt-cta, .syt-cta-shine,
        .syt-pill-0, .syt-pill-1, .syt-pill-2, .syt-pill-3 { animation: none !important; }
      }
    `}</style>

    <a
      href="https://www.scanyourtool.com/"
      target="_blank"
      rel="noopener noreferrer sponsored"
      aria-label="Ad: ScanYourTool — 75+ Free PDF & File Tools"
      className="group relative flex flex-col items-center justify-between rounded-2xl overflow-hidden text-center select-none transition-transform duration-200 hover:-translate-y-0.5"
      style={{
        width: 300,
        maxWidth: "100%",
        height: 250,
        padding: "16px 16px 18px",
        backgroundColor: "#0E1015",
        backgroundImage:
          "linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)",
        backgroundSize: "18px 18px",
        border: `1px solid ${dark ? "rgba(255,255,255,0.12)" : "rgba(26,22,18,0.16)"}`,
        textDecoration: "none",
      }}
    >
      {/* Animated background glow orbs */}
      <span
        aria-hidden="true"
        className="syt-orb-1 pointer-events-none absolute -top-10 -right-10 w-36 h-36 rounded-full"
        style={{ background: "radial-gradient(circle, rgba(230,0,35,0.28) 0%, transparent 70%)" }}
      />
      <span
        aria-hidden="true"
        className="syt-orb-2 pointer-events-none absolute -bottom-12 -left-10 w-40 h-40 rounded-full"
        style={{ background: "radial-gradient(circle, rgba(230,0,35,0.22) 0%, transparent 70%)" }}
      />

      {/* Ad label */}
      <span
        className="absolute top-2.5 right-2.5 z-10 text-[0.58rem] font-bold uppercase tracking-[0.14em] px-1.5 py-0.5 rounded"
        style={{
          background: "rgba(255,255,255,0.08)",
          color: "rgba(255,255,255,0.62)",
          border: "1px solid rgba(255,255,255,0.1)",
        }}
      >
        Ad
      </span>

      {/* Domain pill */}
      <div
        className="relative z-10 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[0.68rem] font-semibold"
        style={{
          background: "rgba(255,255,255,0.05)",
          border: "1px solid rgba(255, 75, 92, 0.3)",
          color: "#F8FAFC",
        }}
      >
        <span
          aria-hidden="true"
          className="w-2 h-2 rounded-full"
          style={{ background: "#FF3B4E", boxShadow: "0 0 8px #FF3B4E" }}
        />
        scanyourtool.com
      </div>

      {/* Headline & subcopy */}
      <div className="relative z-10 my-1">
        <div
          className="font-extrabold leading-[1.08] tracking-tight"
          style={{ fontSize: "1.42rem", color: "#FFFFFF" }}
        >
          <span style={{ color: "#FF3B4E" }}>75+ FREE</span> PDF &amp;
          <br />
          FILE TOOLS
        </div>
        <div
          className="mt-1.5 text-[0.68rem] font-medium"
          style={{ color: "rgba(248, 250, 252, 0.72)" }}
        >
          <span style={{ color: "#FF6B78" }}>0 Uploads</span> • Runs in Your Browser
        </div>
      </div>

      {/* Feature pills */}
      <div className="relative z-10 flex items-center justify-center gap-1.5 flex-wrap">
        {["PDF", "Image", "Dev", "Calc"].map((item, idx) => (
          <span
            key={item}
            className={`syt-pill-${idx} text-[0.62rem] font-semibold px-2.5 py-1 rounded-full`}
            style={{
              background: "rgba(255,255,255,0.05)",
              border: "1px solid rgba(255, 75, 92, 0.25)",
              color: "#E2E8F0",
            }}
          >
            {item}
          </span>
        ))}
      </div>

      {/* Animated CTA button */}
      <div
        className="syt-cta relative z-10 overflow-hidden inline-flex items-center gap-1.5 px-5 py-2 rounded-full text-[0.76rem] font-bold text-white"
        style={{ background: "linear-gradient(135deg, #FF3B4E, #E60023)" }}
      >
        <span
          aria-hidden="true"
          className="syt-cta-shine pointer-events-none absolute inset-y-0 left-0 w-10"
          style={{ background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent)" }}
        />
        <span className="relative">Try Free Now</span>
        <span className="relative transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true">→</span>
      </div>
    </a>
  </div>
);

const SelectionToolbar = ({ tooltip, onClose, onHighlight }) => {
  const [copied, setCopied] = useState(false);
  const [highlighted, setHighlighted] = useState(false);
  if (!tooltip) return null;

  const copyText = async () => {
    await navigator.clipboard.writeText(tooltip.text);
    setCopied(true);
    setTimeout(() => { setCopied(false); onClose(); }, 1500);
  };

  const highlight = () => {
    if (onHighlight) onHighlight(tooltip.text);
    setHighlighted(true);
    setTimeout(() => { setHighlighted(false); onClose(); }, 1000);
  };

  return (
    <div data-selection-toolbar
      className="fixed z-[200] flex items-center gap-1 px-2 py-1.5 rounded-xl shadow-2xl"
      style={{ top: tooltip.y, left: Math.max(8, tooltip.x - 80), background: "#1A1612", border: "1px solid rgba(255,255,255,0.12)", transform: "translateX(-50%)" }}>
      <button onClick={copyText} className="flex items-center gap-1.5 text-[0.72rem] font-semibold px-2.5 py-1.5 rounded-lg transition-all hover:bg-white/10"
        style={{ color: copied ? "#4CAF50" : "#FAF8F4" }}>
        {copied ? <><CheckIcon /> Copied</> : <><CopyIcon /> Copy</>}
      </button>
      <div className="w-px h-4 bg-white/15" />
      <button onClick={highlight} className="flex items-center gap-1.5 text-[0.72rem] font-semibold px-2.5 py-1.5 rounded-lg transition-all hover:bg-white/10"
        style={{ color: highlighted ? "#FFD700" : "#FAF8F4" }}>
        {highlighted ? "✓ Saved" : "🖊 Highlight"}
      </button>
    </div>
  );
};

const SmartTOC = ({ tocItems, activeId, sectionProgress, overallProgress, dark, readTime }) => {
  const scrollTo = useCallback(id => {
    const el = document.getElementById(id);
    if (!el) return;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 96, behavior: "smooth" });
  }, []);

  const listRef = useRef(null);
  const isFirstRun = useRef(true);
  const done = tocItems.filter(t => (sectionProgress[t.id] || 0) >= 95).length;

  useEffect(() => {
    if (isFirstRun.current) {
      isFirstRun.current = false;
      return;
    }
    if (!activeId || !listRef.current) return;
    const list = listRef.current;
    const activeElement = list.querySelector(`[data-id="${activeId}"]`);
    if (!activeElement) return;
    // Scroll ONLY the TOC list. scrollIntoView() also scrolls the window,
    // which fought the reader's own scrolling and caused the up/down jumping.
    const top = activeElement.offsetTop - list.clientHeight / 2 + activeElement.clientHeight / 2;
    list.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
  }, [activeId]);

  if (!tocItems.length) return <p className="text-sm" style={{ color: dark ? "rgba(250,248,244,0.65)" : "#9C8E84" }}>No sections found.</p>;

  return (
    <div>
      <div className="flex items-center gap-3 mb-5 pb-4" style={{ borderBottom: `1px solid ${dark ? "rgba(255,255,255,0.06)" : "#EAE4DC"}` }}>
        <div className="relative w-10 h-10 flex-shrink-0">
          <svg viewBox="0 0 40 40" className="w-10 h-10 -rotate-90">
            <circle cx="20" cy="20" r="16" fill="none" stroke={dark ? "rgba(255,255,255,0.08)" : "#EAE4DC"} strokeWidth="3.5" />
            <circle cx="20" cy="20" r="16" fill="none" stroke="#E60023" strokeWidth="3.5"
              strokeDasharray={`${2 * Math.PI * 16}`}
              strokeDashoffset={`${2 * Math.PI * 16 * (1 - overallProgress / 100)}`}
              strokeLinecap="round" style={{ transition: "stroke-dashoffset 0.3s" }} />
          </svg>
          <span className="absolute inset-0 flex items-center justify-center text-[0.5rem] font-bold" style={{ color: dark ? "#FAF8F4" : "#1A1612" }}>
            {Math.round(overallProgress)}%
          </span>
        </div>
        <div>
          <div className="text-[0.75rem] font-bold" style={{ color: dark ? "#FAF8F4" : "#1A1612" }}>Reading progress</div>
          <div className="text-[0.68rem]" style={{ color: dark ? "rgba(250,248,244,0.65)" : "#9C8E84" }}>{done}/{tocItems.length} sections done</div>
        </div>
      </div>

      <ul className="relative space-y-0.5 list-none no-scrollbar overflow-y-auto max-h-[55vh]" ref={listRef} role="navigation" aria-label="Article sections">
        {tocItems.map((item, idx) => {
          const isActive = activeId === item.id;
          const pct = Math.round(sectionProgress[item.id] || 0);
          const isDone = pct >= 95;
          return (
            <li key={item.id} data-id={item.id}>
              <button onClick={() => scrollTo(item.id)}
                className="w-full text-left flex items-start gap-2.5 rounded-xl px-3 py-2.5 transition-all duration-200 group relative"
                style={{
                  background: isActive ? (dark ? "rgba(255,255,255,0.05)" : "#F4EFE6") : "transparent",
                  border: isActive ? `1px solid ${dark ? "rgba(255,255,255,0.07)" : "#E4DDD4"}` : "1px solid transparent",
                }}
                aria-current={isActive ? "true" : undefined}>
                {isActive && <div className="absolute left-0 top-2.5 bottom-2.5 w-0.5 rounded-full bg-red-500" />}
                <div className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 text-[0.6rem] font-bold transition-all duration-200"
                  style={{
                    background: isDone ? "#22543D" : isActive ? "#E60023" : (dark ? "rgba(255,255,255,0.08)" : "#EDEAE4"),
                    color: isDone ? "#fff" : isActive ? "#fff" : (dark ? "rgba(250,248,244,0.5)" : "#7A6E64"),
                  }}>
                  {isDone ? "✓" : idx + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[0.8rem] font-medium leading-snug transition-colors duration-200"
                    style={{ color: isActive ? (dark ? "#FAF8F4" : "#1A1612") : isDone ? (dark ? "rgba(250,248,244,0.6)" : "#AAA09A") : (dark ? "rgba(250,248,244,0.6)" : "#5A5046") }}>
                    {item.label}
                  </div>
                  {pct > 0 && (
                    <div className="mt-1.5 h-[2px] rounded-full overflow-hidden" style={{ background: dark ? "rgba(255,255,255,0.07)" : "#EAE4DC" }}>
                      <div className="h-full rounded-full transition-[width] duration-300"
                        style={{ width: `${pct}%`, background: isDone ? "#22543D" : "linear-gradient(90deg,#E60023,#FF6B81)" }} />
                    </div>
                  )}
                </div>
                <span className="text-[0.62rem] font-bold flex-shrink-0 mt-0.5"
                  style={{ color: isDone ? "#22543D" : isActive ? "#E60023" : (dark ? "rgba(250,248,244,0.3)" : "#AAA09A") }}>
                  {isDone ? "Done" : pct > 0 ? `${pct}%` : ""}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <div className="mt-4 pt-4 flex items-center justify-between text-[0.68rem]" style={{ borderTop: `1px solid ${dark ? "rgba(255,255,255,0.06)" : "#EAE4DC"}`, color: dark ? "rgba(250,248,244,0.6)" : "#9C8E84" }}>
        <span>{tocItems.length} sections</span>
        {done === tocItems.length
          ? <span style={{ color: "#22543D", fontWeight: 700 }}>✓ Fully read!</span>
          : <span>~{Math.max(1, Math.round((readTime || 8) * (1 - overallProgress / 100)))} min left</span>}
      </div>
    </div>
  );
};

// ─── Mobile / tablet sticky step navigation ─────────────────────────
// The sidebar TOC drops below the article on small screens, so this bar
// gives readers section navigation while they read.

const MobileSectionBar = ({ tocItems, activeId, progress, dark }) => {
  const rowRef = useRef(null);

  useEffect(() => {
    const row = rowRef.current;
    const el = row?.querySelector(`[data-chip="${activeId}"]`);
    if (row && el) {
      row.scrollTo({ left: el.offsetLeft - row.clientWidth / 2 + el.clientWidth / 2, behavior: "smooth" });
    }
  }, [activeId]);

  if (!tocItems.length || progress < 3) return null;

  const go = id => {
    const el = document.getElementById(id);
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 120, behavior: "smooth" });
  };

  return (
    <nav aria-label="Jump to section"
      className="lg:hidden fixed left-0 right-0 z-[98] top-[71px]"
      style={{
        background: dark ? "rgba(15,14,13,0.94)" : "rgba(250,248,244,0.94)",
        backdropFilter: "blur(14px)",
        borderBottom: `1px solid ${dark ? "rgba(255,255,255,0.07)" : "#EAE4DC"}`,
      }}>
      <div ref={rowRef} className="no-scrollbar flex gap-2 overflow-x-auto px-4 py-2">
        {tocItems.map((t, i) => {
          const active = t.id === activeId;
          return (
            <button key={t.id} data-chip={t.id} onClick={() => go(t.id)}
              aria-current={active ? "true" : undefined}
              className="flex-shrink-0 text-[0.72rem] font-semibold px-3 py-1.5 rounded-full border whitespace-nowrap transition-colors"
              style={{
                background: active ? "#E60023" : "transparent",
                color: active ? "#fff" : (dark ? "rgba(250,248,244,0.7)" : "#5A5046"),
                borderColor: active ? "#E60023" : (dark ? "rgba(255,255,255,0.12)" : "#DDD7CE"),
              }}>
              {i + 1}. {(() => {
                const cleanLabel = t.label.replace(/^\d+\.\s+/, "");
                return cleanLabel.length > 24 ? cleanLabel.slice(0, 24) + "…" : cleanLabel;
              })()}
            </button>
          );
        })}
      </div>
    </nav>
  );
};

const SidebarCard = ({ header, children, dark, delay = 0 }) => {
  const ref = useFadeIn(delay);
  return (
    <div ref={ref} className="rounded-2xl overflow-hidden mb-4"
      style={{ background: dark ? "rgba(255,255,255,0.03)" : "#FFFFFF", border: `1px solid ${dark ? "rgba(255,255,255,0.07)" : "#EAE4DC"}` }}>
      <div className="px-5 py-3 text-[0.65rem] font-bold tracking-[0.13em] uppercase"
        style={{ color: dark ? "rgba(250,248,244,0.6)" : "#9C8E84", borderBottom: `1px solid ${dark ? "rgba(255,255,255,0.06)" : "#EAE4DC"}` }}>
        {header}
      </div>
      <div className="p-5">{children}</div>
    </div>
  );
};

const AuthorCard = ({ author, dark }) => {
  const name = author || SITE.name;
  return (
    <>
      <div className="w-12 h-12 rounded-full flex items-center justify-center text-lg font-bold font-['DM_Serif_Display',serif] mb-3"
        style={{ background: "#1A1612", color: "#FAF8F4" }}>
        {name[0]?.toUpperCase()}
      </div>
      <div className="font-['DM_Serif_Display',serif] text-[1rem] mb-1" style={{ color: dark ? "#FAF8F4" : "#1A1612" }}>{name}</div>
      <p className="text-[0.8rem] leading-relaxed mb-4" style={{ color: dark ? "rgba(250,248,244,0.655)" : "#7A6E64" }}>
        {name} is a Python Full Stack Developer who writes practical tutorials about Python, Django, React, AI, productivity, and software development based on hands-on experience.
      </p>
      <div className="flex gap-2 flex-wrap">
        {[
          { href: SITE.pinterestUrl, label: "Pinterest", external: true, icon: <PinterestIcon size={11} /> },
          { href: `mailto:${SITE.email}`, label: "Email", external: false, icon: <Icon d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2zM22 6l-10 7L2 6" size={11} /> },
        ].map(l => (
          <a key={l.label} href={l.href} target={l.external ? "_blank" : undefined} rel={l.external ? "noopener noreferrer" : undefined}
            className="inline-flex items-center gap-1.5 text-[0.73rem] font-semibold px-3.5 py-1.5 rounded-full border transition-all duration-200 hover:opacity-70"
            style={{ color: dark ? "rgba(250,248,244,0.7)" : "#3D3530", borderColor: dark ? "rgba(255,255,255,0.1)" : "#DDD7CE", background: dark ? "rgba(255,255,255,0.04)" : "#F5F1EB" }}>
            {l.icon}{l.label}
          </a>
        ))}
      </div>
    </>
  );
};

const GitHubIcon = ({ size = 16 }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" width={size} height={size} aria-hidden="true">
    <path d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.44 9.8 8.21 11.39.6.11.82-.26.82-.58 0-.29-.01-1.04-.02-2.04-3.34.72-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.09-.75.08-.73.08-.73 1.21.08 1.84 1.24 1.84 1.24 1.07 1.84 2.81 1.31 3.49 1 .11-.78.42-1.31.76-1.61-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.12-.3-.54-1.52.12-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6.01 0c2.29-1.55 3.3-1.23 3.3-1.23.66 1.66.24 2.88.12 3.18.77.84 1.24 1.91 1.24 3.22 0 4.61-2.81 5.63-5.49 5.92.43.37.81 1.1.81 2.22 0 1.61-.01 2.9-.01 3.29 0 .32.22.7.83.58C20.56 21.8 24 17.3 24 12c0-6.63-5.37-12-12-12z" />
  </svg>
);

const LinkedInIcon = ({ size = 16 }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" width={size} height={size} aria-hidden="true">
    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
  </svg>
);

// ═══════════════════════════════════════════════
// AUTHOR BIO BLOCK — v3 (split panel, big photo, animated)
// ═══════════════════════════════════════════════

const AuthorBioBlock = ({
  author,
  dark,
  specialties = ["Python", "Django", "React", "AI", "Web Dev"],
  articleCount,
  sinceYear,
}) => {
  const name = author || SITE.name;
  const initials = name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase();
  const [imgFailed, setImgFailed] = useState(false);
  const ref = useFadeIn(0);

  const socialLinks = [
    { key: "github", href: AUTHOR_SOCIALS.github, icon: <GitHubIcon />, label: "GitHub" },
    { key: "linkedin", href: AUTHOR_SOCIALS.linkedin, icon: <LinkedInIcon />, label: "LinkedIn" },
    { key: "pinterest", href: AUTHOR_SOCIALS.pinterest, icon: <PinterestIcon size={15} />, label: "Pinterest" },
  ].filter(s => s.href);

  const stats = [
    articleCount ? { value: `${articleCount}+`, label: "Articles" } : null,
    sinceYear ? { value: `${new Date().getFullYear() - sinceYear}+`, label: "Years writing" } : null,
  ].filter(Boolean);

  return (
    <div
      ref={ref}
      className="author-bio-v4 relative mt-14 overflow-hidden rounded-3xl p-6 sm:p-8 transition-all duration-300 hover:-translate-y-1"
      style={{
        border: `1px solid ${dark ? "rgba(255,255,255,0.1)" : "#EAE0D2"}`,
        background: dark
          ? "linear-gradient(145deg, #171413 0%, #0E0D0C 100%)"
          : "linear-gradient(145deg, #FFFFFF 0%, #FAF7F2 100%)",
        boxShadow: dark
          ? "0 24px 54px -28px rgba(0,0,0,0.8)"
          : "0 24px 48px -28px rgba(26,22,18,0.14)",
      }}
    >
      <style>{`
        @keyframes authorBorderGlow {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        @keyframes authorAuraPulse {
          0%, 100% { opacity: 0.35; transform: scale(0.96); }
          50% { opacity: 0.7; transform: scale(1.06); }
        }
        @keyframes authorBadgePulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(230,0,35,0.45); }
          50% { box-shadow: 0 0 0 5px rgba(230,0,35,0); }
        }
        .author-bio-v4 .author-frame-ring {
          background: linear-gradient(135deg, #E60023, #FF6B6B, #7C3AED, #E60023);
          background-size: 250% 250%;
          animation: authorBorderGlow 5s ease infinite;
        }
        .author-bio-v4 .author-aura {
          animation: authorAuraPulse 4s ease-in-out infinite;
        }
        .author-bio-v4 .author-badge-dot {
          animation: authorBadgePulse 2.4s ease-in-out infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .author-bio-v4, .author-bio-v4 * { animation: none !important; transition: none !important; }
        }
      `}</style>

      {/* Subtle animated ambient accent */}
      <div
        aria-hidden="true"
        className="author-aura pointer-events-none absolute -top-20 -left-20 w-60 h-60 rounded-full blur-3xl"
        style={{ background: "radial-gradient(circle, rgba(230,0,35,0.32) 0%, transparent 70%)" }}
      />

      <div className="relative flex flex-col sm:flex-row gap-6 sm:gap-7 items-start">
        {/* Animated Portrait Frame (zero top margin gap) */}
        <div className="relative flex-shrink-0">
          <div className="author-frame-ring p-[2px] rounded-2xl shadow-lg">
            <div
              className="overflow-hidden rounded-[14px]"
              style={{
                width: "126px",
                height: "148px",
                background: dark ? "#141211" : "#F3EFE8",
              }}
            >
              {!imgFailed ? (
                <img
                  src="/images/veeresh-about-blink.gif"
                  alt={name}
                  width={126}
                  height={148}
                  onError={() => setImgFailed(true)}
                  style={{
                    margin: 0,
                    padding: 0,
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    objectPosition: "center 18%",
                    display: "block",
                  }}
                  loading="lazy"
                />
              ) : (
                <div
                  className="w-full h-full flex items-center justify-center text-3xl font-bold font-['DM_Serif_Display',serif]"
                  style={{ color: dark ? "#FAF8F4" : "#1A1612" }}
                >
                  {initials}
                </div>
              )}
            </div>
          </div>
          <span
            className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[0.62rem] font-bold tracking-wider uppercase whitespace-nowrap shadow-md"
            style={{
              background: dark ? "#1B1716" : "#FFFFFF",
              color: "#E60023",
              border: `1px solid ${dark ? "rgba(230,0,35,0.4)" : "#FFD6DC"}`,
            }}
          >
            <span className="author-badge-dot w-1.5 h-1.5 rounded-full bg-[#E60023]" />
            Author
          </span>
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0 w-full">
          <div className="flex items-center justify-between gap-3 flex-wrap mb-1.5">
            <span className="text-[0.68rem] font-bold tracking-[0.18em] uppercase" style={{ color: "#E60023" }}>
              Written By
            </span>
            <div className="flex items-center gap-4">
              {stats.map(s => (
                <div key={s.label} className="flex items-baseline gap-1.5">
                  <span className="text-[0.82rem] font-bold" style={{ color: dark ? "#FAF8F4" : "#1A1612" }}>{s.value}</span>
                  <span className="text-[0.65rem] uppercase tracking-[0.06em]" style={{ color: dark ? "rgba(250,248,244,0.45)" : "#8C7E74" }}>{s.label}</span>
                </div>
              ))}
              <Link
                to="/about"
                className="text-[0.75rem] font-semibold transition-opacity hover:opacity-75"
                style={{ color: dark ? "rgba(250,248,244,0.8)" : "#1A1612", textDecoration: "none" }}
              >
                About →
              </Link>
            </div>
          </div>

          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 mb-3">
            <h3 className="font-['DM_Serif_Display',serif] text-[1.65rem] leading-tight m-0" style={{ color: dark ? "#FAF8F4" : "#1A1612" }}>
              {name}
            </h3>
            <span className="text-[0.8rem]" style={{ color: dark ? "rgba(250,248,244,0.5)" : "#7A6E64" }}>
              Python Full Stack Developer
            </span>
          </div>

          {specialties?.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mb-3.5">
              {specialties.map(tag => (
                <span
                  key={tag}
                  className="text-[0.7rem] font-medium px-2.5 py-0.5 rounded-full"
                  style={{
                    color: dark ? "rgba(250,248,244,0.72)" : "#5A5046",
                    background: dark ? "rgba(255,255,255,0.05)" : "#F4EFE7",
                    border: `1px solid ${dark ? "rgba(255,255,255,0.08)" : "#E7DFD3"}`,
                  }}
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          <p className="text-[0.9rem] leading-relaxed mb-5 max-w-[560px]" style={{ color: dark ? "rgba(250,248,244,0.74)" : "#4A4038" }}>
            Writing practical, tested tutorials on Python, Django, React, AI tools, and modern web development—built from real hands-on projects.
          </p>

          <div
            className="flex flex-wrap items-center justify-between gap-3 pt-4"
            style={{ borderTop: `1px solid ${dark ? "rgba(255,255,255,0.08)" : "#EDE5D9"}` }}
          >
            <div className="flex items-center gap-2">
              {socialLinks.map(s => (
                <a
                  key={s.key}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  title={s.label}
                  className="w-9 h-9 flex items-center justify-center rounded-full border transition-all duration-200 hover:-translate-y-0.5"
                  style={{
                    borderColor: dark ? "rgba(255,255,255,0.12)" : "#DDD4C7",
                    background: dark ? "rgba(255,255,255,0.04)" : "#FFFFFF",
                    color: dark ? "rgba(250,248,244,0.8)" : "#3D3530",
                  }}
                >
                  {s.icon}
                </a>
              ))}
            </div>

            <a
              href="https://www.scanyourtool.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[0.75rem] font-semibold transition-all duration-200 hover:-translate-y-0.5"
              style={{
                background: dark ? "rgba(255,255,255,0.06)" : "#F5F0E8",
                color: dark ? "#FAF8F4" : "#1A1612",
                border: `1px solid ${dark ? "rgba(255,255,255,0.1)" : "#E2D9CC"}`,
                textDecoration: "none",
              }}
            >
              <span>Try ScanYourTool (75+ Free Tools)</span>
              <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

const MorePostItem = ({ post, dark, isLast }) => (
  <Link to={`/blog/${post.slug}`} className="flex gap-3 items-start py-3 transition-opacity hover:opacity-70"
    style={{ borderBottom: isLast ? "none" : `1px solid ${dark ? "rgba(255,255,255,0.06)" : "#EAE4DC"}` }}>
    <div className="w-12 h-10 rounded-lg flex items-center justify-center text-xl flex-shrink-0"
      style={{ background: dark ? "rgba(255,255,255,0.06)" : "#F5F1EB", border: `1px solid ${dark ? "rgba(255,255,255,0.08)" : "#E5DFDA"}` }}>
      {post.emoji}
    </div>
    <div>
      <div className="text-[0.65rem] font-bold uppercase tracking-[0.07em] mb-0.5" style={{ color: "#E60023" }}>{post.tag}</div>
      <div className="text-[0.78rem] font-semibold leading-snug" style={{ color: dark ? "rgba(250,248,244,0.75)" : "#1A1612" }}>{post.title}</div>
    </div>
  </Link>
);

const ArticleTags = ({ tags, dark }) => {
  const normalized = normalizeTags(tags);
  if (!normalized.length) return null;
  return (
    <div className="mt-12 pt-8 flex items-center gap-2.5 flex-wrap" style={{ borderTop: `1px solid ${dark ? "rgba(255,255,255,0.07)" : "#EAE4DC"}` }}>
      <span className="text-[0.72rem] font-bold uppercase tracking-[0.07em]" style={{ color: dark ? "rgba(250,248,244,0.6)" : "#9C8E84" }}>Tags:</span>
      {normalized.map(tag => (
        <span key={tag}
          className="inline-block text-[0.73rem] font-semibold px-3.5 py-1.5 rounded-full border"
          style={{ background: dark ? "rgba(255,255,255,0.05)" : "#F5F1EB", color: dark ? "rgba(250,248,244,0.7)" : "#3D3530", borderColor: dark ? "rgba(255,255,255,0.09)" : "#DDD7CE", cursor: "default" }}>
          {tag}
        </span>
      ))}
    </div>
  );
};

const KeyTakeawaysBox = ({ takeaways, dark }) => {
  if (!takeaways?.length) return null;
  return (
    <div className="not-prose rounded-2xl p-6 mb-8"
      style={{ background: dark ? "rgba(230,0,35,0.06)" : "#FFF5F6", border: "1.5px solid rgba(230,0,35,0.2)" }}>
      <div className="flex items-center gap-2 mb-4">
        <span style={{ fontSize: "1.1rem" }}>🎯</span>
        <span className="font-['DM_Serif_Display',serif] text-[1.05rem]"
          style={{ color: dark ? "#FAF8F4" : "#1A1612" }}>
          Key Takeaways
        </span>
      </div>
      <ul className="space-y-2.5 list-none m-0 p-0">
        {takeaways.map((t, i) => {
          // Guard: if parser returned an object instead of string, extract first value
          const text = typeof t === "string" ? t : typeof t === "object" && t !== null
            ? Object.values(t).join(": ")
            : String(t);
          return (
            <li key={i} className="flex items-start gap-3 text-[0.87rem] leading-relaxed"
              style={{ color: dark ? "rgba(250,248,244,0.78)" : "#3D3530" }}>
              <span className="flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-[0.6rem] font-bold mt-0.5"
                style={{ background: "#E60023", color: "#fff" }}>
                {i + 1}
              </span>
              {text}
            </li>
          );
        })}
      </ul>
    </div>
  );
};

const ReactionBar = ({ slug, dark, border, supabaseUrl, supabaseKey }) => {
  const { counts, myVotes, react } = useReactions(slug, supabaseUrl, supabaseKey);
  return (
    <div className="mt-10 pt-8 flex flex-col gap-3" style={{ borderTop: `1px solid ${border}` }}>
      <p className="text-[0.72rem] font-bold uppercase tracking-[0.07em]"
        style={{ color: dark ? "rgba(250,248,244,0.6)" : "#9C8E84" }}>
        Did you find this helpful?
      </p>
      <div className="flex items-center gap-2 flex-wrap">
        {REACTIONS.map(emoji => (
          <button key={emoji} onClick={() => react(emoji)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-full border text-sm transition-all duration-200 hover:-translate-y-px"
            style={{
              background: myVotes[emoji] ? (dark ? "rgba(230,0,35,0.15)" : "#FFF0F1") : (dark ? "rgba(255,255,255,0.04)" : "#F5F1EB"),
              borderColor: myVotes[emoji] ? "rgba(230,0,35,0.35)" : (dark ? "rgba(255,255,255,0.09)" : "#DDD7CE"),
              transform: myVotes[emoji] ? "scale(1.05)" : "scale(1)",
            }}
            title={REACTION_LABELS[emoji]}
            aria-label={`React with ${REACTION_LABELS[emoji]}`}
            aria-pressed={!!myVotes[emoji]}>
            <span>{emoji}</span>
            {(counts[emoji] || 0) > 0 && (
              <span className="text-[0.72rem] font-semibold" style={{ color: dark ? "rgba(250,248,244,0.55)" : "#7A6E64" }}>
                {counts[emoji]}
              </span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
};

// FAQ structured data now comes only from the JSON-LD in SEOHead
// (microdata removed to avoid duplicate/competing FAQ markup).
const FAQSection = ({ faqs, dark, border }) => {
  const [open, setOpen] = useState(null);
  if (!faqs?.length) return null;
  return (
    <div className="mt-12 pt-8" style={{ borderTop: `1px solid ${border}` }}>
      <p className="text-[0.72rem] font-bold tracking-[0.12em] uppercase mb-2" style={{ color: "#E60023" }}>FAQ</p>
      <h2 className="font-['DM_Serif_Display',serif] text-[1.6rem] mb-6" style={{ color: dark ? "#FAF8F4" : "#1A1612" }}>
        Frequently Asked Questions
      </h2>
      <div className="space-y-2">
        {faqs.map((faq, i) => (
          <div key={i} className="rounded-xl overflow-hidden" style={{ border: `1px solid ${border}` }}>
            <button onClick={() => setOpen(open === i ? null : i)}
              className="w-full flex items-center justify-between px-5 py-4 text-left transition-colors"
              style={{ background: open === i ? (dark ? "rgba(255,255,255,0.04)" : "#F9F6F1") : "transparent" }}
              aria-expanded={open === i}>
              <span className="text-[0.88rem] font-semibold pr-4"
                style={{ color: dark ? "#FAF8F4" : "#1A1612" }}>{faq.q}</span>
              <span className="flex-shrink-0 text-lg transition-transform duration-200"
                style={{ transform: open === i ? "rotate(45deg)" : "none", color: dark ? "rgba(250,248,244,0.65)" : "#9C8E84" }}>
                +
              </span>
            </button>
            {open === i && (
              <div className="px-5 pb-5 text-[0.85rem] leading-relaxed"
                style={{ color: dark ? "rgba(250,248,244,0.65)" : "#5A5046" }}>
                <span>{faq.a}</span>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

const AISummaryCard = ({ content, dark, border }) => {
  const [state, setState] = useState("idle");
  const [summary, setSummary] = useState("");

  const generate = async () => {
    if (state === "loading" || !content) return;
    setState("loading");
    try {
      const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${import.meta.env.VITE_GROQ_API_KEY}`,
        },
        body: JSON.stringify({
          model: "openai/gpt-oss-20b",
          max_tokens: 1000,
          reasoning_effort: "low",
          messages: [{
            role: "user",
            content: `Summarize this article in exactly 3 concise bullet points. Each bullet should be one sentence capturing a key insight. Return ONLY 3 bullets using "•" as the bullet character. No preamble, no headers.\n\n${content.slice(0, 6000)}`
          }]
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        console.error("Groq error:", data);
        throw new Error(data?.error?.message || "Groq request failed");
      }
      const text = data.choices?.[0]?.message?.content?.trim();
      if (!text) throw new Error("Empty summary");
      setSummary(text);
      setState("done");
    } catch (e) {
      console.error(e);
      setState("error");
    }
  };

  return (
    <div className="rounded-2xl overflow-hidden mb-4"
      style={{ background: dark ? "rgba(255,255,255,0.03)" : "#FFFFFF", border: `1px solid ${border}` }}>
      <div className="px-5 py-3 flex items-center justify-between" style={{ borderBottom: `1px solid ${border}` }}>
        <span className="text-[0.65rem] font-bold tracking-[0.13em] uppercase"
          style={{ color: dark ? "rgba(250,248,244,0.35)" : "#9C8E84" }}>
          ✦ AI Summary
        </span>
        {state === "idle" && (
          <button onClick={generate}
            className="text-[0.68rem] font-bold px-2.5 py-1 rounded-full transition-all hover:opacity-80"
            style={{ background: "#E60023", color: "#fff" }}>
            Generate
          </button>
        )}
        {state === "done" && (
          <button onClick={() => { setState("idle"); setSummary(""); }}
            className="text-[0.68rem] opacity-50 hover:opacity-100 transition-opacity"
            style={{ color: dark ? "#FAF8F4" : "#1A1612" }}>
            Dismiss
          </button>
        )}
      </div>
      <div className="p-5">
        {state === "idle" && (
          <p className="text-[0.8rem] leading-relaxed" style={{ color: dark ? "rgba(250,248,244,0.45)" : "#7A6E64" }}>
            Get a 3-bullet AI summary of this article.
          </p>
        )}
        {state === "loading" && (
          <div className="flex items-center gap-2 text-[0.8rem]" style={{ color: dark ? "rgba(250,248,244,0.45)" : "#7A6E64" }}>
            <span className="inline-block w-3.5 h-3.5 border-2 rounded-full border-t-transparent animate-spin"
              style={{ borderColor: "#E60023", borderTopColor: "transparent" }} />
            Summarizing…
          </div>
        )}
        {state === "done" && (
          <div className="space-y-2.5">
            {summary.split("\n").filter(l => l.trim()).map((line, i) => (
              <p key={i} className="text-[0.82rem] leading-relaxed"
                style={{ color: dark ? "rgba(250,248,244,0.75)" : "#3D3530" }}>
                {line}
              </p>
            ))}
          </div>
        )}
        {state === "error" && (
          <p className="text-[0.8rem]" style={{ color: "#E60023" }}>
            Failed to generate.{" "}
            <button onClick={generate} className="underline">Retry</button>
          </p>
        )}
      </div>
    </div>
  );
};

const HighlightsPanel = ({ slug, dark, border }) => {
  const { highlights, remove } = useHighlights(slug);
  if (!highlights.length) return null;
  return (
    <div className="rounded-2xl overflow-hidden mb-4"
      style={{ background: dark ? "rgba(255,255,255,0.03)" : "#FFFFFF", border: `1px solid ${border}` }}>
      <div className="px-5 py-3" style={{ borderBottom: `1px solid ${border}` }}>
        <span className="text-[0.65rem] font-bold tracking-[0.13em] uppercase"
          style={{ color: dark ? "rgba(250,248,244,0.6)" : "#9C8E84" }}>
          ✎ Your Highlights ({highlights.length})
        </span>
      </div>
      <div className="p-4 space-y-3">
        {highlights.map(h => (
          <div key={h.id} className="group flex items-start gap-2">
            <div className="w-0.5 rounded-full flex-shrink-0 mt-1 self-stretch" style={{ background: "#E60023", minHeight: "1.2rem" }} />
            <p className="text-[0.78rem] leading-relaxed flex-1 italic"
              style={{ color: dark ? "rgba(250,248,244,0.7)" : "#3D3530" }}>
              "{h.text.slice(0, 120)}{h.text.length > 120 ? "…" : ""}"
            </p>
            <button onClick={() => remove(h.id)}
              className="opacity-0 group-hover:opacity-60 hover:!opacity-100 text-xs transition-opacity flex-shrink-0 mt-0.5"
              style={{ color: dark ? "#FAF8F4" : "#1A1612" }}
              aria-label="Remove highlight">✕</button>
          </div>
        ))}
      </div>
    </div>
  );
};

const RelatedCard = ({ post, delay, dark }) => {
  const ref = useFadeIn(delay);
  return (
    <Link ref={ref} to={`/blog/${post.slug}`}
      className="rounded-2xl overflow-hidden flex flex-col transition-all duration-300 hover:-translate-y-1"
      style={{ background: dark ? "rgba(255,255,255,0.03)" : "#FFFFFF", border: `1px solid ${dark ? "rgba(255,255,255,0.07)" : "#EAE4DC"}` }}>
      <div className="overflow-hidden bg-neutral-100 dark:bg-neutral-900" style={{ aspectRatio: "16/9" }}>
        <img src={post.image || "/fallback.jpg"} alt={post.title} width={480} height={270} loading="lazy"
          onError={(e) => { e.currentTarget.src = "/fallback.jpg"; }} decoding="async" fetchPriority="low"
          className="w-full h-full object-cover transition-transform duration-500 hover:scale-105" />
      </div>
      <div className="p-5 flex-1 flex flex-col">
        <div className="text-[0.65rem] font-bold uppercase tracking-[0.09em] mb-2" style={{ color: "#E60023" }}>{post.tag}</div>
        <h3 className="font-['DM_Serif_Display',serif] text-[1.0rem] leading-snug flex-1 mb-3" style={{ color: dark ? "#FAF8F4" : "#1A1612" }}>{post.title}</h3>
        <div className="text-[0.72rem] font-medium" style={{ color: dark ? "rgba(250,248,244,0.6)" : "#9C8E84" }}>{post.meta}</div>
      </div>
    </Link>
  );
};

const ScrollToTop = ({ show }) => (
  <button onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
    className="fixed bottom-8 right-8 w-11 h-11 flex items-center justify-center rounded-full shadow-lg transition-all duration-300 z-50 hover:scale-110"
    style={{
      background: "#1A1612", color: "#FAF8F4",
      opacity: show ? 1 : 0, pointerEvents: show ? "auto" : "none",
      transform: show ? "translateY(0)" : "translateY(12px)",
    }}
    aria-label="Scroll to top">
    <Icon d="M18 15l-6-6-6 6" />
  </button>
);

const LoadingSkeleton = ({ dark }) => (
  <div className="min-h-screen pt-28" style={{ background: dark ? "#0F0E0D" : "#FAF8F4" }}>
    <div className="max-w-[760px] mx-auto px-6 space-y-4 animate-pulse">
      <div className="h-3 rounded-full w-32" style={{ background: dark ? "rgba(255,255,255,0.07)" : "#EAE4DC" }} />
      <div className="h-10 rounded-xl w-3/4" style={{ background: dark ? "rgba(255,255,255,0.07)" : "#EAE4DC" }} />
      <div className="h-10 rounded-xl w-1/2" style={{ background: dark ? "rgba(255,255,255,0.07)" : "#EAE4DC" }} />
      <div className="h-3 rounded-full w-full mt-6" style={{ background: dark ? "rgba(255,255,255,0.05)" : "#EAE4DC" }} />
      <div className="h-3 rounded-full w-5/6" style={{ background: dark ? "rgba(255,255,255,0.05)" : "#EAE4DC" }} />
      <div className="h-56 rounded-2xl w-full mt-8" style={{ background: dark ? "rgba(255,255,255,0.05)" : "#EAE4DC" }} />
    </div>
  </div>
);

const PLACEHOLDER_HOST_RE = /^https?:\/\/(?:[a-z0-9-]+\.)?(?:example\.com|example\.org|example\.net|mysite\.com|yourdomain\.com|localhost)(?:[:/]|$)/i;

const SmartLink = ({ href = "", children }) => {
  if (PLACEHOLDER_HOST_RE.test(href)) {
    return <code>{children}</code>;
  }
  const isInternal = href.startsWith("/") || href.startsWith("#");
  if (!isAffiliateLink(href)) {
    return <a href={href} target={isInternal ? undefined : "_blank"} rel={isInternal ? undefined : "noopener noreferrer"}>{children}</a>;
  }
  const p = getPlatform(href);
  return (
    <a
      href={href}
      target="_blank"
      rel="sponsored noopener noreferrer"
      className="affiliate-chip"
      style={{
        display: "inline-flex", alignItems: "center", gap: "5px",
        padding: "2px 10px 2px 7px", margin: "0 2px",
        borderRadius: "999px", background: p.bg, color: p.color,
        fontWeight: 700, fontSize: "0.86em", textDecoration: "none",
        border: `1px solid ${p.color}33`, whiteSpace: "nowrap", verticalAlign: "middle",
      }}
    >
      <span aria-hidden="true">{p.icon}</span>
      {children}
      <span aria-hidden="true" style={{ fontSize: "0.8em" }}>↗</span>
    </a>
  );
};

const ProductCard = ({ product, dark }) => {
  const platform = getPlatform(product.link);
  const icon = product.icon || platform.icon; // product-specific icon wins over the platform default
  return (
    <a href={product.link || "#"} target="_blank" rel="sponsored noopener noreferrer"
      className="flex items-center gap-4 p-4 rounded-2xl border transition-all duration-200 hover:shadow-md hover:-translate-y-0.5"
      style={{ background: dark ? "rgba(255,255,255,0.04)" : "#FFFFFF", borderColor: dark ? "rgba(255,255,255,0.08)" : "#EAE4DC" }}>
      <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0"
        style={{ background: dark ? "rgba(255,255,255,0.07)" : "#F5F1EB" }}>{icon}</div>
      <div className="flex-1 min-w-0">
        <div className="text-[0.88rem] font-semibold leading-snug mb-0.5 truncate" style={{ color: dark ? "#FAF8F4" : "#1A1612" }}>{product.name}</div>
        <div className="flex items-center gap-2 flex-wrap">
          {product.rating && <span className="text-[0.72rem] font-bold text-amber-500">★ {product.rating}</span>}
          {product.price && <span className="text-[0.75rem] font-semibold" style={{ color: "#E60023" }}>{product.price}</span>}
          {platform.key !== "default" && (
            <span className="text-[0.6rem] font-bold px-1.5 py-0.5 rounded" style={{ background: platform.color, color: "#fff" }}>{platform.label}</span>
          )}
        </div>
      </div>
      <div className="flex-shrink-0 text-[0.72rem] font-bold px-3 py-1.5 rounded-full" style={{ background: "#E60023", color: "#fff" }}>Buy →</div>
    </a>
  );
};

const AffiliateLinksSidebar = ({ content, dark, border }) => {
  // Extract markdown links from content
  const links = useMemo(() => {
    const regex = /\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g;
    const found = [];
    let match;
    while ((match = regex.exec(content)) !== null) {
      const href = match[2];
      if (isAffiliateLink(href)) {
        const platform = getPlatform(href);
        found.push({ label: match[1], href, platform });
      }
    }
    // Deduplicate by href
    return found.filter((v, i, a) => a.findIndex(x => x.href === v.href) === i).slice(0, 8);
  }, [content]);

  if (!links.length) return null;

  return (
    <div className="rounded-2xl overflow-hidden mb-4"
      style={{ background: dark ? "rgba(255,255,255,0.03)" : "#FFFFFF", border: `1px solid ${border}` }}>
      <div className="px-5 py-3 text-[0.65rem] font-bold tracking-[0.13em] uppercase"
        style={{ color: dark ? "rgba(250,248,244,0.6)" : "#9C8E84", borderBottom: `1px solid ${border}` }}>
        🛒 Links in this post
      </div>
      <div className="p-4 flex flex-col gap-2.5">
        {links.map((item, i) => {
          const p = item.platform;
          return (
            <a key={i} href={item.href} target="_blank" rel="sponsored noopener noreferrer"
              className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl border transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm"
              style={{ background: p.bg, borderColor: `${p.color}33`, textDecoration: "none" }}>
              <span className="text-base flex-shrink-0">{p.icon}</span>
              <span className="flex-1 text-[0.78rem] font-semibold leading-snug truncate"
                style={{ color: p.color }}>
                {item.label}
              </span>
              <span className="flex-shrink-0 text-[0.65rem] font-bold px-2 py-0.5 rounded-full"
                style={{ background: p.color, color: "#fff" }}>
                {p.label} ↗
              </span>
            </a>
          );
        })}
      </div>
      <div className="px-5 pb-4 text-[0.65rem] leading-relaxed"
        style={{ color: dark ? "rgba(250,248,244,0.3)" : "#9C8E84" }}>
        🔗 Affiliate links — same price for you, small commission for me.
      </div>
    </div>
  );
};

// ═══════════════════════════════════════════════
// ARTICLE BODY PIECES — callouts, roadmap, body, CTA
// ═══════════════════════════════════════════════

// Callouts: markdown blockquotes starting with an emoji become styled cards.
//   > ⚠️ **Salary is not a milestone.** ...
//   > 🛠️ **Proof of skill:** ...
//   > 💡 **Tip:** ...
//   > ℹ️ **Note:** ...
// Any other blockquote keeps the default look.
// (Uses <div role="note">, not <aside>, so focus mode's `aside {display:none}` doesn't hide them.)

const CALLOUTS = {
  "⚠️": { label: "Heads up", light: { bg: "#FFF8E6", bd: "#F0D48A", fg: "#8A5A00" }, dark: { bg: "rgba(255,180,0,0.08)", bd: "rgba(255,200,80,0.3)", fg: "#F5C750" } },
  "🛠": { label: "Proof of skill", light: { bg: "#EEF7F1", bd: "#B9DCC5", fg: "#22543D" }, dark: { bg: "rgba(72,187,120,0.08)", bd: "rgba(72,187,120,0.3)", fg: "#7BD8A0" } },
  "💡": { label: "Tip", light: { bg: "#EEF3FF", bd: "#C4D3F7", fg: "#2A4DA0" }, dark: { bg: "rgba(90,130,255,0.08)", bd: "rgba(120,150,255,0.3)", fg: "#9DB4FF" } },
  "ℹ️": { label: "Note", light: { bg: "#F5F1EB", bd: "#DDD7CE", fg: "#5A5046" }, dark: { bg: "rgba(255,255,255,0.04)", bd: "rgba(255,255,255,0.12)", fg: "rgba(250,248,244,0.7)" } },
};

const Callout = ({ children, dark }) => {
  const text = flattenNode(children).trim();
  const key = Object.keys(CALLOUTS).find(k => text.startsWith(k));
  if (!key) return <blockquote>{children}</blockquote>;
  const c = CALLOUTS[key];
  const t = dark ? c.dark : c.light;
  return (
    <div
      role="note"
      aria-label={c.label}
      className="callout"
      style={{
        margin: "2rem 0", padding: "1.1rem 1.3rem", borderRadius: "1rem",
        background: t.bg, border: `1px solid ${t.bd}`, borderLeft: `4px solid ${t.fg}`,
        color: dark ? "rgba(250,248,244,0.82)" : "#3D3530", fontStyle: "normal", fontSize: "0.95em",
      }}>
      <div style={{ fontSize: "0.72rem", fontWeight: 700, color: t.fg, marginBottom: "0.35rem" }}>{c.label}</div>
      <div className="callout-body">{children}</div>
    </div>
  );
};

// Single place that builds react-markdown overrides (replaces the two duplicated copies).
function buildMdComponents(dark) {
  return {
    h1: ({ children, ...props }) => <h2 id={slugToId(flattenNode(children).replace(/\s+/g, " ").trim())} {...props}>{children}</h2>,
    h2: ({ children, ...props }) => <h2 id={slugToId(flattenNode(children).replace(/\s+/g, " ").trim())} {...props}>{children}</h2>,
    h3: ({ children, ...props }) => <h3 id={slugToId(flattenNode(children).replace(/\s+/g, " ").trim())} {...props}>{children}</h3>,
    img: ({ alt, ...props }) => (
      <img
        alt={alt || ""}
        width={800}
        height={450}
        loading="lazy"
        decoding="async"
        style={{ height: "auto" }}
        {...props}
      />
    ),
    a: ({ href, children }) => <SmartLink href={href}>{children}</SmartLink>,
    blockquote: ({ children }) => <Callout dark={dark}>{children}</Callout>,
    pre: ({ children }) => <InteractiveCodeBlock dark={dark}>{children}</InteractiveCodeBlock>,
    // wrap tables so wide ones scroll instead of breaking the page
    table: ({ children }) => <div style={{ overflowX: "auto" }}><table>{children}</table></div>,
    p: ({ children }) => {
      const m = flattenNode(children).trim().match(/^::youtube\[([a-zA-Z0-9_-]{11})\](?:\{caption="([^"]*)"\})?$/);
      if (m) return <YouTubeEmbed id={m[1]} caption={m[2] || ""} />;
      return <p>{children}</p>;
    },
  };
}

// Visual "at a glance" roadmap.
// Frontmatter:
//   roadmapTitle: "Frontend Developer Roadmap 2026 at a Glance"
//   roadmap: [HTML, CSS, JavaScript, ...]
// Each label is matched (case-insensitive "contains") against your "## " headings
// so the step links to its section. No match = step shown but not clickable.
// Built from <div>s (not <ol>) so the .prose ordered-list styling doesn't apply.
const RoadmapGlance = ({ items, tocItems, dark, title }) => {
  const [copied, setCopied] = useState(false);
  if (!Array.isArray(items) || !items.length) return null;

  const border = dark ? "rgba(255,255,255,0.09)" : "#E4DDD4";
  const fg = dark ? "#FAF8F4" : "#1A1612";
  const muted = dark ? "rgba(250,248,244,0.6)" : "#7A6E64";

  const steps = items.map((label, i) => {
    const needle = String(label).toLowerCase();
    const target = tocItems.find(t => t.label.toLowerCase().includes(needle));
    return { n: String(i + 1).padStart(2, "0"), label: String(label), id: target?.id };
  });

  const go = id => {
    const el = document.getElementById(id);
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 110, behavior: "smooth" });
  };

  const copy = async () => {
    const text = `${title || "Roadmap"}\n\n` + steps.map(s => `- [ ] ${s.n} ${s.label}`).join("\n");
    try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* ignore */ }
  };

  return (
    <section aria-label={title || "Roadmap at a glance"} className="my-10 rounded-2xl p-6 sm:p-8"
      style={{ background: dark ? "rgba(255,255,255,0.03)" : "#FFFFFF", border: `1px solid ${border}` }}>
      <div className="flex items-start justify-between gap-4 flex-wrap mb-6">
        <h2 className="font-['DM_Serif_Display',serif]"
          style={{ fontSize: "1.5rem", lineHeight: 1.15, color: fg, margin: 0, padding: 0, border: "none" }}>
          {title || "Roadmap at a Glance"}
        </h2>
        <button onClick={copy}
          className="inline-flex items-center gap-1.5 text-[0.75rem] font-semibold px-3.5 py-2 rounded-lg border transition-opacity hover:opacity-70"
          style={{ borderColor: border, color: copied ? "#22543D" : fg }}>
          {copied ? <><CheckIcon /> Copied</> : <><CopyIcon /> Copy as checklist</>}
        </button>
      </div>

      <div role="list" className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {steps.map((s, i) => (
          <div role="listitem" key={s.n}>
            <button
              onClick={() => s.id && go(s.id)}
              disabled={!s.id}
              className="w-full text-left flex items-center gap-3 rounded-xl px-3.5 py-3 border transition-all duration-200 enabled:hover:-translate-y-0.5 disabled:cursor-default"
              style={{ borderColor: border, background: dark ? "rgba(255,255,255,0.02)" : "#FAF8F4" }}>
              <span className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-[0.72rem] font-bold"
                style={{ background: i === steps.length - 1 ? "#E60023" : "#1A1612", color: "#FAF8F4" }}>
                {s.n}
              </span>
              <span className="text-[0.9rem] font-semibold leading-snug" style={{ color: fg }}>{s.label}</span>
              {i < steps.length - 1 && (
                <span aria-hidden="true" className="ml-auto text-[0.8rem]" style={{ color: muted }}>↓</span>
              )}
            </button>
          </div>
        ))}
      </div>
    </section>
  );
};

// Article body: intro → roadmap → sections, with a mid-article ad.
// Memoised so it doesn't re-parse the markdown on every scroll tick.
const ArticleBody = memo(function ArticleBody({ content, dark, roadmap, roadmapTitle, tocItems }) {
  const mdComponents = useMemo(() => buildMdComponents(dark), [dark]);
  const roadmapItems = useMemo(() => normalizeTags(roadmap), [roadmap]);
  const [intro, ...sections] = useMemo(() => splitSections(content), [content]);
  const mid = Math.ceil(sections.length / 2);
  const first = sections.slice(0, mid).join("\n");
  const second = sections.slice(mid).join("\n");
  const md = txt => txt.trim()
    ? <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight]} components={mdComponents}>{txt}</ReactMarkdown>
    : null;

  return (
    <>
      {md(intro)}
      <RoadmapGlance items={roadmapItems} tocItems={tocItems} dark={dark} title={roadmapTitle} />
      {md(first)}
      {second.trim() && (
        <GoogleAd dark={dark} slot={AD_SLOTS.inArticle} layout="in-article" format="fluid" height={250} label="Ad Space — In-Article" />
      )}
      {md(second)}
    </>
  );
});

// End-of-article CTA. Frontmatter (optional):
//   ctaTitle, ctaText, ctaHref, ctaLabel      (or a nested `cta:` object)
const EndCTA = ({ fm }) => {
  const cta = getCta(fm);
  if (!cta) return null;
  return (
    <section className="mt-12 rounded-2xl p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-5"
      style={{ background: "#1A1612", color: "#FAF8F4" }}>
      <div className="max-w-[460px]">
        <div className="font-['DM_Serif_Display',serif] text-[1.35rem] leading-tight mb-1.5">{cta.title}</div>
        {cta.text && <p className="text-[0.88rem] m-0" style={{ color: "rgba(250,248,244,0.7)", fontWeight: 300 }}>{cta.text}</p>}
      </div>
      <a href={cta.href} target="_blank" rel="noopener noreferrer"
        className="flex-shrink-0 text-center font-bold text-[0.85rem] px-6 py-3 rounded-full transition-opacity hover:opacity-90"
        style={{ background: "#E60023", color: "#fff", textDecoration: "none" }}>
        {cta.label || "Get started"}
      </a>
    </section>
  );
};

const PinterestPostLayout = ({ fm, content, dark, border, layoutRef, tocItems, activeId, sectionProgress, progress, readTime }) => (
  <div ref={layoutRef} className="max-w-[1280px] mx-auto px-6 pb-24 flex flex-col lg:flex-row gap-16 items-start justify-between relative">
    <main id="main-content" className="w-full lg:max-w-[calc(100%-446px)] min-w-0 flex-1">
      <article className="prose w-full">
        <ArticleBody content={content} dark={dark} tocItems={tocItems}
          roadmap={fm.roadmap} roadmapTitle={fm.roadmapTitle} />
        <EndCTA fm={fm} />
        <ArticleTags tags={fm.tags} dark={dark} />
        <AuthorBioBlock author={fm.author} dark={dark} border={border} />
        <NewsletterSubscribe
          variant="compact"
          dark={dark}
          className="mt-10"
          title="Enjoyed this guide? Get the next one by email"
        />
      </article>
    </main>
    <aside className="w-full lg:w-[380px] lg:shrink-0 z-20 self-start lg:sticky lg:top-[96px] flex flex-col gap-4" aria-label="Article actions panel">
      {fm.pinterest && (
        <a href={fm.pinterest} target="_blank" rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 py-3.5 rounded-2xl font-bold text-sm transition-all hover:opacity-90 shadow-sm"
          style={{ background: "#E60023", color: "#fff" }}>
          <PinterestIcon size={18} /> View on Pinterest
        </a>
      )}

      <SidebarCard header="In This Post" dark={dark} delay={0}>
        <SmartTOC tocItems={tocItems} activeId={activeId} sectionProgress={sectionProgress} overallProgress={progress} dark={dark} readTime={readTime} />
      </SidebarCard>

      <GoogleAd dark={dark} slot={AD_SLOTS.sidebar} format="auto" height={250} label="Ad Space — 300×250" />

                <ScanYourToolBanner dark={dark} />

      <AffiliateLinksSidebar content={content} dark={dark} border={border} fallbackIcon={fm.emoji} />

      {Array.isArray(fm.products) && fm.products.length > 0 && (
        <div className="rounded-2xl overflow-hidden" style={{ background: dark ? "rgba(255,255,255,0.03)" : "#FFFFFF", border: `1px solid ${border}` }}>

          <div className="px-5 py-3 text-[0.65rem] font-bold tracking-[0.13em] uppercase" style={{ color: dark ? "rgba(250,248,244,0.6)" : "#9C8E84", borderBottom: `1px solid ${border}` }}>Products in this post</div>
          <div className="p-4 flex flex-col gap-3">
            {fm.products.map((p, i) => <ProductCard key={i} product={p} dark={dark} />)}
          </div>
        </div>
      )}
      {Array.isArray(fm.products) && fm.products.length > 0 && (
        <p className="text-[0.68rem] leading-relaxed px-1 font-light" style={{ color: dark ? "rgba(250,248,244,0.6)" : "#9C8E84" }}>
          🔗 Some links are affiliate links. You pay the same price — I earn a small commission. Thank you for your support!
        </p>
      )}
      {Array.isArray(fm.tags) && fm.tags.length > 0 && (
        <div className="flex flex-wrap gap-2 pt-2">
          {normalizeTags(fm.tags).map(tag => (
            <span key={tag} className="text-[0.72rem] font-semibold px-3.5 py-1.5 rounded-full border"
              style={{ background: dark ? "rgba(255,255,255,0.05)" : "#F5F1EB", color: dark ? "rgba(250,248,244,0.7)" : "#3D3530", borderColor: dark ? "rgba(255,255,255,0.09)" : "#DDD7CE" }}>
              {tag}
            </span>
          ))}
        </div>
      )}
    </aside>
  </div>
);

const FloatingShareBar = ({ title, dark }) => {
  const [copied, setCopied] = useState(false);
  const [instaCopied, setInstaCopied] = useState(false);
  const url = typeof window !== "undefined" ? window.location.href : "";

  const copyLink = async () => { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2000); };
  const shareNative = async () => { if (navigator.share) { try { await navigator.share({ title, url }); } catch { /* ignore cancelled share */ } } else { copyLink(); } };
  const shareWhatsApp = () => window.open(`https://wa.me/?text=${encodeURIComponent(title + " " + url)}`, "_blank", "noopener");
  const shareFacebook = () => window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, "_blank", "noopener");
  const shareLinkedIn = () => window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`, "_blank", "noopener");
  const shareTelegram = () => window.open(`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`, "_blank", "noopener");
  const shareInstagram = async () => {
    await navigator.clipboard.writeText(url);
    setInstaCopied(true);
    setTimeout(() => { setInstaCopied(false); window.open("https://www.instagram.com", "_blank", "noopener"); }, 800);
  };

  const buttons = [
    { label: "Share", icon: <ShareIcon />, onClick: shareNative, color: dark ? "#FAF8F4" : "#1A1612" },
    { label: copied ? "Copied!" : "Copy", icon: copied ? <CheckIcon /> : <CopyIcon />, onClick: copyLink, color: copied ? "#22543D" : (dark ? "#FAF8F4" : "#1A1612") },
    { label: "WhatsApp", onClick: shareWhatsApp, color: "#25D366", icon: <svg viewBox="0 0 24 24" fill="currentColor" width={16} height={16}><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z" /></svg> },
    { label: "Telegram", onClick: shareTelegram, color: "#26A5E4", icon: <svg viewBox="0 0 24 24" fill="currentColor" width={16} height={16}><path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" /></svg> },
    { label: "Facebook", onClick: shareFacebook, color: "#1877F2", icon: <svg viewBox="0 0 24 24" fill="currentColor" width={16} height={16}><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" /></svg> },
    { label: "LinkedIn", onClick: shareLinkedIn, color: "#0A66C2", icon: <svg viewBox="0 0 24 24" fill="currentColor" width={16} height={16}><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" /></svg> },
    { label: instaCopied ? "Copied!" : "Instagram", onClick: shareInstagram, color: instaCopied ? "#22543D" : "#E1306C", icon: <svg viewBox="0 0 24 24" fill="currentColor" width={16} height={16}><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z" /></svg> },
  ];

  return (
    <div className="fixed left-6 top-1/2 -translate-y-1/2 z-50 flex-col gap-2 hidden 2xl:flex" data-floating-share style={{ animation: "fadeUp 0.6s ease forwards" }}>
      {buttons.map((btn) => (
        <button key={btn.label} onClick={btn.onClick} title={btn.label}
          className="group relative w-10 h-10 flex items-center justify-center rounded-full shadow-md transition-all duration-200 hover:scale-110 hover:-translate-x-1"
          style={{ background: dark ? "rgba(255,255,255,0.06)" : "#FFFFFF", border: `1px solid ${dark ? "rgba(255,255,255,0.1)" : "#EAE4DC"}`, color: btn.color }}
          aria-label={btn.label}>
          {btn.icon}
          <span className="absolute left-12 px-2.5 py-1 rounded-lg text-[0.7rem] font-semibold whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-all duration-200 -translate-x-1 group-hover:translate-x-0"
            style={{ background: dark ? "#FAF8F4" : "#1A1612", color: dark ? "#1A1612" : "#FAF8F4" }}>
            {btn.label}
          </span>
        </button>
      ))}
    </div>
  );
};

// ═══════════════════════════════════════════════
// COMMENT SECTION
// ═══════════════════════════════════════════════

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_PUBLISHABLE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

const CommentSection = ({ slug, dark }) => {
  const border = dark ? "rgba(255,255,255,0.07)" : "#EAE4DC";
  const [comments, setComments] = useState([]);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `${SUPABASE_URL}/rest/v1/comments?slug=eq.${encodeURIComponent(slug)}&approved=eq.true&order=created_at.desc`,
          { headers: { apikey: SUPABASE_PUBLISHABLE_KEY, Authorization: `Bearer ${SUPABASE_PUBLISHABLE_KEY}` } }
        );
        const data = await res.json();
        if (active) setComments(Array.isArray(data) ? data : []);
      } catch { if (active) setComments([]); }
      finally { if (active) setLoading(false); }
    })();
    return () => { active = false; };
  }, [slug, reloadTick]);

  const submit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !message.trim()) return;
    setSubmitting(true); setError("");
    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/comments`, {
        method: "POST",
        headers: { apikey: SUPABASE_PUBLISHABLE_KEY, Authorization: `Bearer ${SUPABASE_PUBLISHABLE_KEY}`, "Content-Type": "application/json", Prefer: "return=minimal" },
        body: JSON.stringify({ slug, name: name.trim(), message: message.trim() }),
      });
      if (!res.ok) throw new Error();
      setDone(true); setName(""); setMessage("");
      setTimeout(() => { setDone(false); setReloadTick((n) => n + 1); }, 2000);
    } catch { setError("Failed to post comment. Please try again."); }
    finally { setSubmitting(false); }
  };

  const inputStyle = { width: "100%", padding: "10px 14px", borderRadius: "10px", border: `1.5px solid ${dark ? "rgba(255,255,255,0.1)" : "#DDD7CE"}`, background: dark ? "rgba(255,255,255,0.05)" : "#FAF8F4", color: dark ? "#FAF8F4" : "#1A1612", fontSize: "0.88rem", outline: "none", fontFamily: "Outfit, sans-serif", boxSizing: "border-box" };

  return (
    <section className="max-w-[1280px] mx-auto px-6 py-16" style={{ borderTop: `1px solid ${border}` }}>
      <div className="max-w-[760px] mx-auto">
        <p className="text-[0.72rem] font-bold tracking-[0.12em] uppercase mb-2" style={{ color: "#E60023" }}>Discussion</p>
        <h2 className="font-['DM_Serif_Display',serif] text-[1.9rem] mb-10" style={{ color: dark ? "#FAF8F4" : "#1A1612" }}>
          {loading ? "Comments" : `${comments.length} Comment${comments.length !== 1 ? "s" : ""}`}
        </h2>
        <div className="rounded-2xl p-6 mb-10" style={{ background: dark ? "rgba(255,255,255,0.03)" : "#FFFFFF", border: `1px solid ${border}` }}>
          <div className="text-[0.85rem] font-semibold mb-4" style={{ color: dark ? "#FAF8F4" : "#1A1612" }}>Leave a comment</div>
          <form onSubmit={submit} className="flex flex-col gap-3">
            <input type="text" placeholder="Your name" value={name} onChange={e => setName(e.target.value)} required maxLength={60} style={inputStyle} />
            <textarea placeholder="Write your comment..." value={message} onChange={e => setMessage(e.target.value)} required maxLength={1000} rows={4} style={{ ...inputStyle, resize: "vertical", lineHeight: 1.6 }} />
            {error && <p className="text-[0.78rem]" style={{ color: "#E60023" }}>{error}</p>}
            <button type="submit" disabled={submitting || !name.trim() || !message.trim()}
              className="self-start px-6 py-2.5 rounded-xl text-[0.82rem] font-bold transition-all hover:opacity-80 disabled:opacity-40"
              style={{ background: done ? "#22543D" : "#1A1612", color: "#FAF8F4", cursor: submitting ? "wait" : "pointer" }}>
              {done ? "✓ Posted!" : submitting ? "Posting..." : "Post Comment"}
            </button>
          </form>
        </div>
        {loading ? (
          <div className="space-y-4">{[1, 2].map(i => <div key={i} className="animate-pulse rounded-2xl p-5 h-24" style={{ background: dark ? "rgba(255,255,255,0.04)" : "#F5F1EB" }} />)}</div>
        ) : comments.length === 0 ? (
          <div className="text-center py-14 rounded-2xl" style={{ background: dark ? "rgba(255,255,255,0.02)" : "#F9F6F1", border: `1px dashed ${border}` }}>
            <div className="text-3xl mb-3">💬</div>
            <p className="text-[0.88rem]" style={{ color: dark ? "rgba(250,248,244,0.65)" : "#9C8E84" }}>No comments yet. Be the first!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {comments.map(c => (
              <div key={c.id} className="rounded-2xl p-5" style={{ background: dark ? "rgba(255,255,255,0.03)" : "#FFFFFF", border: `1px solid ${border}` }}>
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0" style={{ background: "#1A1612", color: "#FAF8F4" }}>{c.name[0]?.toUpperCase()}</div>
                  <div>
                    <div className="text-[0.85rem] font-semibold" style={{ color: dark ? "#FAF8F4" : "#1A1612" }}>{c.name}</div>
                    <div className="text-[0.72rem]" style={{ color: dark ? "rgba(250,248,244,0.6)" : "#9C8E84" }}>
                      {new Date(c.created_at).toLocaleDateString("en-IN", { year: "numeric", month: "short", day: "numeric" })}
                    </div>
                  </div>
                </div>
                <p className="text-[0.88rem] leading-relaxed" style={{ color: dark ? "rgba(250,248,244,0.7)" : "#3D3530" }}>{c.message}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

const PrevNextNav = ({ allPosts, currentSlug, dark }) => {
  if (!allPosts?.length) return null;

  const currentIdx = allPosts.findIndex(p => p.slug === currentSlug);
  const newerPost = currentIdx > 0 ? allPosts[currentIdx - 1] : null;
  const olderPost = currentIdx < allPosts.length - 1 ? allPosts[currentIdx + 1] : null;

  if (!newerPost && !olderPost) return null;

  const border = dark ? "rgba(255,255,255,0.07)" : "#EAE4DC";
  const bg = dark ? "rgba(255,255,255,0.03)" : "#FFFFFF";

  return (
    <div className="max-w-[1280px] mx-auto px-6 pb-16">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4"
        style={{ borderTop: `1px solid ${border}`, paddingTop: "2.5rem" }}>
        {olderPost && (
          <Link to={`/blog/${olderPost.slug}`}
            className="group flex flex-col gap-2 p-5 rounded-2xl border transition-all duration-300 hover:-translate-y-1"
            style={{ background: bg, borderColor: border, textDecoration: "none" }}>
            <span className="text-[0.68rem] font-bold uppercase tracking-widest"
              style={{ color: dark ? "rgba(250,248,244,0.6)" : "#9C8E84" }}>← Older Post</span>
            <span className="font-['DM_Serif_Display',serif] text-[1rem] leading-snug group-hover:text-[#E60023] transition-colors"
              style={{ color: dark ? "#FAF8F4" : "#1A1612" }}>{olderPost.title}</span>
          </Link>
        )}
        {newerPost && (
          <Link to={`/blog/${newerPost.slug}`}
            className="group flex flex-col gap-2 p-5 rounded-2xl border transition-all duration-300 hover:-translate-y-1 sm:text-right sm:items-end"
            style={{ background: bg, borderColor: border, textDecoration: "none" }}>
            <span className="text-[0.68rem] font-bold uppercase tracking-widest"
              style={{ color: dark ? "rgba(250,248,244,0.6)" : "#9C8E84" }}>Newer Post →</span>
            <span className="font-['DM_Serif_Display',serif] text-[1rem] leading-snug group-hover:text-[#E60023] transition-colors"
              style={{ color: dark ? "#FAF8F4" : "#1A1612" }}>{newerPost.title}</span>
          </Link>
        )}
      </div>
    </div>
  );
};

function useViewCount(slug) {
  const [views, setViews] = useState(null);

  useEffect(() => {
    if (!slug || !SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY || !hasConsent()) return;

    const track = async () => {
      try {
        const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/increment_view`, {
          method: "POST",
          headers: {
            apikey: SUPABASE_PUBLISHABLE_KEY,
            Authorization: `Bearer ${SUPABASE_PUBLISHABLE_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ slug: slug }),
        });
        const count = await res.json();
        if (typeof count === "number") setViews(count);
      } catch { /* silent */ }
    };

    track();
  }, [slug]);

  return views;
}

// ═══════════════════════════════════════════════
// YOUTUBE EMBED
// ═══════════════════════════════════════════════

const YouTubeEmbed = ({ id, caption }) => {
  const [loaded, setLoaded] = useState(false);
  const [dark, setDark] = useState(
    () => typeof document !== "undefined" && document.documentElement.getAttribute("data-theme") === "dark"
  );

  useEffect(() => {
    const observer = new MutationObserver(() => {
      setDark(document.documentElement.getAttribute("data-theme") === "dark");
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => observer.disconnect();
  }, []);

  if (!id) return null;

  return (
    <div
      className="my-8 rounded-2xl overflow-hidden"
      style={{ border: `1px solid ${dark ? "rgba(255,255,255,0.07)" : "#EAE4DC"}` }}
    >
      {!loaded ? (
        <div
          onClick={() => setLoaded(true)}
          className="relative cursor-pointer group"
          style={{ aspectRatio: "16/9", background: "#000" }}
        >
          <img decoding="async" fetchPriority="low"
            src={`https://img.youtube.com/vi/${id}/maxresdefault.jpg`}
            alt={caption || "YouTube video"}
            width={1280}
            height={720}
            className="w-full h-full object-cover opacity-80 group-hover:opacity-60 transition-opacity duration-300"
            onError={e => { e.currentTarget.src = `https://img.youtube.com/vi/${id}/hqdefault.jpg`; }}
          />
          <div className="absolute inset-0 flex items-center justify-center">
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center transition-transform duration-200 group-hover:scale-110"
              style={{ background: "#E60023" }}
            >
              <svg viewBox="0 0 24 24" fill="white" width={28} height={28}>
                <path d="M8 5v14l11-7z" />
              </svg>
            </div>
          </div>
          <div className="absolute bottom-3 right-3 bg-black/60 px-2 py-0.5 rounded text-white text-xs font-bold">
            ▶ YouTube
          </div>
        </div>
      ) : (
        <div
          style={{ aspectRatio: "16/9", position: "relative" }}
        >
          <iframe
            src={`https://www.youtube.com/embed/${id}?autoplay=1&rel=0&playsinline=1`}
            title={caption || "YouTube video"}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            style={{
              position: "absolute",
              top: 0, left: 0,
              width: "100%",
              height: "100%",
              border: "none",
            }}
          />
        </div>
      )}

      {caption && (
        <div
          className="px-5 py-3 text-[0.78rem] text-center font-medium"
          style={{
            color: dark ? "rgba(250,248,244,0.55)" : "#7A6E64",
            borderTop: `1px solid ${dark ? "rgba(255,255,255,0.06)" : "#EAE4DC"}`,
          }}
        >
          {caption}
        </div>
      )}
    </div>
  );
};

// ═══════════════════════════════════════════════
// MAIN EXPORT
// ═══════════════════════════════════════════════

export default function ReadBlog() {
  const { slug } = useParams();
  const loaderData = useLoaderData();
  const initialPost = loaderData?.post;
  const initialManifestPosts = (loaderData?.manifest?.posts || []).filter((p) => !p.noindex);

  const [content, setContent] = useState(initialPost?.content || "");
  const [fm, setFm] = useState(initialPost?.frontmatter || {});
  const [tocItems, setTocItems] = useState(initialPost ? buildTOC(initialPost.content) : []);
  const [loading, setLoading] = useState(!initialPost && !loaderData);
  const [error, setError] = useState(loaderData ? !initialPost : false);
  const [bookmarked, setBookmarked] = useState(false);
  const [dark, toggleDark] = useDarkMode();
  const [fontSize, incFont, decFont] = useFontSize();
  const [fontFamily, cycleFontFamily] = useFontFamily();
  const [speaking, toggleSpeech] = useSpeechReader(content);
  const progress = useReadingProgress();
  const { activeId, sectionProgress } = useActiveTOC(tocItems);
  const showScrollTop = useScrollToTop();
  const [selTooltip, setSelTooltip] = useSelectionToolbar();
  const [morePosts, setMorePosts] = useState(
    initialManifestPosts.filter(p => p.slug && p.slug !== slug).slice(0, 6)
  );
  const [allPosts, setAllPosts] = useState(initialManifestPosts);

  const [readingMode, toggleReadingMode] = useReadingMode();
  const streak = useReadingStreak();
  const { save: saveHighlight } = useHighlights(slug);
  const readTime = useMemo(() => content ? estimateReadTime(content) : null, [content]);
  const views = useViewCount(slug);

  const layoutRef = useRef(null);
  const sidebarScrollRef = useRef(null);

  useSyncedSidebarScroll(sidebarScrollRef, layoutRef);

  const [prevSlug, setPrevSlug] = useState(slug);
  if (prevSlug !== slug) {
    setPrevSlug(slug);
    if (loaderData && !initialPost) {
      setError(true);
      setLoading(false);
    } else if (initialPost && initialPost.frontmatter?.title) {
      setFm(initialPost.frontmatter);
      setContent(initialPost.content);
      setTocItems(buildTOC(initialPost.content));
      setAllPosts(initialManifestPosts);
      setMorePosts(initialManifestPosts.filter(p => p.slug && p.slug !== slug).slice(0, 6));
      setLoading(false);
      setError(false);
    } else {
      setLoading(true);
      setError(false);
    }
  }

  useEffect(() => {
    if (!slug) return;
    window.scrollTo({ top: 0, behavior: "instant" });

    if (loaderData && !initialPost) return;

    // React Router's loader already fetched this slug — sync bookmarks and skip manual fetch.
    if (initialPost && initialPost.frontmatter?.title) {
      try {
        const storedBookmarks = JSON.parse(localStorage.getItem("bookmarks") || "[]");
        queueMicrotask(() => setBookmarked(storedBookmarks.includes(slug)));
      } catch { /* ignore */ }
      return;
    }

    const loadBlog = async () => {
      try {
        const currentRes = await fetch(`/blogs/${slug}.md`);
        if (!currentRes.ok) throw new Error("BLOG_NOT_FOUND");

        const contentType = currentRes.headers.get("content-type") || "";
        if (contentType.includes("text/html")) throw new Error("BLOG_NOT_FOUND");

        const raw = await currentRes.text();

        if (raw.trimStart().startsWith("<!doctype") || raw.trimStart().startsWith("<html")) {
          throw new Error("BLOG_NOT_FOUND");
        }

        const { data, content: body } = sharedParseFrontmatter(raw);

        // Strip HTML comments like <!-- ... --> outside fenced/inline code
        const cleanBody = body
          .replace(/(```[\s\S]*?```|~~~[\s\S]*?~~~|`[^`\n]*`)|<!--[\s\S]*?-->/g, (m, code) => code || "")
          .trim();

        setFm(data);
        setContent(cleanBody);
        setTocItems(buildTOC(cleanBody));
        const storedBookmarks = JSON.parse(localStorage.getItem("bookmarks") || "[]");
        setBookmarked(storedBookmarks.includes(slug));

        try {
          const manifestRes = await fetch("/blogs/manifest.json");
          if (!manifestRes.ok) { setMorePosts([]); setAllPosts([]); return; }

          const manifestType = manifestRes.headers.get("content-type") || "";
          if (manifestType.includes("text/html")) { setMorePosts([]); setAllPosts([]); return; }

          const manifest = await manifestRes.json();
          const posts = (manifest.posts || []).filter((p) => !p.noindex);
          setAllPosts(posts);
          setMorePosts(posts.filter(p => p.slug && p.slug !== slug).slice(0, 6));
        } catch { setMorePosts([]); setAllPosts([]); }
      } catch (err) {
        console.error(err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    loadBlog();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  const toggleBookmark = () => {
    setBookmarked((prev) => {
      const stored = JSON.parse(localStorage.getItem("bookmarks") || "[]");
      const next = prev ? stored.filter(s => s !== slug) : [...stored, slug];
      localStorage.setItem("bookmarks", JSON.stringify(next));
      return !prev;
    });
  };

  if (loading) return <LoadingSkeleton dark={dark} />;
  if (error) return <NotFound />;

  const bg = dark ? "#0F0E0D" : "#FAF8F4";
  const border = dark ? "rgba(255,255,255,0.07)" : "#EAE4DC";

  return (
    <>
      <SEOHead frontmatter={fm} slug={slug} content={content} morePosts={morePosts} />
      <style>{`
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(18px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to   { transform: rotate(360deg); }
        }
        @keyframes ttsPulse {
          0%, 100% { opacity: 1; }
          50%       { opacity: 0.5; }
        }

        html { scroll-behavior: smooth; overflow-anchor: none; }
        html, body { min-height: 100%; overflow-anchor: none; }

        body {
          font-family: 'Outfit', sans-serif;
          background: ${bg};
          color: ${dark ? "#FAF8F4" : "#1A1612"};
          overflow-x: hidden;
          transition: background 0.3s, color 0.3s;
        }

        .ad-wrapper:has(ins.adsbygoogle[data-ad-status="unfilled"]) { display: none !important; }

        ::selection { background: #E6002326; color: ${dark ? "#FAF8F4" : "#1A1612"}; }

        [data-reading-mode="on"] [data-floating-share],
        [data-reading-mode="on"] .ad-wrapper {
          display: none !important;
        }
        [data-reading-mode="on"] aside {
          display: none !important;
        }
        [data-reading-mode="on"] #main-content {
          max-width: 100% !important;
          width: 100% !important;
          flex: 1 1 100% !important;
          margin: 0 !important;
        }
        [data-reading-mode="on"] .prose {
          max-width: none !important;
          font-size: 18px !important;
          line-height: 1.95 !important;
        }

        .prose {
          font-size: ${fontSize}px;
          font-family: ${fontFamily === "serif" ? "Georgia, 'Times New Roman', serif" : fontFamily === "mono" ? "'Fira Code', monospace" : "inherit"};
          line-height: 1.85;
          color: ${dark ? "rgba(250,248,244,0.78)" : "#3D3530"};
          min-width: 0;
          max-width: 100%;
        }
        .prose p { margin-bottom: 1.55rem; font-weight: 300; }
        .prose h1, .prose h2 {
          font-family: 'DM Serif Display', serif;
          font-size: 1.8rem; line-height: 1.12;
          color: ${dark ? "#FAF8F4" : "#1A1612"};
          margin: 2.5rem 0 1rem;
          letter-spacing: -0.015em;
          scroll-margin-top: 96px;
        }
        .prose h2 { font-size: 1.65rem; border-bottom: 1px solid ${border}; padding-bottom: 0.5rem; }
        .prose h3 {
          font-family: 'DM Serif Display', serif;
          font-size: 1.3rem;
          color: ${dark ? "#FAF8F4" : "#1A1612"};
          margin: 2rem 0 0.75rem;
          scroll-margin-top: 96px;
        }
        .prose h4 { font-size: 1rem; font-weight: 700; color: ${dark ? "#FAF8F4" : "#1A1612"}; margin: 1.5rem 0 0.5rem; }
        .prose strong { color: ${dark ? "#FAF8F4" : "#1A1612"}; font-weight: 700; }
        .prose em { font-style: italic; }
        .prose a { color: #E60023; text-decoration: underline; text-underline-offset: 3px; text-decoration-thickness: 1px; overflow-wrap: anywhere; }
        .prose a:hover { opacity: 0.7; }
        .prose hr { border: none; border-top: 1px solid ${border}; margin: 2.5rem 0; }
        .prose blockquote {
          margin: 2rem 0; padding: 1.4rem 1.75rem;
          border-left: 3px solid #E60023;
          background: ${dark ? "rgba(230,0,35,0.05)" : "#FFF5F5"};
          border-radius: 0 1rem 1rem 0;
          font-style: italic; color: ${dark ? "rgba(250,248,244,0.65)" : "#5A5046"};
        }
        .prose code {
          font-family: 'Fira Code', monospace;
          background: ${dark ? "rgba(255,255,255,0.07)" : "#F0EBE3"};
          padding: 0.15em 0.45em; border-radius: 5px; font-size: 0.87em;
          color: ${dark ? "#F2BFBE" : "#1A1612"};
          overflow-wrap: anywhere;
          word-break: break-word;
        }
        .prose pre {
          background: #1A1612; color: #FAF8F4;
          padding: 1.5rem; border-radius: 1rem;
          overflow-x: auto; max-width: 100%; margin: 2rem 0;
          font-size: 0.87rem; line-height: 1.6;
        }
        .prose pre code { background: transparent; padding: 0; color: inherit; font-size: inherit; overflow-wrap: normal; word-break: normal; }
        .prose table { width: 100%; margin: 2rem 0; border-collapse: collapse; text-align: left; font-size: 0.9rem; }
        .prose th { font-weight: 700; padding: 0.75rem 1rem; border-bottom: 2px solid ${border}; color: ${dark ? "#FAF8F4" : "#1A1612"}; }
        .prose td { padding: 0.75rem 1rem; border-bottom: 1px solid ${border}; color: ${dark ? "rgba(250,248,244,0.7)" : "#5A5046"}; }
        .prose ol { counter-reset: step; list-style: none; margin: 1.5rem 0; }
        .prose ol > li { counter-increment: step; position: relative; padding-left: 2.75rem; margin-bottom: 1rem; }
        .prose ol > li::before {
          content: counter(step);
          position: absolute; left: 0; top: 0.05em;
          width: 1.75rem; height: 1.75rem;
          background: #1A1612; color: #FAF8F4;
          border-radius: 50%; display: flex; align-items: center; justify-content: center;
          font-size: 0.7rem; font-weight: 700;
        }
        .prose ul { list-style: none; margin: 1.5rem 0; padding-left: 0; }
        .prose ul > li { padding-left: 1.5rem; margin-bottom: 0.65rem; position: relative; font-weight: 300; }
        .prose ul > li::before { content: '—'; position: absolute; left: 0; color: #E60023; font-weight: 700; }
        .prose img { width: 100%; border-radius: 1rem; margin: 2rem 0; border: 1px solid ${border}; }

        /* Callouts (blockquotes that start with ⚠️ 🛠️ 💡 ℹ️) */
        .prose .callout-body p { margin-bottom: 0.6rem; font-weight: 400; }
        .prose .callout-body p:last-child { margin-bottom: 0; }
        .prose .callout-body ul, .prose .callout-body ol { margin: 0.6rem 0 0; }

        /* Prevent .prose list/counter rules from leaking into .not-prose components (e.g., SeriesBox) */
        .prose .not-prose ol { counter-reset: none; margin: 0; padding: 0; list-style: none; }
        .prose .not-prose ol li { counter-increment: none; padding-left: 0; margin-bottom: 0; }
        .prose .not-prose ol li::before { content: none; display: none; }
        .prose .not-prose ul { margin: 0; padding: 0; list-style: none; }
        .prose .not-prose ul li { padding-left: 0; margin-bottom: 0; font-weight: inherit; }
        .prose .not-prose ul li::before { content: none; display: none; }

        .affiliate-chip { transition: transform .15s ease, box-shadow .15s ease, filter .15s ease; }
        .affiliate-chip:hover { transform: translateY(-2px); box-shadow: 0 3px 10px rgba(0,0,0,.15); filter: brightness(1.04); }
        .affiliate-chip:active { transform: translateY(0); }

        .no-scrollbar { scrollbar-width: none; }
        .no-scrollbar::-webkit-scrollbar { display: none; }

        @media (max-width: 1023px) {
          aside { position: relative !important; top: 0 !important; max-height: none !important; overflow-y: visible !important; }
          /* clear the fixed navbar + progress bar + mobile section bar */
          .prose h2, .prose h3 { scroll-margin-top: 120px; }
        }
      `}</style>

      <SelectionToolbar tooltip={selTooltip} onClose={() => setSelTooltip(null)} dark={dark} onHighlight={saveHighlight} />
      <ScrollToTop show={showScrollTop} dark={dark} />
      <FloatingShareBar title={fm.title} dark={dark} />

      <div style={{ background: bg, minHeight: "100vh" }}>
        <ProgressBar progress={progress} />
        <MobileSectionBar tocItems={tocItems} activeId={activeId} progress={progress} dark={dark} />

        <Navbar
          dark={dark} toggleDark={toggleDark}
          fontSize={fontSize} incFont={incFont} decFont={decFont}
          fontFamily={fontFamily} cycleFontFamily={cycleFontFamily}
          speaking={speaking} toggleSpeech={toggleSpeech}
          readingMode={readingMode} toggleReadingMode={toggleReadingMode}
          timeLeft={readTime ? Math.max(1, Math.round(readTime * (1 - progress / 100))) : null}
          content={content}
        />

        <Breadcrumb category={fm.category} title={fm.title} dark={dark} />

        <ArticleHeader
          fm={fm} readTime={readTime} dark={dark}
          onBookmark={toggleBookmark} bookmarked={bookmarked}
          streak={streak} views={views}
        />

        <HeroImage src={fm.image} alt={fm.imageAlt || fm.title} dark={dark} />

        <div className="max-w-[1280px] mx-auto px-6 mb-8">
          <GoogleAd dark={dark} slot={AD_SLOTS.headerBanner} format="horizontal" height={90} label="Ad Space — 728×90" />
        </div>

        {fm.type === "pinterest" ? (
          <PinterestPostLayout
            fm={fm} content={content} dark={dark} fontSize={fontSize} border={border} layoutRef={layoutRef}
            tocItems={tocItems} activeId={activeId} sectionProgress={sectionProgress} progress={progress} slug={slug}
            readTime={readTime}
          />
        ) : (
          <div ref={layoutRef} className="max-w-[1280px] mx-auto px-6 pb-24 flex flex-col lg:flex-row gap-16 items-start justify-between relative">

            {/* ARTICLE */}
            <main id="main-content" className="w-full lg:max-w-[calc(100%-386px)] min-w-0 flex-1">
              <article className="prose w-full">

                <SeriesBox fm={fm} allPosts={allPosts} currentSlug={slug} dark={dark} />

                <KeyTakeawaysBox takeaways={fm.takeaways} dark={dark} />

                <ArticleBody content={content} dark={dark} tocItems={tocItems}
                  roadmap={fm.roadmap} roadmapTitle={fm.roadmapTitle} />

                <EndCTA fm={fm} />

                <SeriesBox fm={fm} allPosts={allPosts} currentSlug={slug} dark={dark} />

                <ReactionBar slug={slug} dark={dark} border={border} supabaseUrl={SUPABASE_URL} supabaseKey={SUPABASE_PUBLISHABLE_KEY} />

                <ArticleTags tags={fm.tags} dark={dark} />

                <FAQSection faqs={fm.faqs} dark={dark} border={border} />

                <AuthorBioBlock author={fm.author} dark={dark} border={border} />

                <NewsletterSubscribe
                  variant="compact"
                  dark={dark}
                  className="mt-10"
                  title="Enjoyed this guide? Get the next one by email"
                />
              </article>
            </main>

            {/* SIDEBAR */}
            <aside className="w-full lg:w-[320px] lg:shrink-0 z-20 self-start lg:sticky lg:top-[96px]" aria-label="Article sidebar">
              <div ref={sidebarScrollRef} className="no-scrollbar w-full pb-4">

                <SidebarCard header="In This Post" dark={dark} delay={0}>
                  <SmartTOC key={slug} tocItems={tocItems} activeId={activeId} sectionProgress={sectionProgress} overallProgress={progress} dark={dark} readTime={readTime} />
                </SidebarCard>

                <GoogleAd dark={dark} slot={AD_SLOTS.sidebar} format="auto" height={250} label="Ad Space — 300×250" />

                <ScanYourToolBanner dark={dark} />

                <AISummaryCard content={content} dark={dark} border={border} />

                <AffiliateLinksSidebar content={content} dark={dark} border={border} fallbackIcon={fm.emoji} />

                <HighlightsPanel slug={slug} dark={dark} border={border} />

                <SidebarCard header="About the Author" dark={dark} delay={80}>
                  <AuthorCard author={fm.author} dark={dark} />
                </SidebarCard>

                <SidebarCard header="More Posts" dark={dark} delay={240}>
                  {morePosts.length > 0 ? (
                    morePosts.map((p, i) => <MorePostItem key={p.slug || i} post={p} dark={dark} isLast={i === morePosts.length - 1} />)
                  ) : (
                    <div className="text-[0.8rem]" style={{ color: dark ? "rgba(250,248,244,0.655)" : "#7A6E64" }}>No more posts available.</div>
                  )}
                </SidebarCard>
              </div>
            </aside>
          </div>
        )}

        <PrevNextNav allPosts={allPosts} currentSlug={slug} dark={dark} />

        <CommentSection slug={slug} dark={dark} />

        <div className="max-w-[1280px] mx-auto px-6 mb-4">
          <GoogleAd dark={dark} slot={AD_SLOTS.footerBanner} format="horizontal" height={90} label="Ad Space — 728×90" />
        </div>

        {/* RELATED */}
        <section className="max-w-[1280px] mx-auto px-6 pt-16 pb-24 border-t z-30 relative" style={{ borderColor: border, background: bg }}>
          <div className="mb-8">
            <p className="text-[0.72rem] font-bold tracking-[0.12em] uppercase mb-2" style={{ color: "#E60023" }}>Keep Reading</p>
            <h2 className="font-['DM_Serif_Display',serif] text-[1.9rem]" style={{ color: dark ? "#FAF8F4" : "#1A1612" }}>You might also like</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {(() => {
              const currentIdx = allPosts.findIndex(p => p.slug === slug);
              const prevSlug = currentIdx > 0 ? allPosts[currentIdx - 1]?.slug : null;
              const nextSlug = currentIdx < allPosts.length - 1 ? allPosts[currentIdx + 1]?.slug : null;
              const related = morePosts
                .filter(p => p.slug !== prevSlug && p.slug !== nextSlug)
                .slice(0, 3);
              return related.length > 0
                ? related.map((p, i) => <RelatedCard key={p.slug || i} post={p} delay={i * 80} dark={dark} />)
                : <div className="text-sm" style={{ color: dark ? "rgba(250,248,244,0.655)" : "#7A6E64" }}>No related posts available.</div>;
            })()}
          </div>
        </section>

        {/* FOOTER */}
        <footer className="relative z-10 overflow-hidden" style={{ background: "#0F0E0D" }}>

          <div className="h-px w-full"
            style={{ background: "linear-gradient(90deg, transparent, #E60023, transparent)" }} />

          <div className="max-w-[1280px] mx-auto px-6 pt-16 pb-10">

            <div className="flex flex-col lg:flex-row justify-between gap-12 pb-12"
              style={{ borderBottom: "1px solid rgba(250,248,244,0.07)" }}>

              <div className="max-w-[320px]">
                <Link to="/"
                  className="font-['DM_Serif_Display',serif] text-[2rem] mb-3 inline-block"
                  style={{ color: "#FAF8F4", textDecoration: "none" }}>
                  Veeresh<span style={{ color: "#E60023" }}>.</span>
                </Link>
                <p className="text-[0.82rem] leading-relaxed mb-6"
                  style={{ color: "rgba(250,248,244,0.65)" }}>
                  Practical Python, Django, React, SQL &amp; AI guides for beginner developers. Based in Hubballi, India.
                </p>
                <div className="flex items-center gap-3">
                  <a href={SITE.pinterestUrl} target="_blank" rel="noopener noreferrer"
                    className="w-9 h-9 rounded-full flex items-center justify-center transition-all duration-200 hover:scale-110 hover:opacity-90"
                    style={{ background: "#E60023", color: "#fff" }}
                    aria-label="Pinterest">
                    <PinterestIcon size={15} />
                  </a>
                  <a href={`mailto:${SITE.email}`}
                    className="w-9 h-9 rounded-full flex items-center justify-center transition-all duration-200 hover:scale-110 hover:opacity-90"
                    style={{ background: "rgba(255,255,255,0.08)", color: "#fff" }}
                    aria-label="Email">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}
                      strokeLinecap="round" strokeLinejoin="round" width={15} height={15}>
                      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2zM22 6l-10 7L2 6" />
                    </svg>
                  </a>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 gap-8 lg:gap-16">

                <div>
                  <div className="text-[0.65rem] font-bold tracking-[0.15em] uppercase mb-4"
                    style={{ color: "#E60023" }}>
                    Explore
                  </div>
                  <ul className="space-y-2.5 list-none m-0 p-0">
                    {[
                      { label: "All Posts", to: "/blog" },
                      { label: "Categories", to: "/categories" },
                      { label: "Newsletter", to: "/newsletter" },
                      { label: "Saved Posts", to: "/saved" },
                      { label: "ScanYourTool (Free Tools) ↗", href: "https://www.scanyourtool.com/", external: true },
                      { label: "GitHub ↗", href: AUTHOR_SOCIALS.github, external: true },
                    ].map(link => (
                      <li key={link.label}>
                        {link.external ? (
                          <a href={link.href} target="_blank" rel="noopener noreferrer"
                            className="text-[0.8rem] transition-all duration-200 hover:opacity-100 hover:translate-x-1 inline-block"
                            style={{ color: "rgba(250,248,244,0.655)", textDecoration: "none" }}>
                            {link.label}
                          </a>
                        ) : (
                          <Link to={link.to}
                            className="text-[0.8rem] transition-all duration-200 hover:opacity-100 hover:translate-x-1 inline-block"
                            style={{ color: "rgba(250,248,244,0.655)", textDecoration: "none" }}>
                            {link.label}
                          </Link>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <div className="text-[0.65rem] font-bold tracking-[0.15em] uppercase mb-4"
                    style={{ color: "#E60023" }}>
                    Topics
                  </div>
                  <ul className="space-y-2.5 list-none m-0 p-0">
                    {[
                      { label: "Tech Guides", to: "/category/tech" },
                      { label: "Career Advice", to: "/category/career" },
                      { label: "All Topics", to: "/categories" },
                      { label: "All Guides", to: "/blog" },
                    ].map(link => (
                      <li key={link.label}>
                        <Link to={link.to}
                          className="text-[0.8rem] transition-all duration-200 hover:opacity-100 hover:translate-x-1 inline-block"
                          style={{ color: "rgba(250,248,244,0.655)", textDecoration: "none" }}>
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <div className="text-[0.65rem] font-bold tracking-[0.15em] uppercase mb-4"
                    style={{ color: "#E60023" }}>
                    Connect
                  </div>
                  <ul className="space-y-2.5 list-none m-0 p-0">
                    {[
                      { label: "About Me", to: "/about" },
                      { label: "Contact", href: `mailto:${SITE.email}` },
                      { label: "Privacy Policy", to: "/privacy-policy" },
                      { label: "Terms of Use", to: "/terms" },
                    ].map(link => (
                      <li key={link.label}>
                        {link.href ? (
                          <a href={link.href}
                            className="text-[0.8rem] transition-all duration-200 hover:opacity-100 hover:translate-x-1 inline-block"
                            style={{ color: "rgba(250,248,244,0.655)", textDecoration: "none" }}>
                            {link.label}
                          </a>
                        ) : (
                          <Link to={link.to}
                            className="text-[0.8rem] transition-all duration-200 hover:opacity-100 hover:translate-x-1 inline-block"
                            style={{ color: "rgba(250,248,244,0.655)", textDecoration: "none" }}>
                            {link.label}
                          </Link>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>

              </div>
            </div>

            <div className="py-10 flex flex-col md:flex-row items-center justify-between gap-6"
              style={{ borderBottom: "1px solid rgba(250,248,244,0.07)" }}>
              <div>
                <div className="font-['DM_Serif_Display',serif] text-[1.1rem] mb-1"
                  style={{ color: "#FAF8F4" }}>
                  Get new developer guides by email
                </div>
                <p className="text-[0.78rem]" style={{ color: "rgba(250,248,244,0.65)" }}>
                  Practical Python, Django, React, and SQL tutorials—no spam.
                </p>
              </div>
              <Link to="/newsletter"
                className="inline-flex items-center gap-2 font-bold text-[0.82rem] px-6 py-3 rounded-full transition-all duration-300 hover:opacity-90 hover:-translate-y-px flex-shrink-0"
                style={{ background: "#E60023", color: "#fff", textDecoration: "none" }}>
                Join Newsletter →
              </Link>
            </div>

            <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-[0.72rem]"
                style={{ color: "rgba(250,248,244,0.5)" }}>
                <span>© {new Date().getFullYear()} Veeresh Bashetti.</span>
                <span className="w-1 h-1 rounded-full inline-block"
                  style={{ background: "rgba(250,248,244,0.2)" }} />
                <span>All rights reserved.</span>
              </div>
              <div className="flex items-center gap-1.5 text-[0.72rem]"
                style={{ color: "rgba(250,248,244,0.2)" }}>
                <span>Made with</span>
                <span style={{ color: "#E60023" }}>♥</span>
                <span>in Hubballi, India</span>
              </div>
            </div>

          </div>
        </footer>

      </div>
    </>
  );
}