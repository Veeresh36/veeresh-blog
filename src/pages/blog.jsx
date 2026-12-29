/**
 * ============================================================
 * Blog.jsx — Home Page (Dynamic .md file loading)
 * ============================================================
 * CHANGES IN THIS PASS:
 * - Removed the shimmer skeleton from the hero stats.
 *   AnimatedStat no longer takes a `loading` prop. Instead the
 *   stats row is hidden (visibility: hidden, space kept) until
 *   the manifest has loaded, so "0 Blog Posts" never flashes.
 *
 * PREVIOUS PASSES:
 * - Removed the Pinterest board/shelf section entirely.
 * - Image fallback logic: always renders both, toggles display via state
 * - parseFrontmatter: handles inline array syntax tags: ["a","b"]
 * - Dynamic Tailwind gradient classes replaced with inline styles (JIT-safe)
 * - TopicsSection: no longer mutates array on every render
 * - PostRowItem: object-cover instead of object-contain
 * - Mobile navbar hamburger menu added
 * - will-change: transform on reveal elements to prevent layout shift
 *
 * SEO:
 * - JSON-LD structured data (Person + Blog schema)
 * - Twitter Card meta tags, og tags, canonical, robots
 *
 * ANIMATIONS:
 * - Floating cards, typewriter headline, animated counters,
 *   magnetic CTA buttons, marquee strip, 3D card tilt, mesh background
 * ============================================================
 */

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { Link } from "react-router-dom";
import { ReadingProgress, LearningPaths, AIWebSpotlight, StayUpdated, MoreToRead, ScanYourToolSpotlight } from "../components/HomeExtras.jsx";
import SeriesPlaylistCard from "../components/SeriesPlaylistCard.jsx";
import SeriesContinueToast from "../components/SeriesContinueToast.jsx";
import { groupSeriesFromPosts } from "../utils/seriesData.js";
import { prefetchPost } from "../utils/blogData.js";
import manifestData from "../../public/blogs/manifest.json"; // adjust path to your folder

// ─── ICONS ──────────────────────────────────────────────────
const ArrowDown = ({ size = 16 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M12 5v14M5 12l7 7 7-7" />
    </svg>
);

const EmailIcon = () => (
    <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
        <polyline points="22,6 12,13 2,6" />
    </svg>
);

const MenuIcon = () => (
    <svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="18" x2="21" y2="18" />
    </svg>
);

const CloseIcon = () => (
    <svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
    </svg>
);

const EMOJI_PRESETS = ["💻", "🌿", "🏠", "✈️", "🍛", "⚡", "🧠", "⭐", "📌", "🎯"];

// ─── TOPICS DATA ────────────────────────────────────────────
const TOPICS = [
    { icon: "🔧", name: "Tech" },
    { icon: "💻", name: "Career" },
];

// ─── MARQUEE TAGS ─────────────────────────────────────────────
const MARQUEE_TAGS = ["Python", "Django", "React", "JavaScript", "SQL", "APIs", "Git", "Frontend Roadmap", "Interview Prep", "Beginner Projects", "Dev Tools", "Career for Freshers"];

// ════════════════════════════════════════════════════════════
//  HOOK — useScrollReveal
//  FIX: checks if element is ALREADY in viewport on mount.
// ════════════════════════════════════════════════════════════
function useScrollReveal(threshold = 0.1) {
    const ref = useRef(null);
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;

        // Already in viewport on mount → show immediately, skip animation
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight && rect.bottom > 0) {
            setIsVisible(true);
            return;
        }

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setIsVisible(true);
                    observer.disconnect();
                }
            },
            { threshold }
        );
        observer.observe(el);
        return () => observer.disconnect();
    }, [threshold]);

    return [ref, isVisible];
}

// ════════════════════════════════════════════════════════════
//  HOOK — useRecentlyViewed
// ════════════════════════════════════════════════════════════
const RECENT_KEY = "recentlyViewedSlugs";
const RECENT_LIMIT = 5;

function useRecentlyViewed(posts) {
    const [slugs, setSlugs] = useState(() => {
        try { return JSON.parse(localStorage.getItem(RECENT_KEY) || "[]"); }
        catch { return []; }
    });

    useEffect(() => {
        const onStorage = (e) => {
            if (e.key === RECENT_KEY) {
                try { setSlugs(JSON.parse(e.newValue || "[]")); } catch { /* noop */ }
            }
        };
        window.addEventListener("storage", onStorage);
        return () => window.removeEventListener("storage", onStorage);
    }, []);

    const recentPosts = useMemo(() => {
        const bySlug = Object.fromEntries(posts.map(p => [p.slug, p]));
        return slugs.map(s => bySlug[s]).filter(Boolean).slice(0, RECENT_LIMIT);
    }, [slugs, posts]);

    return recentPosts;
}

// ════════════════════════════════════════════════════════════
//  HOOK — useCountUp (animated counter)
// ════════════════════════════════════════════════════════════
function useCountUp(target, duration = 1800, start = false) {
    const [count, setCount] = useState(0);
    useEffect(() => {
        if (!start || typeof target !== "number") return;
        let startTime = null;
        const step = (timestamp) => {
            if (!startTime) startTime = timestamp;
            const progress = Math.min((timestamp - startTime) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setCount(Math.floor(eased * target));
            if (progress < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
    }, [target, duration, start]);
    return count;
}

// ════════════════════════════════════════════════════════════
//  HOOK — useMagneticHover (magnetic button effect)
// ════════════════════════════════════════════════════════════
function useMagneticHover(strength = 0.3) {
    const ref = useRef(null);
    const handleMove = useCallback((e) => {
        if (!ref.current) return;
        const rect = ref.current.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = (e.clientX - cx) * strength;
        const dy = (e.clientY - cy) * strength;
        ref.current.style.transform = `translate(${dx}px,${dy}px)`;
    }, [strength]);
    const handleLeave = useCallback(() => {
        if (!ref.current) return;
        ref.current.style.transform = "translate(0,0)";
        ref.current.style.transition = "transform 0.4s cubic-bezier(0.34,1.56,0.64,1)";
        setTimeout(() => { if (ref.current) ref.current.style.transition = ""; }, 400);
    }, []);
    return { ref, onMouseMove: handleMove, onMouseLeave: handleLeave };
}

// ════════════════════════════════════════════════════════════
//  HOOK — useBlogPosts
// ════════════════════════════════════════════════════════════
const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];

function parseMetaString(meta) {
    const m = /(\d+\s*min read)\s*·\s*(?:Updated\s+)?(?:(\d{1,2})\s+)?([A-Za-z]+)\s+(\d{4})/.exec(meta || "");
    if (!m) return { readingTime: meta || "5 min read", date: "" };
    const [, readingTime, day = "1", month, year] = m;
    const mi = MONTHS.indexOf(month.toLowerCase());
    if (mi < 0) return { readingTime, date: "" };
    return { readingTime, date: new Date(Date.UTC(+year, mi, +day)).toISOString() };
}

function parseGradientString(gradient) {
    const match = /from-\[(#[0-9A-Fa-f]{3,8})\]\s*to-\[(#[0-9A-Fa-f]{3,8})\]/.exec(gradient || "");
    if (!match) return { background: "#F2EDE4" };
    return { background: `linear-gradient(135deg, ${match[1]}, ${match[2]})` };
}

function mapManifestToPosts(data) {
    const rawPosts = (Array.isArray(data) ? data : (data.posts || [])).filter((p) => !p.noindex);

    const loaded = rawPosts.map((p, idx) => {
        const { readingTime, date } = parseMetaString(p.meta);
        return {
            slug: p.slug,
            title: p.title || p.slug,
            excerpt: p.excerpt || p.description || "",
            description: p.description || p.excerpt || "",
            date: p.date || date,
            modified: p.lastModified || p.date || date,
            category: p.category || p.tag || "General",
            tags: p.tag ? [p.tag] : [],
            keywords: Array.isArray(p.tags) ? p.tags : [],
            readingTime,
            featured: p.featured === true || p.featured === "true",
            emoji: p.emoji || EMOJI_PRESETS[idx % EMOJI_PRESETS.length],
            gradientStyle: parseGradientString(p.gradient),
            image: p.image || null,
            author: p.author || "Veeresh Bashetti",
            series: p.series || null,
            canonicalUrl: p.canonicalUrl || null,
        };
    });

    loaded.sort((a, b) => {
        if (a.featured && !b.featured) return -1;
        if (!a.featured && b.featured) return 1;
        return new Date(b.date) - new Date(a.date);
    });

    return loaded;
}

// Computed once at module load, so it runs at build time during prerender
const ALL_POSTS = mapManifestToPosts(manifestData);

function useBlogPosts() {
    return { posts: ALL_POSTS, loading: false, error: null };
}

// ════════════════════════════════════════════════════════════
//  GLOBAL STYLES
// ════════════════════════════════════════════════════════════
const GlobalStyles = () => (
    <style>{`
    .card-thumb-img { width: 100%; height: 100%; object-fit: contain; transition: transform 0.5s ease; }
    *, *::before, *::after { box-sizing: border-box; }
    html { scroll-behavior: smooth; }
    body { font-family: 'Outfit', sans-serif; overflow-x: hidden; }
    .font-display { font-family: 'DM Serif Display', serif; }
    .font-body    { font-family: 'Outfit', sans-serif; }

    /* ── Fade Up ── */
    @keyframes fadeUp {
      from { opacity: 0; transform: translateY(32px); }
      to   { opacity: 1; transform: translateY(0); }
    }
    .animate-fadeUp { animation: fadeUp 0.75s cubic-bezier(0.4,0,0.2,1) both; }

    /* ── Pulse dot ── */
    @keyframes pulseDot {
      0%, 100% { opacity: 1; transform: scale(1); }
      50%       { opacity: 0.4; transform: scale(0.75); }
    }
    .animate-pulseDot { animation: pulseDot 2s ease infinite; }

    /* ── Spin ── */
    @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
    .animate-spin { animation: spin 1s linear infinite; }

    /* ── Scroll reveal ── */
    @keyframes revealUp {
      from { opacity: 0; transform: translateY(28px); }
      to   { opacity: 1; transform: translateY(0); }
    }
    .reveal-hidden  { opacity: 0; transform: translateY(28px); will-change: transform, opacity; }
    .reveal-visible { animation: revealUp 0.6s cubic-bezier(0.4,0,0.2,1) both; }

    /* ── Stagger delays ── */
    .stagger-1 { animation-delay: 0.05s; } .stagger-2 { animation-delay: 0.12s; }
    .stagger-3 { animation-delay: 0.19s; } .stagger-4 { animation-delay: 0.26s; }
    .stagger-5 { animation-delay: 0.33s; } .stagger-6 { animation-delay: 0.40s; }
    .stagger-7 { animation-delay: 0.47s; } .stagger-8 { animation-delay: 0.54s; }
    .delay-100 { animation-delay: 0.10s; } .delay-200 { animation-delay: 0.20s; }
    .delay-300 { animation-delay: 0.30s; } .delay-400 { animation-delay: 0.40s; }
    .delay-550 { animation-delay: 0.55s; } .delay-700 { animation-delay: 0.70s; }

    /* ── Shimmer (loading skeletons + button hover) ── */
    @keyframes shimmer {
      0%   { background-position: -200% center; }
      100% { background-position:  200% center; }
    }
    .btn-shimmer {
      background: linear-gradient(90deg, #E60023 40%, #ff4d6d 50%, #E60023 60%);
      background-size: 200% auto;
    }
    .btn-shimmer:hover { animation: shimmer 1.2s linear infinite; }

    /* ── Float animation (hero cards) ── */
    @keyframes floatA {
      0%, 100% { transform: translateY(0px) rotate(0deg); }
      33%       { transform: translateY(-12px) rotate(1deg); }
      66%       { transform: translateY(-6px) rotate(-0.5deg); }
    }
    @keyframes floatB {
      0%, 100% { transform: translateY(0px) rotate(0deg); }
      33%       { transform: translateY(-8px) rotate(-1deg); }
      66%       { transform: translateY(-14px) rotate(0.8deg); }
    }
    .animate-floatA { animation: floatA 6s ease-in-out infinite; }
    .animate-floatB { animation: floatB 7s ease-in-out infinite 0.5s; }

    /* ── Typewriter cursor ── */
    @keyframes blink { 0%, 100% { opacity: 1; } 50% { opacity: 0; } }
    .typewriter-cursor { display: inline-block; width: 2px; height: 1em; background: #E60023; margin-left: 2px; vertical-align: text-bottom; animation: blink 1s ease infinite; }

    /* ── Gradient mesh animation ── */
    @keyframes meshMove {
      0%   { background-position: 0% 50%; }
      50%  { background-position: 100% 50%; }
      100% { background-position: 0% 50%; }
    }
    .animate-mesh {
      background: linear-gradient(-45deg, #FAF8F4, #F5EDE0, #FAF0EC, #FAF8F4, #F0F5FA);
      background-size: 400% 400%;
      animation: meshMove 12s ease infinite;
    }

    /* ── Marquee ── */
    @keyframes marquee { from { transform: translateX(0); } to { transform: translateX(-50%); } }
    .marquee-track { animation: marquee 28s linear infinite; display: flex; width: max-content; }
    .marquee-track:hover { animation-play-state: paused; }

    /* ── Card tilt ── */
    .card-3d { transition: transform 0.15s ease, box-shadow 0.3s ease; transform-style: preserve-3d; }
    .card-3d:hover { box-shadow: 0 24px 60px rgba(26,22,18,0.14); }

    /* ── Pin grid ── */
    .pin-grid { columns: 3; column-gap: 1rem; }
    @media (max-width: 1024px) { .pin-grid { columns: 3; } }
    @media (max-width: 640px)  { .pin-grid { columns: 2; } }
    .pin-item { break-inside: avoid; margin-bottom: 1rem; }

    /* ── Utility ── */
    .nav-glass {
      background: rgba(250,248,244,0.9);
      backdrop-filter: blur(18px);
      -webkit-backdrop-filter: blur(18px);
    }
    .text-gradient {
      background: linear-gradient(135deg, #E60023, #FF6B81);
      -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;
    }
    .hover-lift { transition: transform 0.3s cubic-bezier(0.4,0,0.2,1), box-shadow 0.3s ease; }
    .hover-lift:hover { transform: translateY(-4px); box-shadow: 0 20px 60px rgba(26,22,18,0.13); }
    .divider-line { height: 1px; background: linear-gradient(90deg, transparent, #E8E0D5, transparent); }

    /* ── Scrollbar ── */
    ::-webkit-scrollbar { width: 5px; }
    ::-webkit-scrollbar-track { background: #FAF8F4; }
    ::-webkit-scrollbar-thumb { background: #E60023; border-radius: 3px; }

    /* ── Blog card image ── */
    .card-thumb-img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.55s ease; }
    .card-thumb-wrap:hover .card-thumb-img { transform: scale(1.06); }

    /* ── Mobile menu ── */
    @keyframes slideDown {
      from { opacity: 0; transform: translateY(-10px); }
      to   { opacity: 1; transform: translateY(0); }
    }
    .mobile-menu-open { animation: slideDown 0.25s cubic-bezier(0.4,0,0.2,1) both; }

    /* ── Sparkle ── */
    @keyframes sparkle {
      0%   { opacity: 0; transform: scale(0) rotate(0deg); }
      50%  { opacity: 1; transform: scale(1) rotate(180deg); }
      100% { opacity: 0; transform: scale(0) rotate(360deg); }
    }
    .sparkle { position: absolute; pointer-events: none; animation: sparkle 1.5s ease infinite; }

    /* ── Section transition ── */
    @keyframes sectionFadeIn {
      from { opacity: 0; } to { opacity: 1; }
    }

    /* ── Hero ambient orbit & glow ── */
    @keyframes orbitSlow {
      0%, 100% { transform: translate(0px, 0px) scale(1); }
      33% { transform: translate(18px, -14px) scale(1.06); }
      66% { transform: translate(-12px, 12px) scale(0.96); }
    }
    @keyframes heroGlowPulse {
      0%, 100% { opacity: 0.45; transform: scale(1); }
      50% { opacity: 0.85; transform: scale(1.08); }
    }
    @keyframes badgeShine {
      0% { transform: translateX(-140%) skewX(-20deg); }
      55%, 100% { transform: translateX(260%) skewX(-20deg); }
    }
    .animate-orbitSlow { animation: orbitSlow 14s ease-in-out infinite; will-change: transform; }
    .animate-heroGlow { animation: heroGlowPulse 6s ease-in-out infinite; will-change: transform, opacity; }
    .animate-badgeShine { animation: badgeShine 3.8s ease-in-out infinite; }

    @media (prefers-reduced-motion: reduce) {
      .animate-fadeUp, .animate-pulseDot, .animate-floatA, .animate-floatB,
      .animate-mesh, .marquee-track, .animate-orbitSlow, .animate-heroGlow,
      .animate-badgeShine, .reveal-visible {
        animation: none !important;
        transition: none !important;
      }
      .reveal-hidden { opacity: 1; transform: none; }
    }
  `}</style>
);

// ════════════════════════════════════════════════════════════
//  SEO HEAD — comprehensive meta tags + JSON-LD
// ════════════════════════════════════════════════════════════
import { Head } from "vite-react-ssg";

const SITE_URL = "https://www.veereshbashetti.com";

// Google wants full datetimes with a timezone (e.g. 2026-10-02T00:00:00+05:30)
const toIsoDate = (d) => {
    if (!d) return undefined;
    if (/^\d{4}-\d{2}-\d{2}$/.test(d)) return `${d}T00:00:00+05:30`; // IST
    const t = new Date(d);
    return isNaN(t.getTime()) ? undefined : t.toISOString();
};

const SEOHead = ({ posts = [] }) => {
    const SITE_NAME = "Veeresh Bashetti";
    const DESCRIPTION = "Veeresh Bashetti is a Python full-stack developer from Hubballi, India. Practical Python, Django, React and SQL guides for beginners.";
    const OG_IMAGE = `${SITE_URL}/og-image.jpg`;
    const TITLE = "Veeresh Bashetti | Python Full Stack Developer";

    const jsonLd = {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "Person",
                "@id": `${SITE_URL}/#person`,
                "name": "Veeresh Bashetti",
                "alternateName": ["Veeresh B", "Veeresh36"],
                "url": SITE_URL,
                "image": "https://www.veereshbashetti.com/images/veeresh-about.webp?v=3",
                "jobTitle": "Python Full Stack Developer",
                "description": "Python full-stack developer from Hubballi, India who writes practical Python, Django, React and SQL guides for beginners.",
                "address": {
                    "@type": "PostalAddress",
                    "addressLocality": "Hubballi",
                    "addressRegion": "Karnataka",
                    "addressCountry": "IN",
                },
                "knowsAbout": ["Python", "Django", "React", "JavaScript", "SQL", "Web Development"],
                "sameAs": [
                    "https://github.com/Veeresh36",
                    "https://www.linkedin.com/in/veeresh-bashetti",
                ],
            },
            {
                "@type": "WebSite",
                "@id": `${SITE_URL}/#website`,
                "url": SITE_URL,
                "name": SITE_NAME,
                "publisher": { "@id": `${SITE_URL}/#person` },
            },
            {
                "@type": "Blog",
                "@id": `${SITE_URL}/#blog`,
                "name": SITE_NAME,
                "url": SITE_URL,
                "description": DESCRIPTION,
                "author": { "@id": `${SITE_URL}/#person` },
                "blogPost": posts.map(p => ({
                    "@type": "BlogPosting",
                    "headline": p.title,
                    "description": p.description || p.excerpt,
                    "image": p.image
                        ? (p.image.startsWith("http") ? p.image : `${SITE_URL}${p.image}`)
                        : OG_IMAGE,
                    "datePublished": toIsoDate(p.date),
                    "dateModified": toIsoDate(p.modified || p.date),
                    "keywords": (p.keywords || []).join(", "),
                    "url": `${SITE_URL}/blog/${p.slug}`,
                    "mainEntityOfPage": `${SITE_URL}/blog/${p.slug}`,
                    "author": {
                        "@type": "Person",
                        "@id": `${SITE_URL}/#person`,
                        "name": "Veeresh Bashetti",
                        "url": SITE_URL,
                    },
                })),
            },
        ],
    };

    return (
        <Head>
            <title>{TITLE}</title>
            <meta name="description" content={DESCRIPTION} />
            <meta name="robots" content="index, follow" />
            <meta name="author" content="Veeresh Bashetti" />

            <link rel="canonical" href={`${SITE_URL}/`} />

            <meta property="og:title" content={TITLE} />
            <meta property="og:description" content={DESCRIPTION} />
            <meta property="og:type" content="website" />
            <meta property="og:url" content={`${SITE_URL}/`} />
            <meta property="og:image" content={OG_IMAGE} />
            <meta property="og:site_name" content={SITE_NAME} />
            <meta property="og:locale" content="en_IN" />

            <meta name="twitter:card" content="summary_large_image" />
            <meta name="twitter:title" content={TITLE} />
            <meta name="twitter:description" content={DESCRIPTION} />
            <meta name="twitter:image" content={OG_IMAGE} />
            <meta name="twitter:creator" content="@veereshbashetti" />

            <script type="application/ld+json">
                {JSON.stringify(jsonLd)}
            </script>
        </Head>
    );
};

// ════════════════════════════════════════════════════════════
//  MARQUEE STRIP
// ════════════════════════════════════════════════════════════
const MarqueeStrip = () => (
    <div className="overflow-hidden py-3 border-t border-b border-[#E8E0D5] bg-[#FAF8F4]" aria-hidden="true">
        <div className="marquee-track">
            {[...MARQUEE_TAGS, ...MARQUEE_TAGS].map((tag, i) => (
                <span key={i} className="inline-flex items-center gap-2 mx-6 text-[0.75rem] font-semibold text-[#8C7E74] uppercase tracking-widest whitespace-nowrap">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#E60023] inline-block" />
                    {tag}
                </span>
            ))}
        </div>
    </div>
);

// ─── BOOKMARK ICON ──────────────────────────────────────────
const BookmarkIcon = ({ size = 20, filled = false }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
    </svg>
);

// ════════════════════════════════════════════════════════════
//  SAVED CONTEXT — global save state
// ════════════════════════════════════════════════════════════
import { useSaved } from "../App";

// ════════════════════════════════════════════════════════════
//  NAVBAR — with saved icon
// ════════════════════════════════════════════════════════════
const NAV_SECTIONS = ["blog", "topics"];

const Navbar = ({ onSearchOpen }) => {
    const [scrolled, setScrolled] = useState(false);
    const [activeSection, setActiveSection] = useState("");
    const [mobileOpen, setMobileOpen] = useState(false);
    const { saved } = useSaved();
    const scrollingTo = useRef(null);
    const scrollTimer = useRef(null);

    useEffect(() => {
        let rafId = null;
        const onScroll = () => {
            if (rafId) return;
            rafId = requestAnimationFrame(() => {
                rafId = null;
                setScrolled(window.scrollY > 10);
                if (scrollingTo.current) return;
                const scrollMid = window.scrollY + window.innerHeight / 2;
                let best = "";
                for (const id of NAV_SECTIONS) {
                    const el = document.getElementById(id);
                    if (!el) continue;
                    if (el.getBoundingClientRect().top + window.scrollY - 80 <= scrollMid) best = id;
                }
                setActiveSection(best);
            });
        };

        window.addEventListener("scroll", onScroll, { passive: true });
        return () => {
            window.removeEventListener("scroll", onScroll);
            if (rafId) cancelAnimationFrame(rafId);
        };
    }, []);

    const scrollTo = (id) => {
        setMobileOpen(false);
        setActiveSection(id);
        scrollingTo.current = id;
        if (scrollTimer.current) clearTimeout(scrollTimer.current);
        setTimeout(() => {
            const el = document.getElementById(id);
            if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 50);
        scrollTimer.current = setTimeout(() => { scrollingTo.current = null; }, 950);
    };

    return (
        <nav role="navigation" aria-label="Main navigation"
            className={`fixed top-0 left-0 right-0 z-50 nav-glass border-b border-[#E8E0D5] transition-shadow duration-300 ${scrolled ? "shadow-md" : ""}`}>
            <div className="max-w-[1320px] mx-auto px-6 flex items-center justify-between h-[68px]">
                <a href="/" className="font-display text-[1.35rem] text-[#1A1612] tracking-tight">
                    Veeresh<span className="text-[#E60023]">.</span>
                </a>

                {/* Desktop nav */}
                <ul className="hidden md:flex items-center gap-8 list-none m-0 p-0">
                    {NAV_SECTIONS.map((id) => (
                        <li key={id}>
                            <button type="button" onClick={() => scrollTo(id)}
                                className={`font-body text-sm font-medium tracking-wide transition-colors duration-300 capitalize bg-transparent border-none cursor-pointer p-0 ${activeSection === id ? "text-[#E60023]" : "text-[#3D3530] hover:text-[#E60023]"}`}>
                                {id}
                            </button>
                        </li>
                    ))}

                    <li>
                        <Link to="/series" className="font-body text-sm font-medium tracking-wide text-[#3D3530] hover:text-[#E60023] transition-colors duration-300 inline-flex items-center gap-1.5">
                            <span>Series</span>
                            <span className="text-[0.58rem] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-[#E60023]/10 text-[#E60023]">Playlists</span>
                        </Link>
                    </li>

                    <li>
                        <Link to="/about" className="font-body text-sm font-medium tracking-wide text-[#3D3530] hover:text-[#E60023] transition-colors duration-300">
                            About Me
                        </Link>
                    </li>
                    <li>
                        <Link to="/newsletter" className="font-body text-sm font-medium tracking-wide text-[#3D3530] hover:text-[#E60023] transition-colors duration-300">
                            Newsletter
                        </Link>
                    </li>
                    <li>
                        <Link to="/contact" className="font-body text-sm font-medium tracking-wide text-[#3D3530] hover:text-[#E60023] transition-colors duration-300">
                            Contact
                        </Link>
                    </li>

                    {/* ── Quick search trigger ── */}
                    <li>
                        <button type="button" onClick={onSearchOpen}
                            className="hidden lg:inline-flex items-center gap-2 text-[0.8rem] font-medium text-[#8C7E74] border border-[#E8E0D5] rounded-full px-3.5 py-1.5 hover:border-[#1A1612] hover:text-[#1A1612] transition-colors duration-200 bg-transparent cursor-pointer"
                            aria-label="Open quick search">
                            Quick search
                            <kbd className="text-[0.62rem] font-bold px-1.5 py-0.5 rounded" style={{ background: "#F2EDE4" }}>⌘K</kbd>
                        </button>
                    </li>

                    {/* ── Saved icon with badge ── */}
                    <li>
                        <Link to="/saved" aria-label={`Saved posts (${saved.length})`}
                            className="relative inline-flex items-center justify-center w-9 h-9 rounded-full border border-[#E8E0D5] text-[#3D3530] hover:text-[#E60023] hover:border-[#E60023] transition-all duration-300"
                            style={{ background: "#F2EDE4" }}>
                            <BookmarkIcon size={17} filled={saved.length > 0} />
                            {saved.length > 0 && (
                                <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] bg-[#E60023] text-white text-[0.6rem] font-bold rounded-full flex items-center justify-center px-1 leading-none">
                                    {saved.length > 99 ? "99+" : saved.length}
                                </span>
                            )}
                        </Link>
                    </li>

                    <li>
                        <a href="https://github.com/Veeresh36" target="_blank" rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 bg-[#1A1612] text-[#FAF8F4] px-5 py-2 rounded-full text-xs font-semibold hover:bg-[#E60023] transition-all duration-300 hover:-translate-y-0.5"
                            aria-label="Follow on GitHub">
                            Follow on GitHub
                        </a>
                    </li>
                </ul>

                {/* Mobile: search + saved icon + hamburger */}
                <div className="md:hidden flex items-center gap-3">
                    <button type="button" onClick={onSearchOpen}
                        className="relative inline-flex items-center justify-center w-9 h-9 rounded-full border border-[#E8E0D5] text-[#3D3530] bg-transparent cursor-pointer"
                        style={{ background: "#F2EDE4" }}
                        aria-label="Open quick search">
                        <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" />
                        </svg>
                    </button>
                    <Link to="/saved" aria-label={`Saved posts (${saved.length})`}
                        className="relative inline-flex items-center justify-center w-9 h-9 rounded-full border border-[#E8E0D5] text-[#3D3530]"
                        style={{ background: "#F2EDE4" }}>
                        <BookmarkIcon size={17} filled={saved.length > 0} />
                        {saved.length > 0 && (
                            <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] bg-[#E60023] text-white text-[0.6rem] font-bold rounded-full flex items-center justify-center px-1 leading-none">
                                {saved.length > 99 ? "99+" : saved.length}
                            </span>
                        )}
                    </Link>
                    <button type="button" className="p-2 text-[#1A1612]" onClick={() => setMobileOpen(v => !v)} aria-label={mobileOpen ? "Close menu" : "Open menu"}>
                        {mobileOpen ? <CloseIcon /> : <MenuIcon />}
                    </button>
                </div>
            </div>

            {/* Mobile menu */}
            {mobileOpen && (
                <div className="mobile-menu-open md:hidden nav-glass border-t border-[#E8E0D5] px-6 pb-6 pt-4">
                    <ul className="flex flex-col gap-4 list-none m-0 p-0 mb-4">
                        {NAV_SECTIONS.map((id) => (
                            <li key={id}>
                                <button type="button" onClick={() => scrollTo(id)}
                                    className={`font-body text-base font-medium capitalize w-full text-left bg-transparent border-none cursor-pointer p-0 ${activeSection === id ? "text-[#E60023]" : "text-[#3D3530]"}`}>
                                    {id}
                                </button>
                            </li>
                        ))}
                        <li>
                            <Link to="/series" onClick={() => setMobileOpen(false)}
                                className="font-body text-base font-medium text-[#3D3530] inline-flex items-center gap-2"
                                style={{ textDecoration: "none" }}>
                                <span>Series</span>
                                <span className="text-[0.6rem] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#E60023]/10 text-[#E60023]">Playlists</span>
                            </Link>
                        </li>
                        <li>
                            <Link to="/about" onClick={() => setMobileOpen(false)}
                                className="font-body text-base font-medium text-[#3D3530]"
                                style={{ textDecoration: "none" }}>
                                About Me
                            </Link>
                        </li>
                        <li>
                            <Link to="/newsletter" onClick={() => setMobileOpen(false)}
                                className="font-body text-base font-medium text-[#3D3530]"
                                style={{ textDecoration: "none" }}>
                                Newsletter
                            </Link>
                        </li>
                        <li>
                            <Link to="/contact" onClick={() => setMobileOpen(false)}
                                className="font-body text-base font-medium text-[#3D3530]"
                                style={{ textDecoration: "none" }}>
                                Contact
                            </Link>
                        </li>
                        <li>
                            <Link to="/saved" onClick={() => setMobileOpen(false)}
                                className="font-body text-base font-medium text-[#3D3530] flex items-center gap-2"
                                style={{ textDecoration: "none" }}>
                                <BookmarkIcon size={16} filled={saved.length > 0} />
                                Saved {saved.length > 0 && <span className="text-[#E60023]">({saved.length})</span>}
                            </Link>
                        </li>
                    </ul>
                    <a href="https://github.com/Veeresh36" target="_blank" rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 bg-[#1A1612] text-[#FAF8F4] px-5 py-2.5 rounded-full text-sm font-semibold w-full justify-center">
                        Follow on GitHub
                    </a>
                </div>
            )}
        </nav>
    );
};

// ════════════════════════════════════════════════════════════
//  TYPEWRITER COMPONENT
// ════════════════════════════════════════════════════════════
const Typewriter = ({ texts, speed = 70, pause = 2200 }) => {
    const [displayed, setDisplayed] = useState("");
    const [textIdx, setTextIdx] = useState(0);
    const [phase, setPhase] = useState("typing"); // typing | waiting | deleting

    useEffect(() => {
        const current = texts[textIdx];
        let timeout;
        if (phase === "typing") {
            if (displayed.length < current.length) {
                timeout = setTimeout(() => setDisplayed(current.slice(0, displayed.length + 1)), speed);
            } else {
                timeout = setTimeout(() => setPhase("deleting"), pause);
            }
        } else {
            if (displayed.length > 0) {
                timeout = setTimeout(() => setDisplayed(displayed.slice(0, -1)), speed / 2);
            } else {
                timeout = setTimeout(() => {
                    setTextIdx((textIdx + 1) % texts.length);
                    setPhase("typing");
                }, 0);
            }
        }
        return () => clearTimeout(timeout);
    }, [displayed, phase, textIdx, texts, speed, pause]);

    return (
        <span>
            <span className="text-gradient">{displayed}</span>
            <span className="typewriter-cursor" />
        </span>
    );
};

// ════════════════════════════════════════════════════════════
//  ANIMATED STAT
//  The loading skeleton has been removed. The parent (Hero)
//  hides the whole stats row until the manifest has loaded.
// ════════════════════════════════════════════════════════════
const AnimatedStat = ({ num, label, started }) => {
    const isNumber = /^\d+/.test(String(num));
    const targetNum = isNumber ? parseInt(String(num)) : 0;
    const suffix = isNumber ? String(num).replace(/^\d+/, "") : num;
    const count = useCountUp(targetNum, 1600, started);
    return (
        <div className="flex flex-col gap-0.5">
            <span className="font-display text-3xl text-[#1A1612]">
                {isNumber ? `${started ? count : targetNum}${suffix}` : num}
            </span>
            <span className="text-[0.78rem] font-medium text-[#8C7E74] uppercase tracking-wider">{label}</span>
        </div>
    );
};

// ════════════════════════════════════════════════════════════
//  HERO
// ════════════════════════════════════════════════════════════
const Hero = ({
    totalPosts,
    categoriesCount,
    loading,
    posts = [],
    onSearchOpen,
}) => {
    const [statsRef, statsVisible] = useScrollReveal(0.3);
    const magBtn1 = useMagneticHover(0.25);
    const magBtn2 = useMagneticHover(0.25);

    const TYPEWRITER_TEXTS = ["build.", "ship.", "get hired.", "learn faster."];

    const deckPosts = useMemo(() => {
        const featured = posts.filter((p) => p.featured);
        const pool = featured.length >= 3 ? featured : posts;
        return pool.slice(0, 3);
    }, [posts]);

    const [activeIdx, setActiveIdx] = useState(0);
    const [paused, setPaused] = useState(false);

    useEffect(() => {
        if (paused || deckPosts.length <= 1) return;
        const timer = setInterval(() => {
            setActiveIdx((prev) => (prev + 1) % deckPosts.length);
        }, 4200);
        return () => clearInterval(timer);
    }, [paused, deckPosts.length]);

    return (
        <header role="banner" className="animate-mesh relative overflow-hidden">
            {/* Subtle editorial grid + animated ambient orbs */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                    backgroundImage:
                        "linear-gradient(rgba(26,22,18,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(26,22,18,0.03) 1px, transparent 1px)",
                    backgroundSize: "40px 40px",
                }}
            />
            <div
                aria-hidden="true"
                className="animate-orbitSlow pointer-events-none absolute -top-12 right-[4%] w-[440px] h-[440px] rounded-full"
                style={{ background: "radial-gradient(circle, rgba(230,0,35,0.09) 0%, transparent 68%)" }}
            />
            <div
                aria-hidden="true"
                className="animate-heroGlow pointer-events-none absolute bottom-[8%] left-[1%] w-[340px] h-[340px] rounded-full"
                style={{ background: "radial-gradient(circle, rgba(201,168,76,0.11) 0%, transparent 68%)" }}
            />

            <div className="pt-[118px] pb-[92px] px-6 max-w-[1320px] mx-auto grid grid-cols-1 lg:grid-cols-[1.05fr_0.95fr] gap-12 lg:gap-14 items-center relative z-10">
                <div>
                    {/* Animated status pill */}
                    <div className="relative overflow-hidden inline-flex items-center gap-2 bg-[#F2EDE4] border border-[#E8E0D5] rounded-full px-4 py-1.5 text-xs font-bold text-[#8C7E74] uppercase tracking-widest mb-6 animate-fadeUp delay-100">
                        <span
                            aria-hidden="true"
                            className="animate-badgeShine pointer-events-none absolute inset-y-0 left-0 w-10"
                            style={{ background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.7), transparent)" }}
                        />
                        <span className="w-2 h-2 rounded-full bg-[#E60023] animate-pulseDot relative" />
                        <span className="relative">Developer · Writer · Learner</span>
                    </div>

                    {/* Headline with typewriter */}
                    <h1 className="font-display text-[clamp(2.25rem,4.2vw,3.55rem)] leading-[1.06] tracking-tight mb-6 text-[#1A1612] animate-fadeUp delay-200">
                        Practical dev guides<br />
                        for beginners who want to{" "}
                        <Typewriter texts={TYPEWRITER_TEXTS} />
                    </h1>

                    <p className="text-[1.05rem] text-[#7A6E64] leading-[1.8] max-w-[520px] mb-8 font-light animate-fadeUp delay-300">
                        Veeresh Bashetti is a developer-focused technology blog sharing practical Python, Django, React, JavaScript and web development tutorials, coding guides and real-world developer experiences for beginners.
                    </p>

                    {/* CTA buttons with magnetic effect */}
                    <div className="flex gap-3.5 flex-wrap items-center animate-fadeUp delay-400">
                        <button type="button" {...magBtn1}
                            onClick={() => { const s = document.getElementById("blog"); if (s) s.scrollIntoView({ behavior: "smooth" }); }}
                            style={{ transition: "transform 0.2s ease, background 0.3s ease" }}
                            className="btn-shimmer inline-flex items-center gap-2 text-white font-semibold text-sm px-7 py-[0.88rem] rounded-full shadow-md">
                            <ArrowDown size={16} /> Explore Guides
                        </button>
                        <Link to="/about"
                            {...magBtn2}
                            style={{ transition: "transform 0.2s ease, border-color 0.3s ease" }}
                            className="inline-flex items-center gap-2 bg-white/70 backdrop-blur-sm text-[#1A1612] font-semibold text-sm px-6 py-[0.88rem] rounded-full border-[1.5px] border-[#E8E0D5] hover:border-[#1A1612]">
                            About Me
                        </Link>
                        {onSearchOpen && (
                            <button
                                type="button"
                                onClick={onSearchOpen}
                                className="inline-flex items-center gap-2.5 text-xs font-medium text-[#7A6E64] bg-white/80 hover:bg-white border border-[#E8E0D5] hover:border-[#1A1612] rounded-full px-4 py-2.5 transition-all duration-200 shadow-xs"
                                aria-label="Search all guides"
                            >
                                <span>Search guides…</span>
                                <kbd className="text-[0.65rem] font-mono bg-[#F2EDE4] text-[#5A5046] px-1.5 py-0.5 rounded">Ctrl K</kbd>
                            </button>
                        )}
                    </div>

                    {/* Animated stats — hidden (space kept) until the manifest has loaded */}
                    <div
                        ref={statsRef}
                        className="flex gap-8 mt-10 pt-8 border-t border-[#E8E0D5] animate-fadeUp delay-550"
                        style={{ visibility: loading ? "hidden" : "visible" }}
                    >
                        <AnimatedStat
                            num={`${totalPosts}+`}
                            label="Blog Posts"
                            started={statsVisible}
                        />
                        <AnimatedStat
                            num={`${categoriesCount}+`}
                            label="Categories"
                            started={statsVisible}
                        />
                        <AnimatedStat
                            num="100%"
                            label="Free & Tested"
                            started={statsVisible}
                        />
                    </div>
                </div>

                {/* Interactive Animated Featured Post Deck */}
                <div
                    className="hidden lg:block relative"
                    onMouseEnter={() => setPaused(true)}
                    onMouseLeave={() => setPaused(false)}
                >
                    {/* Floating micro badge top-left */}
                    <div
                        aria-hidden="true"
                        className="animate-floatA absolute -top-5 -left-4 z-30 bg-white/95 backdrop-blur-md border border-[#E8E0D5] rounded-2xl px-4 py-2.5 shadow-lg flex items-center gap-2.5"
                    >
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                        <div>
                            <div className="text-[0.7rem] font-bold text-[#1A1612] leading-none">Tested Code</div>
                            <div className="text-[0.62rem] text-[#8C7E74] mt-0.5">Python · Django · React</div>
                        </div>
                    </div>

                    {/* Stacked interactive cards */}
                    <div className="relative h-[430px] w-full max-w-[460px] mx-auto">
                        {deckPosts.map((post, idx) => {
                            const offset = (idx - activeIdx + deckPosts.length) % deckPosts.length;
                            const isFront = offset === 0;
                            const isSecond = offset === 1;

                            const transformStyle = isFront
                                ? "translate3d(0, 0, 0) rotate(0deg) scale(1)"
                                : isSecond
                                    ? "translate3d(24px, 18px, 0) rotate(2.5deg) scale(0.95)"
                                    : "translate3d(44px, 34px, 0) rotate(5deg) scale(0.9)";

                            return (
                                <div
                                    key={post.slug || idx}
                                    onClick={() => !isFront && setActiveIdx(idx)}
                                    className="absolute inset-0 rounded-3xl bg-white border border-[#E8E0D5] overflow-hidden shadow-2xl"
                                    style={{
                                        zIndex: isFront ? 20 : isSecond ? 10 : 5,
                                        transform: transformStyle,
                                        opacity: isFront ? 1 : isSecond ? 0.85 : 0.65,
                                        transition: "transform 0.55s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.45s ease",
                                        cursor: isFront ? "default" : "pointer",
                                    }}
                                >
                                    <div className="relative h-[220px] w-full overflow-hidden bg-[#F2EDE4]">
                                        {post.image ? (
                                            <img
                                                src={post.image}
                                                alt={post.title}
                                                width={460}
                                                height={220}
                                                className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
                                                loading="eager"
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-6xl" style={post.gradientStyle}>
                                                {post.emoji || "💻"}
                                            </div>
                                        )}
                                        <span className="absolute top-3.5 left-3.5 bg-[#1A1612]/85 backdrop-blur-sm text-white text-[0.65rem] font-bold uppercase tracking-wider px-3 py-1 rounded-full">
                                            {post.category || "Guide"}
                                        </span>
                                        {isFront && (
                                            <span className="absolute top-3.5 right-3.5 bg-[#E60023] text-white text-[0.62rem] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full shadow">
                                                Featured
                                            </span>
                                        )}
                                    </div>

                                    <div className="p-6 flex flex-col justify-between h-[210px]">
                                        <div>
                                            <div className="flex items-center gap-2 text-[0.72rem] text-[#8C7E74] font-medium mb-2">
                                                <span>{post.readTime || "5 min read"}</span>
                                                <span>·</span>
                                                <span>Veeresh Bashetti</span>
                                            </div>
                                            <h2 className="font-display text-[1.28rem] leading-snug text-[#1A1612] line-clamp-2 mb-2">
                                                {post.title}
                                            </h2>
                                            <p className="text-[0.83rem] text-[#7A6E64] line-clamp-2 leading-relaxed">
                                                {post.excerpt}
                                            </p>
                                        </div>

                                        <div className="flex items-center justify-between pt-3 border-t border-[#F2EDE4]">
                                            <Link
                                                to={`/blog/${post.slug}`}
                                                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#E60023] hover:text-[#1A1612] transition-colors"
                                                style={{ textDecoration: "none" }}
                                            >
                                                Read full guide <span aria-hidden="true">→</span>
                                            </Link>

                                            <div className="flex items-center gap-1.5" role="tablist" aria-label="Featured guides">
                                                {deckPosts.map((dp, dIdx) => (
                                                    <button
                                                        key={dp.slug || dIdx}
                                                        type="button"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            setActiveIdx(dIdx);
                                                        }}
                                                        aria-label={`Show featured guide ${dIdx + 1}`}
                                                        aria-selected={dIdx === activeIdx}
                                                        className="h-2 rounded-full transition-all duration-300"
                                                        style={{
                                                            width: dIdx === activeIdx ? "20px" : "8px",
                                                            backgroundColor: dIdx === activeIdx ? "#E60023" : "#DDD3C5",
                                                        }}
                                                    />
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* Marquee strip at bottom of hero */}
            <MarqueeStrip />
        </header>
    );
};

// ════════════════════════════════════════════════════════════
//  BLOG CARD — 3D tilt + fixed image fallback
// ════════════════════════════════════════════════════════════
const BlogCard = ({ post, featured = false, index = 0 }) => {
    const [ref, isVisible] = useScrollReveal(0.08);
    const [imgError, setImgError] = useState(false);
    const cardRef = useRef(null);

    const formattedDate = post.date
        ? new Date(post.date).toLocaleDateString("en-IN", { year: "numeric", month: "long", day: "numeric" })
        : "";

    // 3D tilt on mouse move
    const handleMouseMove = (e) => {
        if (!cardRef.current) return;
        const rect = cardRef.current.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        cardRef.current.style.transform = `perspective(800px) rotateX(${-y * 6}deg) rotateY(${x * 6}deg) translateY(-4px)`;
    };
    const handleMouseLeave = () => {
        if (!cardRef.current) return;
        cardRef.current.style.transform = "perspective(800px) rotateX(0) rotateY(0) translateY(0)";
    };

    return (
        <Link
            ref={ref}
            to={`/blog/${post.slug}`}
            className={`bg-white rounded-2xl overflow-hidden border border-[#E8E0D5] flex flex-col card-3d
        ${isVisible ? `reveal-visible stagger-${Math.min(index + 1, 8)}` : "reveal-hidden"}`}
            aria-label={`Read: ${post.title}`}
            style={{ textDecoration: "none" }}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            onMouseEnter={() => prefetchPost(post.slug)}
            onFocus={() => prefetchPost(post.slug)}
            onTouchStart={() => prefetchPost(post.slug)}
        >
            <div ref={cardRef} className="flex flex-col flex-1">
                {/* Thumbnail */}
                <div className="w-full overflow-hidden relative card-thumb-wrap"
                    style={{
                        height: featured
                            ? "clamp(260px, 32vw, 380px)"
                            : "220px",
                        ...(post.gradientStyle || { background: "#F2EDE4" }),
                    }}>
                    {post.image && !imgError ? (
                        <img src={post.image} alt={post.title} width={420} height={315} className="card-thumb-img" loading="lazy" decoding="async" fetchPriority="low"
                            onError={() => setImgError(true)} />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center text-5xl">
                            {post.emoji}
                        </div>
                    )}
                    {/* Category overlay badge */}
                    <span className="absolute top-4 left-4 inline-block bg-white/90 backdrop-blur-sm text-[#3D3530] text-[0.65rem] font-bold uppercase tracking-widest px-3 py-1 rounded-full border border-[#E8E0D5]">
                        {post.category}
                    </span>
                    {post.series && (
                        <span className="absolute top-4 right-4 inline-block bg-[#E60023] text-white text-[0.65rem] font-bold uppercase tracking-wider px-3 py-1 rounded-full shadow-sm">
                            📚 Part {post.series.part}{post.series.total ? `/${post.series.total}` : ""}
                        </span>
                    )}
                </div>

                <div className="p-6 flex flex-col flex-1">
                    <h3 className={`font-display text-[#1A1612] leading-snug mb-3 line-clamp-2 ${featured ? "text-[1.7rem]" : "text-[1.1rem]"}`}>
                        {post.title}
                    </h3>
                    {post.excerpt && (
                        <p className="text-sm text-[#8C7E74] leading-[1.7] flex-1 mb-4 line-clamp-3">{post.excerpt}</p>
                    )}
                    {post.tags && post.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mb-3">
                            {post.tags.slice(0, 3).map(tag => (
                                <span key={tag} className="text-[0.65rem] font-medium text-[#8C7E74] bg-[#F2EDE4] px-2 py-0.5 rounded-full">{tag}</span>
                            ))}
                        </div>
                    )}
                    <div className="flex items-center justify-between text-[0.78rem] text-[#8C7E74] font-medium border-t border-[#E8E0D5] pt-4 mt-auto">
                        <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-full bg-[#1A1612] text-[#FAF8F4] flex items-center justify-center text-[0.65rem] font-bold flex-shrink-0">VB</div>
                            <span>{post.author}</span>
                        </div>
                        <span className="text-right">{formattedDate}{post.readingTime && ` · ${post.readingTime}`}</span>
                    </div>
                </div>
            </div>
        </Link>
    );
};

// ════════════════════════════════════════════════════════════
//  LOADING SKELETON
// ════════════════════════════════════════════════════════════
const BlogLoadingSkeleton = () => (
    <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-8 mb-8">
        <div className="bg-white rounded-2xl overflow-hidden border border-[#E8E0D5]" style={{ height: 420 }}>
            <div className="w-full h-48" style={{ background: "linear-gradient(90deg,#F2EDE4 25%,#FAF8F4 50%,#F2EDE4 75%)", backgroundSize: "200% 100%", animation: "shimmer 1.5s infinite" }} />
            <div className="p-6 space-y-3">
                {[20, 75, 100, 65].map((w, i) => (
                    <div key={i} className="h-4 rounded" style={{ width: `${w}%`, background: "#F2EDE4" }} />
                ))}
            </div>
        </div>
        <div className="flex flex-col gap-6">
            {[0, 1].map(i => (
                <div key={i} className="bg-white rounded-2xl overflow-hidden border border-[#E8E0D5]" style={{ height: 180 }}>
                    <div className="w-full h-28" style={{ background: "#F2EDE4" }} />
                    <div className="p-4 space-y-2">
                        <div className="h-3 rounded w-16" style={{ background: "#F2EDE4" }} />
                        <div className="h-4 rounded w-3/4" style={{ background: "#F2EDE4" }} />
                    </div>
                </div>
            ))}
        </div>
    </div>
);

// ════════════════════════════════════════════════════════════
//  BLOG ERROR / EMPTY
// ════════════════════════════════════════════════════════════
const BlogError = ({ message }) => (
    <div className="rounded-2xl p-8 text-center" style={{ background: "#FFF0F0", border: "1px solid #FFCCCC" }}>
        <p className="text-2xl mb-2">⚠️</p>
        <p className="font-display text-lg text-[#1A1612] mb-2">Couldn't load blog posts</p>
        <p className="text-sm text-[#8C7E74] mb-4">{message}</p>
        <div className="rounded-xl p-4 text-left text-xs font-mono max-w-md mx-auto" style={{ background: "#F5F5F5", color: "#555" }}>
            <p className="font-bold mb-2">Quick fix:</p>
            <p>1. Create <code>public/blogs/manifest.json</code></p>
            <p>2. Add: <code>{"[\"your-post-slug\"]"}</code></p>
            <p>3. Create <code>public/blogs/your-post-slug.md</code> with frontmatter</p>
        </div>
    </div>
);

// ════════════════════════════════════════════════════════════
//  BLOG SECTION
// ════════════════════════════════════════════════════════════
const BlogSection = ({ posts, loading, error }) => {
    const [headerRef, headerVisible] = useScrollReveal();
    const [activeFilter, setActiveFilter] = useState("all");
    const [showAll, setShowAll] = useState(false);

    const FILTERS = [
        { id: "all", label: "All Posts", icon: "✦" },
        // { id: "pinterest", label: "Pinterest Picks", icon: "📌" },
        // { id: "life", label: "Life & Stories", icon: "🌿" },
    ];

    const filteredPosts = useMemo(() => {
        if (activeFilter === "all") return posts;
        if (activeFilter === "pinterest") {
            return posts.filter(p =>
                p.category?.toLowerCase().includes("pinterest") ||
                p.tags?.some(t => t.toLowerCase().includes("pinterest"))
            );
        }
        if (activeFilter === "life") {
            return posts.filter(p =>
                !p.category?.toLowerCase().includes("pinterest") &&
                !p.tags?.some(t => t.toLowerCase().includes("pinterest"))
            );
        }
        return posts;
    }, [posts, activeFilter]);

    const LIMIT = 6;
    const visiblePosts = showAll ? filteredPosts : filteredPosts.slice(0, LIMIT);
    const hasMore = filteredPosts.length > LIMIT;

    // Reset showAll when filter changes
    const handleFilterChange = (id) => {
        setActiveFilter(id);
        setShowAll(false);
    };

    return (
        <section id="blog" aria-labelledby="blog-heading" className="py-24 px-6">
            <div className="max-w-[1320px] mx-auto">

                {/* Header */}
                <div ref={headerRef} className={`mb-10 ${headerVisible ? "reveal-visible" : "reveal-hidden"}`}>
                    <p className="text-xs font-bold tracking-[0.12em] uppercase text-[#E60023] mb-3">Latest Writing</p>
                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
                        <h2 id="blog-heading" className="font-display text-[clamp(2.5rem,4vw,3.5rem)] text-[#1A1612]">
                            Stories & <em className="text-[#8C7E74]">Ideas</em>
                        </h2>

                        {/* Filter pills */}
                        <div className="flex items-center gap-2 flex-wrap">
                            {FILTERS.map(f => (
                                <button
                                    key={f.id}
                                    type="button"
                                    onClick={() => handleFilterChange(f.id)}
                                    className="inline-flex items-center gap-1.5 text-[0.78rem] font-semibold px-4 py-2 rounded-full border transition-all duration-200"
                                    style={{
                                        background: activeFilter === f.id ? "#1A1612" : "#FFFFFF",
                                        color: activeFilter === f.id ? "#FAF8F4" : "#5A5046",
                                        borderColor: activeFilter === f.id ? "#1A1612" : "#E8E0D5",
                                        transform: activeFilter === f.id ? "translateY(-1px)" : "none",
                                        boxShadow: activeFilter === f.id ? "0 4px 12px rgba(26,22,18,0.15)" : "none",
                                    }}
                                    aria-pressed={activeFilter === f.id}
                                >
                                    <span>{f.icon}</span>
                                    {f.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Post count */}
                    <div className="mt-4 flex items-center gap-2">
                        <div className="h-px flex-1" style={{ background: "linear-gradient(90deg, #E8E0D5, transparent)" }} />
                        <span className="text-[0.72rem] font-medium text-[#9C8E84] px-2">
                            {showAll ? filteredPosts.length : Math.min(LIMIT, filteredPosts.length)} of {filteredPosts.length} post{filteredPosts.length !== 1 ? "s" : ""}
                            {activeFilter !== "all" && ` in ${FILTERS.find(f => f.id === activeFilter)?.label}`}
                        </span>
                    </div>
                </div>

                {loading && <BlogLoadingSkeleton />}
                {!loading && error && <BlogError message={error} />}

                {!loading && !error && filteredPosts.length === 0 && (
                    <div className="rounded-2xl p-12 text-center" style={{ background: "#F2EDE4", border: "1px solid #E8E0D5" }}>
                        <p className="text-4xl mb-4">🔍</p>
                        <p className="font-display text-xl text-[#1A1612] mb-2">No posts in this category yet</p>
                        <p className="text-sm text-[#8C7E74]">Try a different filter or check back later.</p>
                        <button
                            onClick={() => handleFilterChange("all")}
                            className="mt-4 inline-flex items-center gap-2 text-sm font-semibold px-5 py-2.5 rounded-full transition-all hover:opacity-80"
                            style={{ background: "#1A1612", color: "#FAF8F4" }}
                        >
                            Show all posts
                        </button>
                    </div>
                )}

                {!loading && !error && filteredPosts.length > 0 && (
                    <>
                        <div
                            key={activeFilter}
                            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-start"
                            style={{ animation: "fadeUp 0.4s ease both" }}
                        >
                            {visiblePosts.map((p, i) => (
                                <div key={p.slug}>
                                    <BlogCard post={p} index={i} />
                                </div>
                            ))}
                        </div>

                        {/* Show More / View All */}
                        {hasMore && (
                            <div className="mt-14 flex flex-col sm:flex-row items-center justify-center gap-4"
                                style={{ animation: "fadeUp 0.5s ease both" }}>

                                {!showAll ? (
                                    <>
                                        {/* Show more inline */}
                                        <button
                                            type="button"
                                            onClick={() => setShowAll(true)}
                                            className="inline-flex items-center gap-2 font-semibold text-sm px-7 py-3.5 rounded-full border-2 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md"
                                            style={{ borderColor: "#1A1612", color: "#1A1612", background: "#FFFFFF" }}
                                        >
                                            <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                <path d="M12 5v14M5 12l7 7 7-7" />
                                            </svg>
                                            Show {filteredPosts.length - LIMIT} more post{filteredPosts.length - LIMIT !== 1 ? "s" : ""}
                                        </button>

                                        {/* Divider */}
                                        <span className="text-[#C8BEB4] text-sm hidden sm:block">or</span>

                                        {/* Go to all blog page */}
                                        <Link
                                            to="/blog"
                                            className="inline-flex items-center gap-2 font-bold text-sm px-7 py-3.5 rounded-full transition-all duration-300 hover:-translate-y-0.5 hover:opacity-90"
                                            style={{ background: "#1A1612", color: "#FAF8F4" }}
                                        >
                                            View all posts
                                            <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                                <path d="M5 12h14M12 5l7 7-7 7" />
                                            </svg>
                                        </Link>
                                    </>
                                ) : (
                                    /* Collapse + go to blog page */
                                    <div className="flex items-center gap-4 flex-wrap justify-center">
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setShowAll(false);
                                                document.getElementById("blog")?.scrollIntoView({ behavior: "smooth" });
                                            }}
                                            className="inline-flex items-center gap-2 font-semibold text-sm px-6 py-3 rounded-full border transition-all duration-300 hover:opacity-70"
                                            style={{ borderColor: "#E8E0D5", color: "#8C7E74", background: "#FFFFFF" }}
                                        >
                                            <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                <path d="M18 15l-6-6-6 6" />
                                            </svg>
                                            Show less
                                        </button>

                                        <Link
                                            to="/blog"
                                            className="inline-flex items-center gap-2 font-bold text-sm px-7 py-3 rounded-full transition-all duration-300 hover:-translate-y-0.5 hover:opacity-90"
                                            style={{ background: "#E60023", color: "#fff" }}
                                        >
                                            Browse all posts
                                            <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                                <path d="M5 12h14M12 5l7 7-7 7" />
                                            </svg>
                                        </Link>
                                    </div>
                                )}
                            </div>
                        )}
                    </>
                )}
            </div>
        </section>
    );
};

// ════════════════════════════════════════════════════════════
//  TOPICS SECTION
// ════════════════════════════════════════════════════════════
const SeriesPlaylistSection = ({ posts }) => {
    const [headerRef, headerVisible] = useScrollReveal();
    const seriesList = useMemo(() => groupSeriesFromPosts(posts), [posts]);
    const [activeIdx, setActiveIdx] = useState(0);
    const reelRef = useRef(null);
    const [scrollPct, setScrollPct] = useState(18);

    const activeSeries = seriesList[activeIdx] || seriesList[0] || null;

    useEffect(() => {
        const el = reelRef.current;
        if (!el) return;
        const onScroll = () => {
            const max = el.scrollWidth - el.clientWidth;
            const pct = max > 0 ? Math.max(18, (el.scrollLeft / max) * 100) : 100;
            setScrollPct(pct);
        };
        el.addEventListener("scroll", onScroll, { passive: true });
        onScroll();
        return () => el.removeEventListener("scroll", onScroll);
    }, [activeIdx, activeSeries?.slug]);

    const scrollReel = (dir) => {
        const el = reelRef.current;
        if (!el) return;
        el.scrollBy({ left: dir * 320, behavior: "smooth" });
    };

    if (!activeSeries) return null;

    return (
        <section id="series" aria-labelledby="series-heading" className="py-20 px-6 bg-[#F5F1E8]/65 border-y border-[#E8E0D5]">
            <div className="max-w-[1320px] mx-auto">
                {/* Section Header */}
                <div
                    ref={headerRef}
                    className={`flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 transition-all duration-700 ${headerVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`}
                >
                    <div>
                        <p className="text-xs font-bold tracking-[0.12em] uppercase text-[#E60023] mb-2">
                            Series Playlists
                        </p>
                        <h2 id="series-heading" className="font-display text-[clamp(2.1rem,3.6vw,3rem)] text-[#1A1612] tracking-tight leading-[1.1]">
                            Multi-Part <em className="text-[#8C7E74]">Learning</em> Tracks
                        </h2>
                        <p className="mt-2 text-sm text-[#7A6E65] max-w-xl">
                            Watch-list style learning tracks—browse the playlist card or scroll through every published part in order.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        {seriesList.length > 1 && (
                            <div className="flex items-center gap-2 flex-wrap">
                                {seriesList.map((s, idx) => (
                                    <button
                                        key={s.slug}
                                        type="button"
                                        onClick={() => {
                                            setActiveIdx(idx);
                                            if (reelRef.current) reelRef.current.scrollTo({ left: 0, behavior: "smooth" });
                                        }}
                                        className="px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all duration-200 cursor-pointer"
                                        style={{
                                            background: idx === activeIdx ? "#1A1612" : "#FFFFFF",
                                            color: idx === activeIdx ? "#FAF8F4" : "#5A5046",
                                            borderColor: idx === activeIdx ? "#1A1612" : "#E8E0D5",
                                        }}
                                    >
                                        {s.title}
                                    </button>
                                ))}
                            </div>
                        )}

                        <Link
                            to="/series"
                            className="flex-shrink-0 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1A1612] hover:bg-[#E60023] text-[#FAF8F4] text-xs font-semibold transition-colors duration-200"
                            style={{ textDecoration: "none" }}
                        >
                            <span>All Series Playlists ({seriesList.length})</span>
                            <span aria-hidden="true">→</span>
                        </Link>
                    </div>
                </div>

                {/* Split Showcase: Stacked Playlist Card (left) + Horizontal Scrolling Episode Reel (right) */}
                <div className="flex flex-col lg:flex-row gap-8 items-stretch">
                    {/* Left: Stacked YouTube-style Playlist Card */}
                    <div className="w-full lg:w-[340px] flex-shrink-0">
                        <SeriesPlaylistCard series={activeSeries} />
                    </div>

                    {/* Right: Horizontal Scrolling Episode Reel */}
                    <div className="flex-1 min-w-0 flex flex-col justify-between bg-white/80 rounded-3xl border border-[#EAE3D2] p-5 sm:p-6">
                        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                            <div className="flex items-center gap-2.5">
                                <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-[#E60023]/10 text-[#E60023] text-xs font-bold">
                                    ▶
                                </span>
                                <div>
                                    <p className="text-xs font-bold uppercase tracking-wider text-[#1A1612]">
                                        Episodes in {activeSeries.title}
                                    </p>
                                    <p className="text-[0.72rem] text-[#8A7D73]">
                                        Scroll horizontally to jump to any part ({activeSeries.publishedCount} of {activeSeries.total} published)
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => scrollReel(-1)}
                                    aria-label="Scroll episodes left"
                                    className="w-9 h-9 rounded-full border border-[#E8E0D5] bg-white hover:border-[#1A1612] hover:bg-[#1A1612] hover:text-white text-[#1A1612] flex items-center justify-center transition-colors cursor-pointer"
                                >
                                    ←
                                </button>
                                <button
                                    type="button"
                                    onClick={() => scrollReel(1)}
                                    aria-label="Scroll episodes right"
                                    className="w-9 h-9 rounded-full border border-[#E8E0D5] bg-white hover:border-[#1A1612] hover:bg-[#1A1612] hover:text-white text-[#1A1612] flex items-center justify-center transition-colors cursor-pointer"
                                >
                                    →
                                </button>
                            </div>
                        </div>

                        {/* Horizontal Scroll Track */}
                        <div
                            ref={reelRef}
                            tabIndex={0}
                            aria-label="Series episodes horizontal reel"
                            className="flex gap-4 overflow-x-auto pb-2 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
                            style={{ scrollSnapType: "x mandatory" }}
                        >
                            {activeSeries.parts.map((part, idx) => {
                                const partNum = part.series?.part || idx + 1;
                                const isLatest = part.slug === activeSeries.latestPart?.slug;

                                return (
                                    <Link
                                        key={part.slug}
                                        to={`/blog/${part.slug}`}
                                        onMouseEnter={() => prefetchPost(part.slug)}
                                        onFocus={() => prefetchPost(part.slug)}
                                        onTouchStart={() => prefetchPost(part.slug)}
                                        className="group flex-shrink-0 w-[250px] sm:w-[270px] bg-[#FAF9F5] rounded-2xl border border-[#EAE3D2] overflow-hidden flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 hover:border-[#1A1612] hover:shadow-md"
                                        style={{ scrollSnapAlign: "start", textDecoration: "none" }}
                                    >
                                        <div>
                                            <div className="relative aspect-video w-full overflow-hidden bg-[#1A1612]">
                                                {part.image ? (
                                                    <img
                                                        src={part.image}
                                                        alt={part.title}
                                                        width={320}
                                                        height={180}
                                                        loading="lazy"
                                                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.05]"
                                                    />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center text-2xl">
                                                        {part.emoji || "📝"}
                                                    </div>
                                                )}
                                                <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-[#1A1612]/85 text-[#FAF8F4] text-[0.65rem] font-bold">
                                                    Part {String(partNum).padStart(2, "0")}
                                                </span>
                                                {isLatest && (
                                                    <span className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-[#E60023] text-white text-[0.6rem] font-bold uppercase tracking-wider">
                                                        Latest
                                                    </span>
                                                )}
                                            </div>

                                            <div className="p-3.5 space-y-1.5">
                                                <p className="text-[0.68rem] font-semibold text-[#8A7D73]">
                                                    {part.readingTime || "15 min read"}
                                                </p>
                                                <h3 className="font-display text-[1rem] leading-snug font-bold text-[#1A1612] line-clamp-2 group-hover:text-[#E60023] transition-colors">
                                                    {part.title}
                                                </h3>
                                            </div>
                                        </div>

                                        <div className="px-3.5 pb-3.5 pt-2 flex items-center justify-between border-t border-[#EFE8DA]">
                                            <span className="text-[0.7rem] font-medium text-[#8A7D73]">
                                                Part {partNum} of {activeSeries.total}
                                            </span>
                                            <span className="text-[0.74rem] font-bold text-[#E60023] inline-flex items-center gap-1">
                                                Read <span className="transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true">→</span>
                                            </span>
                                        </div>
                                    </Link>
                                );
                            })}
                        </div>

                        {/* Progress Bar + Full Playlist Link */}
                        <div className="mt-4 pt-3 border-t border-[#EFE8DA] flex items-center gap-4">
                            <div className="flex-1 h-[3px] rounded-full bg-[#E8E0D5] overflow-hidden">
                                <div
                                    className="h-full rounded-full transition-[width] duration-200 ease-out"
                                    style={{
                                        width: `${scrollPct}%`,
                                        background: "linear-gradient(90deg, #E60023, #FF6B81)",
                                    }}
                                />
                            </div>
                            <Link
                                to={`/series/${activeSeries.slug}`}
                                className="flex-shrink-0 text-xs font-bold text-[#1A1612] hover:text-[#E60023] transition-colors whitespace-nowrap"
                                style={{ textDecoration: "none" }}
                            >
                                Open full playlist →
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

const TopicsSection = ({ posts }) => {
    const [headerRef, headerVisible] = useScrollReveal();
    const trackRef = useRef(null);
    const [progress, setProgress] = useState(12);

    const topics = useMemo(() => {
        const countMap = {};
        posts.forEach(p => {
            const cat = (p.category || "General").trim();
            countMap[cat] = (countMap[cat] || 0) + 1;
        });

        const normalize = (s) => s.trim().toLowerCase();
        const usedCats = new Set();
        const result = [];

        TOPICS.forEach(t => {
            let total = 0;
            Object.keys(countMap).forEach(cat => {
                if (normalize(cat) === normalize(t.name)) {
                    total += countMap[cat];
                    usedCats.add(cat);
                }
            });
            if (total > 0) result.push({ ...t, count: total });
        });

        Object.entries(countMap).forEach(([cat, count]) => {
            if (!usedCats.has(cat)) {
                result.push({ icon: "📖", name: cat, count });
            }
        });

        return result.sort((a, b) => b.count - a.count);
    }, [posts]);

    useEffect(() => {
        const track = trackRef.current;
        if (!track) return;
        const updateProgress = () => {
            const max = track.scrollWidth - track.clientWidth;
            const pct = max > 0 ? (track.scrollLeft / max) * 100 : 100;
            setProgress(Math.max(12, pct));
        };
        track.addEventListener("scroll", updateProgress, { passive: true });
        updateProgress();
        return () => track.removeEventListener("scroll", updateProgress);
    }, [topics]);

    if (topics.length === 0) return null;

    const CARD_THEMES = [
        { bg: "linear-gradient(145deg, #1A1612 0%, #2E241E 100%)", glow: "rgba(230,0,35,0.28)" },
        { bg: "linear-gradient(145deg, #162436 0%, #283B52 100%)", glow: "rgba(56,189,248,0.25)" },
        { bg: "linear-gradient(145deg, #3D3116 0%, #6B5B2E 100%)", glow: "rgba(245,158,11,0.28)" },
        { bg: "linear-gradient(145deg, #472419 0%, #7A4632 100%)", glow: "rgba(251,113,133,0.26)" },
        { bg: "linear-gradient(145deg, #1A3030 0%, #2F4A4A 100%)", glow: "rgba(52,211,153,0.25)" },
        { bg: "linear-gradient(145deg, #3B1821 0%, #5C2A35 100%)", glow: "rgba(230,0,35,0.3)" },
    ];

    return (
        <section id="topics" aria-labelledby="topics-heading" className="py-24 px-6">
            <div className="max-w-[1320px] mx-auto">

                {/* Header */}
                <div
                    ref={headerRef}
                    className={`mb-9 flex items-end justify-between gap-4 flex-wrap ${headerVisible ? "reveal-visible" : "reveal-hidden"}`}
                >
                    <div>
                        <div className="inline-flex items-center gap-2 rounded-full bg-[#FFF0F0] border border-[#FFD6DC] px-3 py-1 mb-3">
                            <span className="h-1.5 w-1.5 rounded-full bg-[#E60023] animate-pulseDot" />
                            <span className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#E60023]">
                                Explore Topics
                            </span>
                        </div>
                        <h2
                            id="topics-heading"
                            className="font-display text-[clamp(2rem,3.6vw,2.75rem)] leading-tight text-[#1A1612]"
                        >
                            Browse by <em className="text-[#8C7E74]">topic</em>
                        </h2>
                    </div>

                    <div className="flex items-center gap-2.5">
                        <div className="hidden sm:flex gap-2">
                            <button
                                type="button"
                                onClick={() => trackRef.current?.scrollBy({ left: -270, behavior: "smooth" })}
                                aria-label="Scroll left"
                                className="flex-shrink-0 w-10 h-10 rounded-full border border-[#E8E0D5] bg-white text-[#1A1612] flex items-center justify-center hover:bg-[#1A1612] hover:text-[#FAF8F4] hover:border-[#1A1612] transition-all duration-200 shadow-xs"
                            >
                                <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M15 6l-6 6 6 6" />
                                </svg>
                            </button>
                            <button
                                type="button"
                                onClick={() => trackRef.current?.scrollBy({ left: 270, behavior: "smooth" })}
                                aria-label="Scroll right"
                                className="flex-shrink-0 w-10 h-10 rounded-full border border-[#E8E0D5] bg-white text-[#1A1612] flex items-center justify-center hover:bg-[#1A1612] hover:text-[#FAF8F4] hover:border-[#1A1612] transition-all duration-200 shadow-xs"
                            >
                                <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M9 6l6 6-6 6" />
                                </svg>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Carousel track */}
                <div
                    ref={trackRef}
                    tabIndex={0}
                    aria-label="Topic categories, scroll horizontally"
                    className="flex gap-4 overflow-x-auto py-2 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
                    style={{ scrollSnapType: "x mandatory" }}
                >
                    {topics.map((t, i) => {
                        const theme = CARD_THEMES[i % CARD_THEMES.length];
                        return (
                            <Link
                                key={t.name}
                                to={`/category/${t.name.toLowerCase().replace(/\s+/g, "-")}`}
                                aria-label={`Browse ${t.name} posts`}
                                className="group relative flex-shrink-0 w-[236px] h-[290px] rounded-3xl p-6 flex flex-col justify-between overflow-hidden transition-all duration-300 hover:-translate-y-1.5 shadow-md hover:shadow-xl"
                                style={{
                                    background: theme.bg,
                                    scrollSnapAlign: "start",
                                    textDecoration: "none",
                                }}
                            >
                                {/* Subtle radial hover glow */}
                                <span
                                    aria-hidden="true"
                                    className="pointer-events-none absolute -top-12 -right-12 w-36 h-36 rounded-full opacity-50 group-hover:opacity-100 group-hover:scale-125 transition-all duration-500"
                                    style={{ background: `radial-gradient(circle, ${theme.glow} 0%, transparent 70%)` }}
                                />

                                <div className="relative flex items-center justify-between">
                                    <span className="w-11 h-11 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15 flex items-center justify-center text-2xl transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3">
                                        {t.icon}
                                    </span>
                                    <span
                                        className="w-9 h-9 rounded-full border flex items-center justify-center text-[#FAF8F4] transition-all duration-300 group-hover:bg-white group-hover:text-[#1A1612]"
                                        style={{ borderColor: "rgba(250,248,244,0.35)" }}
                                    >
                                        <svg
                                            width={15}
                                            height={15}
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="2.2"
                                            className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                                        >
                                            <path d="M7 17L17 7M7 7h10v10" />
                                        </svg>
                                    </span>
                                </div>

                                <div className="relative">
                                    <p className="font-display text-[1.55rem] leading-tight text-[#FAF8F4] tracking-tight">
                                        {t.name}
                                    </p>
                                    <div className="mt-2.5 inline-flex items-center gap-2 text-xs font-medium text-[#FAF8F4]/75">
                                        <span className="px-2.5 py-0.5 rounded-full bg-white/10 border border-white/10">
                                            {t.count} {t.count === 1 ? "guide" : "guides"}
                                        </span>
                                    </div>
                                </div>
                            </Link>
                        );
                    })}
                </div>

                {/* Progress + footer link */}
                <div className="mt-6 flex items-center gap-6">
                    <div className="flex-1 h-[3px] rounded-full bg-[#E8E0D5] overflow-hidden">
                        <div
                            className="h-full rounded-full transition-[width] duration-200 ease-out"
                            style={{
                                width: `${progress}%`,
                                background: "linear-gradient(90deg, #E60023, #FF6B81)",
                            }}
                        />
                    </div>
                    <Link
                        to="/categories"
                        className="flex-shrink-0 whitespace-nowrap inline-flex items-center gap-1.5 text-xs font-semibold text-[#1A1612] hover:text-[#E60023] transition-colors duration-200"
                        style={{ textDecoration: "none" }}
                    >
                        Browse all categories <span aria-hidden="true">→</span>
                    </Link>
                </div>

            </div>
        </section>
    );
};

const AboutSection = () => {
    const [leftRef, leftVisible] = useScrollReveal(0.08);
    const [rightRef, rightVisible] = useScrollReveal(0.08);

    const PILLARS = [
        { icon: "🧪", title: "Tested Code", desc: "Every snippet is run before publishing." },
        { icon: "🎯", title: "Beginner-First", desc: "Clear steps without skipping basics." },
        { icon: "⚡", title: "Zero Fluff", desc: "Practical takeaways you can ship today." },
    ];

    const STACK = ["Python", "Django", "React", "JavaScript", "SQL", "Docker", "Git", "APIs"];

    return (
        <section
            id="about"
            aria-labelledby="about-heading"
            className="py-24 px-6 relative overflow-hidden"
            style={{ background: "linear-gradient(180deg, #FAF8F4 0%, #F3ECE2 100%)" }}
        >
            <div className="max-w-[1320px] mx-auto">
                <div className="grid grid-cols-1 lg:grid-cols-[0.88fr_1.12fr] gap-12 lg:gap-16 items-center">

                    {/* ─── LEFT: Modern Framed Portrait Bento ─── */}
                    <div ref={leftRef} className={`group relative ${leftVisible ? "reveal-visible" : "reveal-hidden"}`}>
                        <div
                            aria-hidden="true"
                            className="animate-heroGlow pointer-events-none absolute -top-10 -left-10 w-64 h-64 rounded-full"
                            style={{ background: "radial-gradient(circle, rgba(230,0,35,0.16) 0%, transparent 70%)" }}
                        />

                        <div className="relative rounded-[30px] overflow-hidden border border-[#E2D6C8] bg-[#141211] p-2.5 shadow-2xl">
                            <div className="relative overflow-hidden rounded-[22px]">
                                <img
                                    src="/images/veeresh-about-pro-2.webp"
                                    alt="Veeresh Bashetti, web developer and author of this blog"
                                    className="w-full transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                                    width="900"
                                    height="1200"
                                    style={{ height: "490px", objectFit: "cover", objectPosition: "center 20%" }}
                                    loading="lazy"
                                    decoding="async"
                                    fetchPriority="low"
                                />
                                <div
                                    className="absolute inset-x-0 bottom-0 h-32 pointer-events-none"
                                    style={{ background: "linear-gradient(to top, rgba(20,18,17,0.9), transparent)" }}
                                />

                                {/* Glassmorphic signature bar inside frame */}
                                <div
                                    className="absolute bottom-3.5 left-3.5 right-3.5 rounded-2xl p-3.5 backdrop-blur-md border border-white/15 flex items-center justify-between gap-3"
                                    style={{ background: "rgba(20, 18, 17, 0.78)" }}
                                >
                                    <div className="flex items-center gap-3 min-w-0">
                                        <img
                                            src="/images/veeresh-about-blink.gif"
                                            alt="Veeresh Bashetti"
                                            width="40"
                                            height="40"
                                            loading="lazy"
                                            className="w-10 h-10 rounded-xl object-cover flex-shrink-0 border border-white/20"
                                            style={{ objectPosition: "center 18%" }}
                                        />
                                        <div className="min-w-0">
                                            <p className="text-sm font-semibold text-[#FAF8F4] truncate">Veeresh Bashetti</p>
                                            <p className="text-[0.7rem] text-[#C2B8AE] truncate">Hubballi, India · Full-Stack Dev</p>
                                        </div>
                                    </div>
                                    <span className="inline-flex items-center gap-1.5 text-[0.68rem] font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-400/20 px-2.5 py-1 rounded-full flex-shrink-0">
                                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                        Active
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* ─── RIGHT: Editorial Story + Bento Grid ─── */}
                    <div ref={rightRef} className={rightVisible ? "reveal-visible stagger-2" : "reveal-hidden"}>
                        <div className="inline-flex items-center gap-2 rounded-full bg-[#FFF0F0] border border-[#FFD6DC] px-3.5 py-1 mb-4">
                            <span className="h-1.5 w-1.5 rounded-full bg-[#E60023] animate-pulseDot" />
                            <span className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#E60023]">
                                Behind the Blog
                            </span>
                        </div>

                        <h2
                            id="about-heading"
                            className="font-display text-[clamp(2rem,3.8vw,2.9rem)] leading-[1.08] tracking-tight text-[#1A1612] mb-5"
                        >
                            Building in public,{" "}
                            <em className="text-[#8C7E74]">one honest guide</em> at a time.
                        </h2>

                        <p className="text-[1rem] leading-[1.8] text-[#5D534E] mb-4">
                            I'm a 22-year-old web developer from Hubballi, India. After graduating in 2024 and spending a year in sales, I trained as a Python full-stack developer and started shipping real projects.
                        </p>
                        <p className="text-[1rem] leading-[1.8] text-[#5D534E] mb-6">
                            Every tutorial here turns what I learn on the job into clear, tested guides for developers learning Python, Django, React, SQL, and modern AI workflows.
                        </p>

                        {/* Quote strip */}
                        <blockquote
                            className="rounded-2xl bg-white border border-[#E8E0D5] px-5 py-4 mb-6 shadow-xs"
                            style={{ borderLeft: "3px solid #E60023" }}
                        >
                            <p className="font-display text-[1.05rem] text-[#1A1612] italic leading-relaxed">
                                "I'm not sharing a highlight reel—I'm documenting a real developer journey while it's still being written."
                            </p>
                        </blockquote>

                        {/* 3-Card Bento Pillars */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
                            {PILLARS.map((p) => (
                                <div
                                    key={p.title}
                                    className="rounded-2xl bg-white border border-[#E8E0D5] p-4 hover:border-[#1A1612] hover:-translate-y-0.5 transition-all duration-200 shadow-xs"
                                >
                                    <span className="text-xl block mb-2" aria-hidden="true">{p.icon}</span>
                                    <h3 className="text-sm font-bold text-[#1A1612]">{p.title}</h3>
                                    <p className="text-[0.74rem] text-[#7A6E64] mt-1 leading-relaxed">{p.desc}</p>
                                </div>
                            ))}
                        </div>

                        {/* Core Stack */}
                        <div className="flex flex-wrap items-center gap-2 mb-7">
                            <span className="text-[0.7rem] font-bold uppercase tracking-wider text-[#8C7E74] mr-1">Stack:</span>
                            {STACK.map((tech) => (
                                <span
                                    key={tech}
                                    className="px-3 py-1 rounded-full bg-white border border-[#E8E0D5] text-xs font-semibold text-[#3D3530]"
                                >
                                    {tech}
                                </span>
                            ))}
                        </div>

                        {/* CTAs */}
                        <div className="flex flex-wrap items-center gap-3">
                            <Link
                                to="/about"
                                className="inline-flex items-center gap-2 rounded-full bg-[#141211] text-[#FAF8F4] px-6 py-3 text-sm font-semibold transition-all duration-200 hover:bg-[#E60023] hover:-translate-y-0.5 shadow-sm"
                                style={{ textDecoration: "none" }}
                            >
                                Read Full Story <span aria-hidden="true">→</span>
                            </Link>
                            <Link
                                to="/contact"
                                className="inline-flex items-center gap-2 rounded-full border border-[#E2D6C8] bg-white px-5 py-3 text-sm font-semibold text-[#1A1612] transition-all duration-200 hover:border-[#1A1612]"
                                style={{ textDecoration: "none" }}
                            >
                                <EmailIcon /> Contact
                            </Link>
                            <a
                                href="https://github.com/Veeresh36"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 rounded-full border border-[#E2D6C8] bg-white px-5 py-3 text-sm font-semibold text-[#1A1612] transition-all duration-200 hover:border-[#1A1612]"
                                style={{ textDecoration: "none" }}
                            >
                                GitHub ↗
                            </a>
                        </div>
                    </div>

                </div>
            </div>
        </section>
    );
};

// ════════════════════════════════════════════════════════════
//  FOOTER
// ════════════════════════════════════════════════════════════
const Footer = () => (
    <footer
        role="contentinfo"
        className="relative bg-[#141211] text-[#FAF8F4] pt-16 pb-10 px-6 overflow-hidden"
        style={{
            backgroundImage:
                "radial-gradient(circle at 85% 0%, rgba(230,0,35,0.14), transparent 40%), linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)",
            backgroundSize: "100% 100%, 28px 28px, 28px 28px",
        }}
    >
        <div
            aria-hidden="true"
            className="absolute top-0 left-0 right-0 h-[2px]"
            style={{ background: "linear-gradient(90deg, transparent, #E60023, transparent)" }}
        />

        <div className="relative max-w-[1320px] mx-auto">
            {/* Modern Top CTA Strip */}
            <div className="rounded-3xl border border-white/10 bg-white/[0.03] backdrop-blur-sm p-6 sm:p-8 mb-14 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#FF6B78] mb-2">
                        Let&apos;s Build Together
                    </p>
                    <h3 className="font-display text-[clamp(1.45rem,2.6vw,2rem)] leading-tight text-[#FAF8F4]">
                        Have a tutorial request or project idea?
                    </h3>
                    <p className="text-sm text-[#9C9086] mt-1.5">
                        I read every message and usually reply within 2 to 3 working days.
                    </p>
                </div>
                <div className="flex flex-wrap items-center gap-3 flex-shrink-0">
                    <Link
                        to="/contact"
                        className="inline-flex items-center gap-2 rounded-full text-white font-semibold text-sm px-6 py-3 hover:-translate-y-0.5 transition-all duration-200 shadow-lg"
                        style={{
                            background: "linear-gradient(135deg, #FF3B4E, #E60023)",
                            boxShadow: "0 10px 26px -8px rgba(230, 0, 35, 0.55)",
                            textDecoration: "none",
                        }}
                    >
                        Get in Touch <span aria-hidden="true">→</span>
                    </Link>
                    <Link
                        to="/newsletter"
                        className="inline-flex items-center gap-2 rounded-full bg-white/[0.06] border border-white/15 text-[#FAF8F4] font-semibold text-sm px-5 py-3 hover:bg-white hover:text-[#141211] transition-all duration-200"
                        style={{ textDecoration: "none" }}
                    >
                        Daily Newsletter
                    </Link>
                </div>
            </div>

            {/* Main 4-Column Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.55fr_1fr_1fr_1fr] gap-10 mb-14">

                {/* Brand */}
                <div>
                    <Link to="/" className="inline-flex items-center gap-3" style={{ textDecoration: "none" }}>
                        <img
                            src="/images/veeresh-about-blink.gif"
                            alt="Veeresh Bashetti"
                            width="38"
                            height="38"
                            loading="lazy"
                            className="w-9 h-9 rounded-xl object-cover border border-white/20"
                            style={{ objectPosition: "center 18%" }}
                        />
                        <span className="font-display text-[1.65rem] text-[#FAF8F4] tracking-tight">
                            Veeresh<span className="text-[#E60023]">.</span>
                        </span>
                    </Link>
                    <p className="mt-4 text-[0.88rem] leading-[1.75] max-w-[300px] text-[#A89E94]">
                        Practical Python, Django, React, SQL, and AI guides for beginner developers—written with tested code in Hubballi, India.
                    </p>
                    <div className="mt-5 flex flex-wrap gap-2">
                        {[
                            { label: "GitHub ↗", href: "https://github.com/Veeresh36", external: true },
                            { label: "LinkedIn ↗", href: "https://www.linkedin.com/in/veeresh-bashetti", external: true },
                            { label: "RSS", href: "/rss.xml", external: false },
                        ].map((s) => (
                            <a
                                key={s.label}
                                href={s.href}
                                target={s.external ? "_blank" : undefined}
                                rel={s.external ? "noopener noreferrer" : undefined}
                                className="inline-flex items-center rounded-full bg-white/[0.05] border border-white/10 px-3.5 py-1.5 text-xs font-semibold text-[#E7DFD7] hover:border-[#FF4D5E]/60 hover:text-white transition-all duration-200"
                                style={{ textDecoration: "none" }}
                            >
                                {s.label}
                            </a>
                        ))}
                    </div>
                </div>

                {/* Topics */}
                <div>
                    <h4 className="text-[0.72rem] font-bold uppercase tracking-[0.16em] mb-4 text-[#8C7E74]">
                        Topics
                    </h4>
                    <ul className="space-y-2.5 list-none p-0 m-0">
                        {[
                            { label: "Tech Guides", to: "/category/tech" },
                            { label: "Series Playlists", to: "/series" },
                            { label: "Career Advice", to: "/category/career" },
                            { label: "All Categories", to: "/categories" },
                            { label: "HTML Sitemap", to: "/sitemap" },
                        ].map((item) => (
                            <li key={item.label}>
                                <Link
                                    to={item.to}
                                    className="group inline-flex items-center gap-2 text-[0.88rem] text-[#C2B8AE] hover:text-white transition-colors duration-200"
                                    style={{ textDecoration: "none" }}
                                >
                                    <span className="w-1 h-1 rounded-full bg-[#E60023] opacity-0 group-hover:opacity-100 transition-opacity" />
                                    {item.label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>

                {/* Explore */}
                <div>
                    <h4 className="text-[0.72rem] font-bold uppercase tracking-[0.16em] mb-4 text-[#8C7E74]">
                        Explore
                    </h4>
                    <ul className="space-y-2.5 list-none p-0 m-0">
                        {[
                            { label: "All Posts", to: "/blog" },
                            { label: "Newsletter", to: "/newsletter" },
                            { label: "Saved Posts", to: "/saved" },
                            { label: "About Me", to: "/about" },
                            { label: "Contact", to: "/contact" },
                        ].map((item) => (
                            <li key={item.label}>
                                <Link
                                    to={item.to}
                                    className="group inline-flex items-center gap-2 text-[0.88rem] text-[#C2B8AE] hover:text-white transition-colors duration-200"
                                    style={{ textDecoration: "none" }}
                                >
                                    <span className="w-1 h-1 rounded-full bg-[#E60023] opacity-0 group-hover:opacity-100 transition-opacity" />
                                    {item.label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>

                {/* Projects & Legal */}
                <div>
                    <h4 className="text-[0.72rem] font-bold uppercase tracking-[0.16em] mb-4 text-[#8C7E74]">
                        Projects &amp; Legal
                    </h4>
                    <ul className="space-y-2.5 list-none p-0 m-0">
                        <li>
                            <a
                                href="https://www.scanyourtool.com/"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="group inline-flex items-center gap-2 text-[0.88rem] text-[#C2B8AE] hover:text-white transition-colors duration-200"
                                style={{ textDecoration: "none" }}
                            >
                                <span className="w-1 h-1 rounded-full bg-[#E60023] opacity-0 group-hover:opacity-100 transition-opacity" />
                                ScanYourTool (75+ Tools) ↗
                            </a>
                        </li>
                        <li>
                            <Link
                                to="/contact"
                                className="group inline-flex items-center gap-2 text-[0.88rem] text-[#C2B8AE] hover:text-white transition-colors duration-200"
                                style={{ textDecoration: "none" }}
                            >
                                <span className="w-1 h-1 rounded-full bg-[#E60023] opacity-0 group-hover:opacity-100 transition-opacity" />
                                Contact Veeresh
                            </Link>
                        </li>
                        <li>
                            <Link
                                to="/privacy-policy"
                                className="group inline-flex items-center gap-2 text-[0.88rem] text-[#C2B8AE] hover:text-white transition-colors duration-200"
                                style={{ textDecoration: "none" }}
                            >
                                <span className="w-1 h-1 rounded-full bg-[#E60023] opacity-0 group-hover:opacity-100 transition-opacity" />
                                Privacy Policy
                            </Link>
                        </li>
                        <li>
                            <Link
                                to="/terms"
                                className="group inline-flex items-center gap-2 text-[0.88rem] text-[#C2B8AE] hover:text-white transition-colors duration-200"
                                style={{ textDecoration: "none" }}
                            >
                                <span className="w-1 h-1 rounded-full bg-[#E60023] opacity-0 group-hover:opacity-100 transition-opacity" />
                                Terms of Use
                            </Link>
                        </li>
                    </ul>
                </div>

            </div>

            {/* Bottom bar */}
            <div
                className="flex flex-wrap items-center justify-between pt-7 gap-4 text-[0.78rem]"
                style={{ borderTop: "1px solid rgba(255,255,255,0.10)", color: "#8C7E74" }}
            >
                <span>© {new Date().getFullYear()} Veeresh Bashetti · Built with React &amp; Vite SSG</span>
                <button
                    type="button"
                    onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.05] border border-white/10 px-4 py-1.5 text-xs font-semibold text-[#FAF8F4] hover:border-[#FF4D5E]/60 hover:text-[#FF6B78] transition-all duration-200 cursor-pointer"
                    aria-label="Back to top"
                >
                    Back to top ↑
                </button>
            </div>

        </div>
    </footer>
);


const Divider = () => (
    <div className="max-w-[1320px] mx-auto px-6"><div className="divider-line" /></div>
);


// ════════════════════════════════════════════════════════════
//  NEW POSTS POPUP — wide carousel showing top 3 posts
//  Receives already-loaded posts as a prop (no duplicate fetch).
// ════════════════════════════════════════════════════════════
const NewPostsPopup = ({ posts }) => {
    const [visible, setVisible] = useState(false);
    const [closing, setClosing] = useState(false);
    const [activeIdx, setActiveIdx] = useState(0);

    const top3 = useMemo(() => posts.slice(0, 3), [posts]);

    useEffect(() => {
        if (top3.length === 0) return;
        const seenKey = `seenPopup:${top3[0].slug}`;
        if (localStorage.getItem(seenKey)) return;
        const timer = setTimeout(() => setVisible(true), 2500);
        return () => clearTimeout(timer);
    }, [top3]);

    const close = () => {
        setClosing(true);
        if (top3[0]) localStorage.setItem(`seenPopup:${top3[0].slug}`, "1");
        setTimeout(() => setVisible(false), 250);
    };

    if (top3.length === 0 || !visible) return null;
    const active = top3[activeIdx];

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="new-posts-popup-heading"
            className="fixed inset-0 z-[100] flex items-center justify-center px-3 sm:px-6"
            style={{
                background: "rgba(20,16,13,0.72)",
                backdropFilter: "blur(6px)",
                WebkitBackdropFilter: "blur(6px)",
                animation: closing ? "popupFadeOut 0.25s ease both" : "popupFadeIn 0.35s ease both",
            }}
            onClick={close}
        >
            <div
                onClick={(e) => e.stopPropagation()}
                className="bg-white w-full relative overflow-hidden"
                style={{
                    /* Width is capped so image (16:9) + ~300px of details always fit the screen height */
                    maxWidth: "min(680px, calc((100dvh - 340px) * 1.7778))",
                    minWidth: "min(100%, 320px)",
                    borderRadius: "24px",
                    boxShadow: "0 40px 100px rgba(0,0,0,0.45), 0 0 0 1px rgba(255,255,255,0.06)",
                    animation: closing ? "popupScaleOut 0.25s ease both" : "popupScaleIn 0.4s cubic-bezier(0.22,1,0.36,1) both",
                }}
            >
                {/* Close */}
                <button
                    type="button"
                    onClick={close}
                    aria-label="Close popup"
                    className="absolute top-3 right-3 z-20 w-9 h-9 rounded-full flex items-center justify-center transition-all duration-200 hover:scale-105"
                    style={{
                        background: "rgba(255,255,255,0.95)",
                        border: "1px solid rgba(0,0,0,0.06)",
                        boxShadow: "0 4px 14px rgba(0,0,0,0.15)",
                    }}
                >
                    <CloseIcon />
                </button>

                {/* Full thumbnail (16:9, never cropped) */}
                <div className="relative w-full overflow-hidden" style={{ aspectRatio: "16 / 9", background: "#1A1612" }}>
                    {active.image && (
                        <img
                            key={active.slug}
                            src={active.image}
                            alt={active.title}
                            width={480}
                            height={270}
                            className="w-full h-full"
                            style={{ objectFit: "contain", animation: "popupImgFade 0.5s ease both" }}
                        />
                    )}
                    <span
                        className="absolute top-3 left-3 inline-flex items-center gap-1.5 text-white text-[0.62rem] font-bold uppercase tracking-widest px-3 py-1.5 rounded-full"
                        style={{ background: "#E60023", boxShadow: "0 6px 20px rgba(230,0,35,0.45)" }}
                    >
                        <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulseDot" />
                        {activeIdx === 0 ? "Newest Post" : "Also New"}
                    </span>
                </div>

                {/* Details */}
                <div className="px-5 pt-4 pb-5 sm:px-6">
                    <p className="text-[0.62rem] font-bold uppercase tracking-[0.14em] text-[#E60023] mb-1.5">
                        Fresh off the press
                    </p>

                    <h3
                        id="new-posts-popup-heading"
                        className="font-display text-[1.15rem] sm:text-[1.45rem] leading-[1.2] text-[#1A1612] mb-2 line-clamp-2"
                    >
                        {active.title}
                    </h3>

                    <div className="flex items-center gap-3 text-[0.78rem] text-[#8C7E74] font-medium mb-3 flex-wrap">
                        {active.category && (
                            <span className="px-2.5 py-0.5 rounded-full bg-[#F2EDE4] text-[0.68rem] font-semibold text-[#5A5046]">
                                {active.category}
                            </span>
                        )}
                        {active.readingTime && (
                            <span className="inline-flex items-center gap-1.5">
                                <svg width={13} height={13} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 3" />
                                </svg>
                                {active.readingTime}
                            </span>
                        )}
                    </div>

                    <div className="flex items-center gap-3">
                        <Link
                            to={`/blog/${active.slug}`}
                            onClick={close}
                            className="group flex-1 inline-flex items-center justify-center gap-2 bg-[#1A1612] text-[#FAF8F4] font-semibold text-sm px-6 py-3 rounded-full transition-all duration-300 hover:bg-[#E60023]"
                            style={{ textDecoration: "none" }}
                        >
                            Read it now
                            <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
                                className="transition-transform duration-300 group-hover:translate-x-1">
                                <path d="M5 12h14M12 5l7 7-7 7" />
                            </svg>
                        </Link>

                        {/* Compact switcher */}
                        {top3.length > 1 && (
                            <div className="flex gap-2 flex-shrink-0">
                                {top3.map((p, i) => (
                                    <button
                                        key={p.slug}
                                        type="button"
                                        onClick={() => setActiveIdx(i)}
                                        aria-label={`View ${p.title}`}
                                        aria-pressed={i === activeIdx}
                                        className="rounded-lg overflow-hidden transition-all duration-200"
                                        style={{
                                            width: 64,
                                            aspectRatio: "16 / 9",
                                            background: "#1A1612",
                                            border: i === activeIdx ? "2px solid #E60023" : "2px solid transparent",
                                            opacity: i === activeIdx ? 1 : 0.55,
                                        }}
                                    >
                                        {p.image && <img src={p.image} alt={p.title || "Post thumbnail"} width={64} height={36} className="w-full h-full" style={{ objectFit: "cover" }} />}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <style>{`
        @keyframes popupFadeIn   { from { opacity: 0; } to { opacity: 1; } }
        @keyframes popupFadeOut  { from { opacity: 1; } to { opacity: 0; } }
        @keyframes popupScaleIn  { from { opacity: 0; transform: scale(0.94) translateY(14px); } to { opacity: 1; transform: scale(1) translateY(0); } }
        @keyframes popupScaleOut { from { opacity: 1; transform: scale(1); } to { opacity: 0; transform: scale(0.96); } }
        @keyframes popupImgFade  { from { opacity: 0; } to { opacity: 1; } }
      `}</style>
        </div>
    );
};

// ════════════════════════════════════════════════════════════
//  COMMAND PALETTE — ⌘K quick jump (posts, categories, sections)
// ════════════════════════════════════════════════════════════
function useCommandPalette() {
    const [open, setOpen] = useState(false);
    useEffect(() => {
        const onKey = (e) => {
            const isMac = navigator.platform.toUpperCase().includes("MAC");
            if ((isMac ? e.metaKey : e.ctrlKey) && e.key.toLowerCase() === "k") {
                e.preventDefault();
                setOpen(v => !v);
            }
            if (e.key === "Escape") setOpen(false);
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, []);
    return [open, setOpen];
}

const COMMAND_SECTIONS = [
    { id: "blog", label: "Jump to Blog section", type: "section" },
    { id: "topics", label: "Jump to Topics", type: "section" },
    { id: "about", label: "Jump to About", type: "section" },
];

const CommandPalette = ({ open, onClose, posts }) => {
    const [query, setQuery] = useState("");
    const [activeIdx, setActiveIdx] = useState(0);
    const [prevOpen, setPrevOpen] = useState(open);
    const [prevQuery, setPrevQuery] = useState(query);
    const inputRef = useRef(null);
    const recentPosts = useRecentlyViewed(posts);

    if (prevOpen !== open) {
        setPrevOpen(open);
        if (open) {
            setQuery("");
            setActiveIdx(0);
        }
    }
    if (prevQuery !== query) {
        setPrevQuery(query);
        setActiveIdx(0);
    }

    useEffect(() => {
        if (open) {
            const t = setTimeout(() => inputRef.current?.focus(), 50);
            document.body.style.overflow = "hidden";
            return () => { clearTimeout(t); document.body.style.overflow = ""; };
        }
        document.body.style.overflow = "";
        return () => { document.body.style.overflow = ""; };
    }, [open]);

    const results = useMemo(() => {
        const q = query.trim().toLowerCase();

        if (!q) {
            // Empty query: show recently viewed first, then sections, then fill with latest posts
            const recentSlugs = new Set(recentPosts.map(p => p.slug));
            const recentResults = recentPosts.map(p => ({ ...p, type: "post", recent: true }));
            const fillerPosts = posts
                .filter(p => !recentSlugs.has(p.slug))
                .slice(0, Math.max(0, 4 - recentResults.length))
                .map(p => ({ ...p, type: "post" }));
            return [...recentResults, ...COMMAND_SECTIONS, ...fillerPosts];
        }

        const postMatches = posts.filter(p =>
            p.title?.toLowerCase().includes(q) ||
            p.excerpt?.toLowerCase().includes(q) ||
            p.category?.toLowerCase().includes(q) ||
            [...(p.tags || []), ...(p.keywords || [])].some(t => t.toLowerCase().includes(q))
        ).slice(0, 6).map(p => ({ ...p, type: "post" }));

        const sectionMatches = COMMAND_SECTIONS.filter(s => s.label.toLowerCase().includes(q));

        return [...sectionMatches, ...postMatches];
    }, [query, posts, recentPosts]);

    const go = useCallback((item) => {
        if (!item) return;
        if (item.type === "section") {
            document.getElementById(item.id)?.scrollIntoView({ behavior: "smooth" });
        } else {
            window.location.href = `/blog/${item.slug}`;
        }
        onClose();
    }, [onClose]);

    const handleKeyDown = (e) => {
        if (e.key === "ArrowDown") { e.preventDefault(); setActiveIdx(i => Math.min(i + 1, results.length - 1)); }
        else if (e.key === "ArrowUp") { e.preventDefault(); setActiveIdx(i => Math.max(i - 1, 0)); }
        else if (e.key === "Enter") { e.preventDefault(); go(results[activeIdx]); }
    };

    if (!open) return null;

    const showingRecents = !query.trim() && recentPosts.length > 0;
    let recentHeaderShown = false;
    let sectionHeaderShown = false;

    return (
        <div
            role="dialog" aria-modal="true" aria-label="Quick search"
            className="fixed inset-0 z-[200] flex items-start justify-center pt-[12vh] px-4"
            style={{ background: "rgba(20,16,13,0.6)", backdropFilter: "blur(4px)", animation: "popupFadeIn 0.2s ease both" }}
            onClick={onClose}
        >
            <div
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-[560px] rounded-2xl overflow-hidden"
                style={{ background: "#FFFFFF", boxShadow: "0 30px 80px rgba(0,0,0,0.35)", animation: "popupScaleIn 0.22s cubic-bezier(0.22,1,0.36,1) both" }}
            >
                <div className="flex items-center gap-3 px-5 py-4 border-b" style={{ borderColor: "#E8E0D5" }}>
                    <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="#8C7E74" strokeWidth="2">
                        <circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" />
                    </svg>
                    <input
                        ref={inputRef}
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Search posts, categories, sections…"
                        className="flex-1 outline-none border-none text-[0.95rem] bg-transparent"
                        style={{ color: "#1A1612" }}
                    />
                    <kbd className="text-[0.65rem] font-bold px-2 py-1 rounded" style={{ background: "#F2EDE4", color: "#8C7E84" }}>ESC</kbd>
                </div>

                <div className="max-h-[400px] overflow-y-auto py-2">
                    {results.length === 0 && (
                        <p className="px-5 py-8 text-center text-sm" style={{ color: "#8C7E74" }}>No results for "{query}"</p>
                    )}
                    {results.map((item, i) => {
                        let header = null;
                        if (showingRecents && item.recent && !recentHeaderShown) {
                            recentHeaderShown = true;
                            header = "Recently viewed";
                        } else if (item.type === "section" && !sectionHeaderShown) {
                            sectionHeaderShown = true;
                            header = "Jump to";
                        }

                        return (
                            <div key={item.type === "section" ? item.id : `${item.slug}-${i}`}>
                                {header && (
                                    <p className="px-5 pt-3 pb-1 text-[0.65rem] font-bold uppercase tracking-widest" style={{ color: "#B4A99C" }}>
                                        {header}
                                    </p>
                                )}
                                <button
                                    onClick={() => go(item)}
                                    onMouseEnter={() => setActiveIdx(i)}
                                    className="w-full flex items-center gap-3 px-5 py-3 text-left transition-colors duration-100"
                                    style={{ background: activeIdx === i ? "#F2EDE4" : "transparent" }}
                                >
                                    {item.type === "section" ? (
                                        <span className="w-8 h-8 rounded-lg flex items-center justify-center text-sm flex-shrink-0" style={{ background: "#1A1612", color: "#FAF8F4" }}>#</span>
                                    ) : (
                                        <span className="w-8 h-8 rounded-lg flex items-center justify-center text-base flex-shrink-0 relative" style={{ background: "#E8E0D5" }}>
                                            {item.emoji || "📄"}
                                            {item.recent && (
                                                <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full flex items-center justify-center" style={{ background: "#E60023" }}>
                                                    <svg width={8} height={8} viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 3" /></svg>
                                                </span>
                                            )}
                                        </span>
                                    )}
                                    <div className="min-w-0 flex-1">
                                        <p className="text-[0.85rem] font-semibold truncate" style={{ color: "#1A1612" }}>{item.label || item.title}</p>
                                        {item.type === "post" && item.category && (
                                            <p className="text-[0.7rem]" style={{ color: "#8C7E74" }}>{item.category}</p>
                                        )}
                                    </div>
                                    {activeIdx === i && <span className="text-[0.65rem] font-bold" style={{ color: "#E60023" }}>↵</span>}
                                </button>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

// ════════════════════════════════════════════════════════════
//  AD SLOT — Google AdSense responsive unit
//  The ref guard stops the double push in React StrictMode.
// ════════════════════════════════════════════════════════════
const AdSlot = ({ slot = "1507061897" }) => {
    const pushed = useRef(false);
    const insRef = useRef(null);
    const [filled, setFilled] = useState(true);

    useEffect(() => {
        if (pushed.current) return;
        pushed.current = true;
        try {
            (window.adsbygoogle = window.adsbygoogle || []).push({});
        } catch (e) {
            console.error("AdSense error:", e);
        }

        // Hide the whole block if Google reports the slot as unfilled
        const el = insRef.current;
        if (!el) return;
        const observer = new MutationObserver(() => {
            if (el.getAttribute("data-ad-status") === "unfilled") setFilled(false);
        });
        observer.observe(el, { attributes: true, attributeFilter: ["data-ad-status"] });
        return () => observer.disconnect();
    }, []);

    if (!filled) return null;

    return (
        <aside aria-label="Advertisement" className="max-w-[1320px] mx-auto px-6 py-10">
            <ins
                ref={insRef}
                className="adsbygoogle"
                style={{ display: "block" }}
                data-ad-client="ca-pub-1349373945527283"
                data-ad-slot={slot}
                data-ad-format="auto"
                data-full-width-responsive="true"
            />
        </aside>
    );
};

// ════════════════════════════════════════════════════════════
//  ROOT
// ════════════════════════════════════════════════════════════
export default function Blog() {
    const { posts, loading, error } = useBlogPosts();
    const [paletteOpen, setPaletteOpen] = useCommandPalette();

    // Dynamic category count — real, computed from actual loaded posts
    const categoriesCount = useMemo(() => {
        const unique = new Set(
            posts.map((p) => p.category || "General")
        );
        return unique.size;
    }, [posts]);

    return (
        <>
            <GlobalStyles />
            <SEOHead posts={posts} />
            <SeriesContinueToast posts={posts} />
            <CommandPalette
                open={paletteOpen}
                onClose={() => setPaletteOpen(false)}
                posts={posts}
            />

            <div className="bg-[#FAF8F4] text-[#1A1612]">
                <ReadingProgress />
                <Navbar onSearchOpen={() => setPaletteOpen(true)} />

                <main id="main-content">
                    <Hero
                        totalPosts={posts.length}
                        categoriesCount={categoriesCount}
                        loading={loading}
                        posts={posts}
                        onSearchOpen={() => setPaletteOpen(true)}
                    />

                    <BlogSection
                        posts={posts}
                        loading={loading}
                        error={error}
                    />

                    <SeriesPlaylistSection posts={posts} />

                    <AIWebSpotlight posts={posts} />

                    <LearningPaths posts={posts} />

                    <Divider />

                    <TopicsSection posts={posts} />

                    <Divider />

                    <AboutSection />

                    <Divider />

                    <MoreToRead posts={posts} onReadAll={() => document.getElementById("blog")?.scrollIntoView({ behavior: "smooth" })} />

                    <StayUpdated />

                </main>

                <Footer />
            </div>
        </>
    );
}