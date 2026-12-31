/**
 * ============================================================
 * AllBlogs.jsx — Pinterest-Style All Posts Page
 * ============================================================
 * Route: /blog
 *
 * CHANGES IN THIS PASS:
 * - Posts now come from the route loader via useLoaderData()
 *   instead of a client-side fetch inside useEffect. The manifest
 *   is therefore available at build time, so the prerendered HTML
 *   contains real post titles/links instead of "Loading posts…"
 *   and skeleton cards.
 * - useBlogPosts(manifest) is now a pure useMemo mapper;
 *   loading is always false and error is always null.
 *
 * PERF FIXES (kept from earlier):
 * - Reads fields straight from manifest.json (no per-post .md fetch).
 * - No @import url(...) font loading in GlobalStyles.
 * ============================================================
 */

import { useState, useEffect, useRef, useCallback, useMemo, useDeferredValue } from "react";
import { Link, useSearchParams, useLoaderData } from "react-router-dom";
import NewsletterSubscribe from "../components/NewsletterSubscribe.jsx";

// ─── Re-export SavedContext (or import from Blog.jsx if co-located) ──────────
import { useSaved } from "../App";


// ─── ICONS ──────────────────────────────────────────────────

const SearchIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
  </svg>
);

const BookmarkIcon = ({ size = 18, filled = false }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
  </svg>
);

const GridIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" />
    <rect x="3" y="14" width="7" height="7" /><rect x="14" y="14" width="7" height="7" />
  </svg>
);

const ListIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <line x1="8" y1="6" x2="21" y2="6" /><line x1="8" y1="12" x2="21" y2="12" />
    <line x1="8" y1="18" x2="21" y2="18" />
    <line x1="3" y1="6" x2="3.01" y2="6" /><line x1="3" y1="12" x2="3.01" y2="12" />
    <line x1="3" y1="18" x2="3.01" y2="18" />
  </svg>
);

const CloseIcon = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
    <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

const ChevronLeft = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <polyline points="15 18 9 12 15 6" />
  </svg>
);

// ─── GRADIENTS + EMOJIS (mirrors Blog.jsx) ──────────────────
const GRADIENT_PRESETS = [
  { background: "linear-gradient(135deg,#F5EFE6,#E8DDD0)" },
  { background: "linear-gradient(135deg,#E8F0E8,#D4E4D4)" },
  { background: "linear-gradient(135deg,#F0E8F0,#E0D4E4)" },
  { background: "linear-gradient(135deg,#EEF0E8,#DDE4D4)" },
  { background: "linear-gradient(135deg,#F0EEE8,#E4DDD4)" },
  { background: "linear-gradient(135deg,#E8ECF0,#D4DCE4)" },
  { background: "linear-gradient(135deg,#F0EAE8,#E4D4D0)" },
  { background: "linear-gradient(135deg,#EAF0EA,#D0E4D0)" },
];
const EMOJI_PRESETS = ["💻", "🌿", "🏠", "✈️", "🍛", "⚡", "🧠", "⭐", "📌", "🎯"];

// Variable card heights for masonry feel
const CARD_HEIGHTS = [260, 320, 280, 360, 240, 300, 340, 260, 310, 280];

/**
 * Maps the manifest (provided by the route loader) into post objects.
 * Pure + synchronous, so it works during the static build.
 *
 * If your manifest.posts[] entries use different key names than
 * what's mapped below, adjust the right-hand side only.
 */
function useBlogPosts(manifest) {
  const posts = useMemo(() => {
    const rawPosts = (Array.isArray(manifest)
      ? manifest
      : (manifest?.posts || [])).filter((p) => !p.noindex);

    const loaded = rawPosts.map((p, idx) => ({
      slug: p.slug,
      title: p.title || p.slug,
      excerpt: p.excerpt || p.description || "",
      date: p.date || "",
      category:
        p.category ||
        (Array.isArray(p.tags) ? p.tags[0] : "") ||
        "General",
      tags: Array.isArray(p.tags) ? p.tags : [],
      readingTime: p.readingTime || p["reading-time"] || "5 min read",
      featured: p.featured === true || p.featured === "true",
      emoji: p.emoji || EMOJI_PRESETS[idx % EMOJI_PRESETS.length],
      gradientStyle: GRADIENT_PRESETS[idx % GRADIENT_PRESETS.length],
      image: p.image || null,
      author: p.author || "Veeresh Bashetti",
      series: p.series || null,
      heightPx: CARD_HEIGHTS[idx % CARD_HEIGHTS.length],
    }));

    loaded.sort((a, b) => {
      if (a.featured && !b.featured) return -1;
      if (!a.featured && b.featured) return 1;
      return new Date(b.date) - new Date(a.date);
    });

    return loaded;
  }, [manifest]);

  return {
    posts,
    loading: false,
    error: null,
  };
}

// ─── GLOBAL STYLES ──────────────────────────────────────────
// No @import url(...) font loading — that's render-blocking.
// Fonts are loaded once via index.html.
const GlobalStyles = () => (
  <style>{`
    *, *::before, *::after { box-sizing: border-box; }
    html { scroll-behavior: smooth; }
    body { font-family: 'Outfit', sans-serif; overflow-x: hidden; background: #FAF8F4; }
    .font-display { font-family: 'DM Serif Display', serif; }

    @keyframes fadeUp { from { opacity:0; transform:translateY(24px); } to { opacity:1; transform:translateY(0); } }
    .fade-up { animation: fadeUp 0.6s cubic-bezier(0.4,0,0.2,1) both; }

    @keyframes revealUp { from { opacity:0; transform:translateY(22px); } to { opacity:1; transform:translateY(0); } }
    .reveal-hidden  { opacity:0; transform:translateY(22px); will-change:transform,opacity; }
    .reveal-visible { animation:revealUp 0.55s cubic-bezier(0.4,0,0.2,1) both; }

    .d-100 { animation-delay:0.05s } .d-200 { animation-delay:0.10s }
    .d-300 { animation-delay:0.15s } .d-400 { animation-delay:0.20s }
    .d-500 { animation-delay:0.25s } .d-600 { animation-delay:0.30s }
    .d-700 { animation-delay:0.35s } .d-800 { animation-delay:0.40s }

    @keyframes pulseDot { 0%,100% { opacity:1;transform:scale(1); } 50% { opacity:0.4;transform:scale(0.7); } }
    .pulse-dot { animation: pulseDot 2s ease infinite; }

    @keyframes shimmer { 0% { background-position:-200% center; } 100% { background-position:200% center; } }
    .btn-shimmer {
      background: linear-gradient(90deg,#E60023 40%,#ff4d6d 50%,#E60023 60%);
      background-size: 200% auto;
    }
    .btn-shimmer:hover { animation: shimmer 1.2s linear infinite; }

    /* Masonry columns */
    .masonry-grid { columns: 4; column-gap: 16px; }
    @media (max-width:1280px) { .masonry-grid { columns: 3; } }
    @media (max-width:900px)  { .masonry-grid { columns: 2; } }
    @media (max-width:560px)  { .masonry-grid { columns: 2; } }
    .masonry-item { break-inside: avoid; margin-bottom: 16px; display: block; }

    /* List view */
    .list-view .masonry-grid { columns: 1; }
    .list-view .masonry-item { margin-bottom: 12px; }

    /* Card */
    .pin-card { background:#fff; border-radius:20px; overflow:hidden; border:1px solid #F0EBE3; cursor:pointer;
      transition: transform 0.25s cubic-bezier(0.4,0,0.2,1), box-shadow 0.25s ease; position:relative; }
    .pin-card:hover { transform:translateY(-6px); box-shadow:0 20px 56px rgba(26,22,18,0.13); }
    .pin-card:hover .card-img { transform:scale(1.06); }
    .card-img { width:100%; height:100%; object-fit:cover; transition:transform 0.5s ease; display:block; }
    .card-img-wrap { overflow:hidden; position:relative; }

    /* Save btn */
    .save-btn { position:absolute; top:12px; right:12px; width:36px; height:36px; border-radius:50%;
      background:rgba(255,255,255,0.92); backdrop-filter:blur(6px); border:none; cursor:pointer;
      display:flex; align-items:center; justify-content:center;
      transition:background 0.2s, transform 0.2s; z-index:5; }
    .save-btn:hover { background:#fff; transform:scale(1.12); }
    .save-btn.saved { background:#E60023; color:#fff; }

    /* Search */
    .search-wrap { position:relative; }
    .search-wrap input { width:100%; border:1.5px solid #E8E0D5; border-radius:50px;
      padding:0.65rem 1rem 0.65rem 2.8rem; font-family:'Outfit',sans-serif; font-size:0.9rem;
      color:#1A1612; background:#fff; outline:none; transition:border-color 0.2s, box-shadow 0.2s; }
    .search-wrap input:focus { border-color:#1A1612; box-shadow:0 0 0 3px rgba(26,22,18,0.06); }
    .search-wrap svg { position:absolute; left:0.9rem; top:50%; transform:translateY(-50%); color:#8C7E74; pointer-events:none; }

    /* Filter pill */
    .filter-pill { border:1.5px solid #E8E0D5; border-radius:50px; padding:0.4rem 1rem;
      font-size:0.78rem; font-weight:600; font-family:'Outfit',sans-serif; cursor:pointer;
      white-space:nowrap; transition:all 0.2s; background:#fff; color:#3D3530; }
    .filter-pill:hover { border-color:#1A1612; background:#FAF8F4; }
    .filter-pill.active { background:#1A1612; color:#FAF8F4; border-color:#1A1612; }
    .filter-pill.all-active { background:#E60023; color:#fff; border-color:#E60023; }

    /* Sticky filter bar */
    .filter-bar { position:sticky; top:0; z-index:40; background:rgba(250,248,244,0.92);
      backdrop-filter:blur(16px); -webkit-backdrop-filter:blur(16px); border-bottom:1px solid #E8E0D5; }

    /* Scrollbar */
    ::-webkit-scrollbar { width:5px; }
    ::-webkit-scrollbar-track { background:#FAF8F4; }
    ::-webkit-scrollbar-thumb { background:#E60023; border-radius:3px; }

    /* Nav glass */
    .nav-glass { background:rgba(250,248,244,0.9); backdrop-filter:blur(18px); -webkit-backdrop-filter:blur(18px); }

    /* Tag chip */
    .tag-chip { background:#F2EDE4; color:#8C7E74; border-radius:50px; padding:2px 10px;
      font-size:0.65rem; font-weight:600; display:inline-block; }

    /* Featured badge */
    .featured-badge { position:absolute; top:12px; left:12px; background:#E60023; color:#fff;
      font-size:0.6rem; font-weight:700; text-transform:uppercase; letter-spacing:0.08em;
      padding:4px 10px; border-radius:50px; z-index:5; display:flex; align-items:center; gap:4px; }

    /* Sort select */
    .sort-select { border:1.5px solid #E8E0D5; border-radius:50px; padding:0.4rem 0.8rem;
      font-size:0.78rem; font-family:'Outfit',sans-serif; color:#3D3530; background:#fff;
      cursor:pointer; outline:none; }

    /* Empty state */
    @keyframes float { 0%,100% { transform:translateY(0); } 50% { transform:translateY(-8px); } }
    .float-anim { animation:float 3s ease-in-out infinite; }

    /* View toggle */
    .view-btn { border:1.5px solid #E8E0D5; border-radius:10px; padding:7px; background:#fff;
      color:#8C7E74; cursor:pointer; transition:all 0.2s; display:flex; align-items:center; }
    .view-btn.active { background:#1A1612; color:#FAF8F4; border-color:#1A1612; }
    .view-btn:hover:not(.active) { background:#F2EDE4; color:#3D3530; }

    /* Category badge on card */
    .cat-badge { position:absolute; bottom:12px; left:12px; background:rgba(255,255,255,0.9);
      backdrop-filter:blur(6px); font-size:0.62rem; font-weight:700; text-transform:uppercase;
      letter-spacing:0.08em; color:#3D3530; padding:4px 10px; border-radius:50px;
      border:1px solid rgba(255,255,255,0.7); z-index:5; }

    /* Hover overlay on card image */
    .card-overlay { position:absolute; inset:0; background:linear-gradient(to top, rgba(26,22,18,0.3) 0%, transparent 50%);
      opacity:0; transition:opacity 0.3s ease; }
    .pin-card:hover .card-overlay { opacity:1; }

    /* List card */
    .list-card { display:grid; grid-template-columns:120px 1fr; gap:16px; align-items:center;
      background:#fff; border-radius:16px; border:1px solid #F0EBE3; padding:16px;
      transition:transform 0.2s, box-shadow 0.2s; text-decoration:none; }
    .list-card:hover { transform:translateY(-2px); box-shadow:0 12px 40px rgba(26,22,18,0.10); }

    /* Skeleton shimmer */
    @keyframes skelShimmer {
      0% { background-position: -400px 0; }
      100% { background-position: 400px 0; }
    }
    .skeleton { background: linear-gradient(90deg, #F2EDE4 25%, #FAF8F4 50%, #F2EDE4 75%);
      background-size: 800px 100%; animation: skelShimmer 1.5s infinite; border-radius: 12px; }
  `}</style>
);

// ─── MINI NAVBAR ────────────────────────────────────────────
const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const { saved } = useSaved();
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);
  return (
    <nav className={`nav-glass fixed top-0 left-0 right-0 z-50 border-b border-[#E8E0D5] transition-shadow duration-300 ${scrolled ? "shadow-md" : ""}`}
      aria-label="Main navigation">
      <div className="max-w-[1400px] mx-auto px-6 flex items-center justify-between h-[64px]">
        <Link to="/" className="flex items-center gap-2 no-underline" style={{ textDecoration: "none" }}>
          <div style={{ fontFamily: "'DM Serif Display',serif", fontSize: "1.3rem", color: "#1A1612" }}>
            Veeresh<span style={{ color: "#E60023" }}>.</span>
          </div>
        </Link>

        <div className="flex items-center gap-3">
          <Link to="/"
            className="hidden sm:inline-flex items-center gap-1.5 text-[0.82rem] font-semibold text-[#3D3530] hover:text-[#E60023] transition-colors no-underline"
            style={{ textDecoration: "none" }}>
            <ChevronLeft size={16} /> Home
          </Link>

          <Link to="/newsletter"
            className="hidden sm:inline-flex items-center gap-1.5 text-[0.82rem] font-semibold text-[#3D3530] hover:text-[#E60023] transition-colors no-underline"
            style={{ textDecoration: "none" }}>
            Newsletter
          </Link>

          <Link to="/saved" aria-label={`Saved (${saved.length})`}
            className="relative inline-flex items-center justify-center w-9 h-9 rounded-full border border-[#E8E0D5]"
            style={{ background: "#F2EDE4", textDecoration: "none", color: "#3D3530" }}>
            <BookmarkIcon size={16} filled={saved.length > 0} />
            {saved.length > 0 && (
              <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] bg-[#E60023] text-white text-[0.6rem] font-bold rounded-full flex items-center justify-center px-1">
                {saved.length > 99 ? "99+" : saved.length}
              </span>
            )}
          </Link>

          <a href="https://github.com/Veeresh36" target="_blank" rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-1.5 bg-[#1A1612] text-[#FAF8F4] px-4 py-2 rounded-full text-xs font-semibold hover:bg-[#E60023] transition-all duration-300"
            aria-label="Follow on GitHub">
            GitHub ↗
          </a>
        </div>
      </div>
    </nav>
  );
};

// ─── PAGE STYLES (smooth, no layout jumps) ───────────────────
const PageStyles = () => (
  <style>{`
    .ab-fade{animation:abFade .45s ease both}
    @keyframes abFade{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
    .ab-grid{display:grid;gap:24px;grid-template-columns:repeat(auto-fill,minmax(290px,1fr))}
    .ab-grid.list{grid-template-columns:1fr;gap:14px}
    .ab-card{position:relative;display:flex;flex-direction:column;background:#fff;border:1px solid #E8E0D5;border-radius:20px;overflow:hidden;text-decoration:none;color:inherit;
      transition:transform .25s ease,box-shadow .25s ease,border-color .25s ease;content-visibility:auto;contain-intrinsic-size:auto 400px}
    .ab-card:hover{transform:translateY(-4px);box-shadow:0 18px 40px -16px rgba(26,22,18,.25);border-color:#D9CDBE}
    .ab-grid.list .ab-card{flex-direction:row;align-items:center;gap:18px;padding:12px;border-radius:16px;contain-intrinsic-size:auto 120px}
    .ab-thumb{position:relative;aspect-ratio:16/9;overflow:hidden;background:#F2EDE4}
    .ab-grid.list .ab-thumb{width:200px;flex-shrink:0;border-radius:12px}
    .ab-thumb img{width:100%;height:100%;object-fit:cover;transition:transform .5s ease}
    .ab-card:hover .ab-thumb img{transform:scale(1.04)}
    .ab-body{padding:16px 18px 18px;display:flex;flex-direction:column;gap:8px;flex:1;min-width:0}
    .ab-grid.list .ab-body{padding:0}
    .ab-cat{font-size:.68rem;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:#E60023}
    .ab-title{font-family:'DM Serif Display',serif;font-size:1.08rem;line-height:1.35;color:#1A1612;margin:0;transition:color .2s}
    .ab-card:hover .ab-title{color:#E60023}
    .ab-excerpt{font-size:.82rem;line-height:1.6;color:#8C7E74;margin:0;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
    .ab-meta{margin-top:auto;font-size:.74rem;color:#A09388;font-weight:500}
    .ab-save{position:absolute;top:10px;right:10px;z-index:2;width:34px;height:34px;border-radius:50%;border:none;cursor:pointer;display:flex;align-items:center;justify-content:center;
      background:rgba(255,255,255,.92);color:#E60023;box-shadow:0 2px 10px rgba(0,0,0,.12);transition:transform .2s,background .2s}
    .ab-save:hover{transform:scale(1.1)}
    .ab-save.on{background:#E60023;color:#fff}
    .ab-grid.list .ab-save{top:50%;right:14px;transform:translateY(-50%)}
    .ab-grid.list .ab-save:hover{transform:translateY(-50%) scale(1.1)}
    .ab-chip{white-space:nowrap;border:1px solid #E8E0D5;background:#fff;color:#3D3530;border-radius:999px;padding:8px 16px;font-size:.82rem;font-weight:600;cursor:pointer;transition:all .2s;font-family:inherit}
    .ab-chip:hover{border-color:#1A1612}.ab-chips .ab-chip{text-transform:capitalize}
    .ab-chip.on{background:#1A1612;color:#fff;border-color:#1A1612}
    .ab-chip small{opacity:.6;margin-left:6px;font-weight:600}
    .ab-bar{position:sticky;top:64px;z-index:40;background:rgba(250,248,244,.88);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border-bottom:1px solid #E8E0D5}
    .ab-chips{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch;scroll-snap-type:x proximity;padding:2px 0}
    .ab-chips::-webkit-scrollbar{display:none}
    .ab-chips>button{scroll-snap-align:start}
    .ab-feature{display:grid;grid-template-columns:1.25fr 1fr;gap:0;border-radius:28px;overflow:hidden;background:#1A1612;color:#FAF8F4;text-decoration:none;
      transition:transform .3s ease,box-shadow .3s ease}
    .ab-feature:hover{transform:translateY(-4px);box-shadow:0 30px 70px -24px rgba(26,22,18,.5)}
    .ab-feature .ab-thumb{aspect-ratio:auto;min-height:300px;height:100%}
    @media (max-width:820px){.ab-feature{grid-template-columns:1fr}.ab-feature .ab-thumb{aspect-ratio:16/9;min-height:0}
      .ab-grid.list .ab-card{flex-direction:column;align-items:stretch}.ab-grid.list .ab-thumb{width:100%}.ab-grid.list .ab-save{top:22px;right:22px;transform:none}}
    .ab-search{display:flex;align-items:center;gap:10px;background:#fff;border:1.5px solid #E8E0D5;border-radius:999px;padding:0 18px;height:48px;transition:border-color .2s,box-shadow .2s}
    .ab-search:focus-within{border-color:#1A1612;box-shadow:0 0 0 4px rgba(26,22,18,.06)}
    .ab-search input{border:none;outline:none;background:transparent;flex:1;font-size:.92rem;font-family:inherit;color:#1A1612;min-width:0}
    .ab-search kbd{font-size:.7rem;border:1px solid #E8E0D5;border-radius:6px;padding:2px 7px;color:#8C7E74;background:#FAF8F4}
    .ab-select{border:1px solid #E8E0D5;background:#fff;border-radius:999px;padding:8px 14px;font-size:.82rem;font-weight:600;color:#3D3530;font-family:inherit;cursor:pointer}
    .ab-seg{display:flex;background:#fff;border:1px solid #E8E0D5;border-radius:999px;padding:3px}
    .ab-seg button{border:none;background:transparent;width:34px;height:30px;border-radius:999px;cursor:pointer;color:#8C7E74;display:flex;align-items:center;justify-content:center;transition:all .2s}
    .ab-seg button.on{background:#1A1612;color:#fff}
    @media (prefers-reduced-motion:reduce){.ab-fade,.ab-card,.ab-thumb img,.ab-feature{animation:none!important;transition:none!important}}
  `}</style>
);

const fmtDate = (d) => (d ? new Date(d).toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" }) : "");

const SaveButton = ({ slug }) => {
  const { saved, toggleSave } = useSaved();
  const on = saved.includes(slug);
  return (
    <button
      type="button"
      className={`ab-save ${on ? "on" : ""}`}
      aria-label={on ? "Remove from saved" : "Save post"}
      aria-pressed={on}
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleSave(slug); }}
    >
      <BookmarkIcon size={16} filled={on} />
    </button>
  );
};

const Thumb = ({ post, priority = false }) => (
  <div className="ab-thumb">
    {post.image ? (
      <img
        src={post.image}
        alt={post.title}
        width="640"
        height="360"
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        fetchPriority={priority ? "high" : "auto"}
      />
    ) : (
      <div style={{ ...post.gradientStyle, width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "3rem" }}>{post.emoji}</div>
    )}
  </div>
);

const PostCard = ({ post, index }) => (
  <div style={{ position: "relative" }} className="ab-fade" >
    <Link to={`/blog/${post.slug}`} className="ab-card" aria-label={`Read: ${post.title}`} style={{ height: "100%" }}>
      <Thumb post={post} priority={index < 3} />
      <div className="ab-body">
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
          <span className="ab-cat">{post.category}</span>
          {post.series && (
            <span style={{ fontSize: ".65rem", fontWeight: 700, letterSpacing: ".06em", textTransform: "uppercase", background: "rgba(230,0,35,0.09)", color: "#E60023", padding: "3px 9px", borderRadius: 999 }}>
              📚 Part {post.series.part}{post.series.total ? `/${post.series.total}` : ""}
            </span>
          )}
        </div>
        <h3 className="ab-title">{post.title}</h3>
        {post.excerpt && <p className="ab-excerpt">{post.excerpt}</p>}
        <span className="ab-meta">{fmtDate(post.date)}{post.readingTime ? ` · ${post.readingTime}` : ""}</span>
      </div>
    </Link>
    <SaveButton slug={post.slug} />
  </div>
);

const FeaturedPost = ({ post }) => (
  <Link to={`/blog/${post.slug}`} className="ab-feature ab-fade" aria-label={`Read: ${post.title}`}>
    <Thumb post={post} priority />
    <div style={{ padding: "clamp(24px,4vw,44px)", display: "flex", flexDirection: "column", justifyContent: "center", gap: 14 }}>
      <span style={{ alignSelf: "flex-start", background: "rgba(255,255,255,.12)", border: "1px solid rgba(255,255,255,.2)", borderRadius: 999, padding: "5px 14px", fontSize: ".68rem", fontWeight: 700, letterSpacing: ".14em", textTransform: "uppercase", color: "#FFB020" }}>
        {post.series ? `📚 Series · Part ${post.series.part}${post.series.total ? ` of ${post.series.total}` : ""}` : "Latest guide"}
      </span>
      <h2 style={{ fontFamily: "'DM Serif Display',serif", fontSize: "clamp(1.5rem,2.6vw,2.1rem)", lineHeight: 1.2, margin: 0 }}>{post.title}</h2>
      {post.excerpt && <p style={{ margin: 0, color: "rgba(250,248,244,.7)", lineHeight: 1.7, fontSize: ".95rem", display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{post.excerpt}</p>}
      <span style={{ color: "rgba(250,248,244,.55)", fontSize: ".8rem" }}>{fmtDate(post.date)} · {post.readingTime}</span>
      <span style={{ marginTop: 6, alignSelf: "flex-start", background: "#FAF8F4", color: "#1A1612", borderRadius: 999, padding: "11px 24px", fontWeight: 700, fontSize: ".85rem" }}>Read guide →</span>
    </div>
  </Link>
);

const EmptyState = ({ query, onClear }) => (
  <div style={{ textAlign: "center", padding: "80px 24px" }}>
    <div style={{ fontSize: "3.4rem", marginBottom: 16 }}>🔍</div>
    <p style={{ fontFamily: "'DM Serif Display',serif", fontSize: "1.5rem", color: "#1A1612", marginBottom: 8 }}>No posts found</p>
    <p style={{ fontSize: ".9rem", color: "#8C7E74", marginBottom: 24 }}>
      {query ? `No results for "${query}". Try a different search.` : "No posts in this category yet."}
    </p>
    <button type="button" onClick={onClear} className="ab-chip on">Clear filters</button>
  </div>
);

const PAGE_SIZE = 12;

// ─── MAIN PAGE ───────────────────────────────────────────────
export default function AllBlogs() {
  const manifest = useLoaderData();
  const { posts } = useBlogPosts(manifest);
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState(searchParams.get("q") || "");
  const [activeCategory, setActiveCategory] = useState(searchParams.get("cat") || "All");
  const [formatFilter, setFormatFilter] = useState("all");
  const [readFilter, setReadFilter] = useState("all");
  const [sort, setSort] = useState("latest");
  const [viewMode, setViewMode] = useState("grid");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const searchRef = useRef(null);
  const deferredQuery = useDeferredValue(query);

  useEffect(() => { window.scrollTo({ top: 0, behavior: "instant" }); }, []);

  // Keep URL in sync (replace, so Back button isn't polluted)
  useEffect(() => {
    const p = {};
    if (query) p.q = query;
    if (activeCategory !== "All") p.cat = activeCategory;
    setSearchParams(p, { replace: true });
  }, [query, activeCategory, setSearchParams]);

  // "/" focuses search
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "/" && !/input|textarea|select/i.test(document.activeElement?.tagName || "")) {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const categories = useMemo(() => {
    const counts = new Map();
    posts.forEach((p) => counts.set(p.category || "General", (counts.get(p.category || "General") || 0) + 1));
    return [["All", posts.length], ...[...counts.entries()].sort((a, b) => b[1] - a[1])];
  }, [posts]);

  const filtered = useMemo(() => {
    let result = [...posts];
    if (activeCategory !== "All") result = result.filter((p) => p.category === activeCategory);
    if (formatFilter === "series") result = result.filter((p) => Boolean(p.series?.slug));
    else if (formatFilter === "standalone") result = result.filter((p) => !p.series?.slug);
    if (readFilter !== "all") {
      result = result.filter((p) => {
        const mins = parseInt(String(p.readingTime || ""), 10);
        if (!Number.isFinite(mins)) return readFilter === "quick";
        return readFilter === "quick" ? mins < 12 : mins >= 15;
      });
    }
    const q = deferredQuery.trim().toLowerCase();
    if (q) {
      result = result.filter((p) =>
        p.title.toLowerCase().includes(q) ||
        p.excerpt.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q))
      );
    }
    if (sort === "latest") result.sort((a, b) => new Date(b.date) - new Date(a.date));
    else if (sort === "az") result.sort((a, b) => a.title.localeCompare(b.title));
    return result;
  }, [posts, deferredQuery, activeCategory, formatFilter, readFilter, sort]);

  const isDefaultView = !deferredQuery.trim() && activeCategory === "All" && formatFilter === "all" && readFilter === "all" && sort === "latest" && viewMode === "grid";
  const featured = isDefaultView ? filtered[0] : null;
  const rest = featured ? filtered.slice(1) : filtered;
  const visible = rest.slice(0, visibleCount);
  const hasMore = visibleCount < rest.length;

  const clearFilters = useCallback(() => {
    setQuery("");
    setActiveCategory("All");
    setFormatFilter("all");
    setReadFilter("all");
    setSort("latest");
  }, []);

  const filterKey = `${deferredQuery}|${activeCategory}|${formatFilter}|${readFilter}|${sort}`;
  const [prevFilterKey, setPrevFilterKey] = useState(filterKey);
  if (prevFilterKey !== filterKey) {
    setPrevFilterKey(filterKey);
    setVisibleCount(PAGE_SIZE);
  }

  const filtersActive = query || activeCategory !== "All" || formatFilter !== "all" || readFilter !== "all";

  return (
    <>
      <GlobalStyles />
      <PageStyles />
      <div style={{ background: "#FAF8F4", minHeight: "100vh" }}>
        <Navbar />

        {/* Header */}
        <header style={{ paddingTop: 100, paddingBottom: 28, paddingLeft: 24, paddingRight: 24, maxWidth: 1320, margin: "0 auto" }}>
          <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", flexWrap: "wrap", gap: 24 }}>
            <div>
              <p style={{ fontSize: ".72rem", fontWeight: 700, letterSpacing: ".14em", textTransform: "uppercase", color: "#E60023", margin: "0 0 10px" }}>
                {posts.length} guides · new every day
              </p>
              <h1 style={{ fontFamily: "'DM Serif Display',serif", fontSize: "clamp(2rem,4vw,3rem)", color: "#1A1612", margin: 0, lineHeight: 1.1 }}>
                All guides, <em style={{ color: "#8C7E74" }}>easy to find.</em>
              </h1>
            </div>
            <div style={{ width: "100%", maxWidth: 420 }}>
              <label htmlFor="blog-search" className="sr-only">Search blog posts</label>
              <div className="ab-search">
                <SearchIcon size={17} />
                <input
                  id="blog-search"
                  ref={searchRef}
                  type="search"
                  placeholder="Search guides, topics, tags…"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  autoComplete="off"
                />
                {!query && <kbd aria-hidden="true">/</kbd>}
              </div>
            </div>
          </div>
        </header>

        {/* Sticky filter bar */}
        <div className="ab-bar">
          <div style={{ maxWidth: 1320, margin: "0 auto", padding: "10px 24px", display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
            <div className="ab-chips" style={{ flex: 1, minWidth: 200 }} role="tablist" aria-label="Filter by category">
              {categories.map(([cat, n]) => (
                <button key={cat} type="button" role="tab" aria-selected={activeCategory === cat} className={`ab-chip ${activeCategory === cat ? "on" : ""}`} onClick={() => setActiveCategory(cat)}>
                  {cat}<small>{n}</small>
                </button>
              ))}
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0, flexWrap: "wrap" }}>
              {filtersActive && (
                <button type="button" onClick={clearFilters} className="ab-chip" style={{ color: "#E60023", borderColor: "#FFD0D8", background: "#FFF0F2" }}>
                  <CloseIcon size={11} /> Clear
                </button>
              )}
              <select className="ab-select" value={formatFilter} onChange={(e) => setFormatFilter(e.target.value)} aria-label="Filter by format">
                <option value="all">All Formats</option>
                <option value="series">Series</option>
                <option value="standalone">Standalone</option>
              </select>
              <select className="ab-select" value={readFilter} onChange={(e) => setReadFilter(e.target.value)} aria-label="Filter by read time">
                <option value="all">Any Length</option>
                <option value="quick">Quick (&lt;12m)</option>
                <option value="deep">Deep Dive (15m+)</option>
              </select>
              <select className="ab-select" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort posts">
                <option value="latest">Latest</option>
                <option value="az">A – Z</option>
              </select>
              <div className="ab-seg" role="group" aria-label="View mode">
                <button type="button" className={viewMode === "grid" ? "on" : ""} onClick={() => setViewMode("grid")} aria-label="Grid view" title="Grid view"><GridIcon size={16} /></button>
                <button type="button" className={viewMode === "list" ? "on" : ""} onClick={() => setViewMode("list")} aria-label="List view" title="List view"><ListIcon size={16} /></button>
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <main id="main-content" style={{ maxWidth: 1320, margin: "0 auto", padding: "28px 24px 80px", minHeight: "60vh" }}>
          {filtered.length === 0 ? (
            <EmptyState query={query} onClear={clearFilters} />
          ) : (
            <>
              <p aria-live="polite" style={{ fontSize: ".8rem", color: "#A09388", margin: "0 0 18px" }}>
                {filtered.length} result{filtered.length !== 1 ? "s" : ""}
                {activeCategory !== "All" && ` in ${activeCategory}`}
                {deferredQuery && ` for "${deferredQuery}"`}
              </p>

              {featured && <div style={{ marginBottom: 28 }}><FeaturedPost post={featured} /></div>}

              <div className={`ab-grid ${viewMode === "list" ? "list" : ""}`}>
                {visible.map((post, i) => <PostCard key={post.slug} post={post} index={i} />)}
              </div>

              <div style={{ textAlign: "center", paddingTop: 44 }}>
                {hasMore ? (
                  <button type="button" onClick={() => setVisibleCount((v) => v + PAGE_SIZE)} className="ab-chip on" style={{ padding: "13px 34px", fontSize: ".9rem" }}>
                    Show more guides ({rest.length - visibleCount} left)
                  </button>
                ) : (
                  <p style={{ fontSize: ".82rem", color: "#C8BDB4", fontWeight: 600, letterSpacing: ".06em" }}>✦ You've seen everything ✦</p>
                )}
              </div>
            </>
          )}

          <div className="mt-14">
            <NewsletterSubscribe variant="compact" />
          </div>
        </main>

        <footer style={{ background: "#1A1612", padding: "28px 24px", textAlign: "center" }}>
          <p style={{ fontFamily: "'DM Serif Display',serif", fontSize: "1.2rem", color: "#FAF8F4", margin: "0 0 4px" }}>
            Veeresh<span style={{ color: "#E60023" }}>.</span>
          </p>
          <p style={{ fontSize: ".78rem", color: "rgba(255,255,255,.35)", margin: 0 }}>
            © {new Date().getFullYear()} Veeresh Bashetti. All rights reserved.
          </p>
        </footer>
      </div>
    </>
  );
}
