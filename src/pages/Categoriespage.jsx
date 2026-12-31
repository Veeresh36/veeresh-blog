import { useState, useEffect } from "react";
import manifestData from "../../public/blogs/manifest.json";
import { Link } from "react-router-dom";

const SITE = {
  name: "Veeresh Bashetti",
  githubUrl: "https://github.com/Veeresh36",
  email: "veeresh.b.bashetti@gmail.com",
};

const REAL_POSTS = (manifestData.posts || [])
  .filter((p) => !p.noindex)
  .map((p) => ({
    slug: p.slug,
    title: p.title,
    category: (p.category || "tech").toLowerCase().trim(),
    emoji: p.emoji || "📝",
    date: p.date || "",
    readingTime: p.readingTime || "10 min read",
    meta: p.meta || p.readingTime || "",
    image: p.image,
  }));

const CATEGORY_META = {
  tech: {
    title: "Tech & Engineering",
    slug: "tech",
    emoji: "💻",
    accent: "#E60023",
    accentLight: "rgba(230,0,35,0.07)",
    accentBorder: "rgba(230,0,35,0.22)",
    description: "HTML5, CSS, JavaScript ES2026, React, Next.js, Python, Django, SQL, AI engineering, and web performance guides with tested code.",
    tagLabel: "Code & Architecture",
  },
  career: {
    title: "Developer Career",
    slug: "career",
    emoji: "💼",
    accent: "#1A56DB",
    accentLight: "rgba(26,86,219,0.08)",
    accentBorder: "rgba(26,86,219,0.22)",
    description: "Honest lessons from startup engineering, interviews, roadmaps, and real-world career decisions for developers in India.",
    tagLabel: "Work & Growth",
  },
};

function groupByCategory(posts) {
  const map = new Map();
  posts.forEach((p) => {
    const key = (p.category || "tech").toLowerCase().trim();
    const mappedKey = CATEGORY_META[key] ? key : "tech";
    if (!map.has(mappedKey)) map.set(mappedKey, []);
    map.get(mappedKey).push(p);
  });

  return [...map.entries()].map(([key, items]) => ({
    key,
    posts: items,
    ...CATEGORY_META[key],
  }));
}

function computeStats(posts) {
  if (!posts.length) return { latest: "Dec 2026", avgRead: "15 min" };

  const dates = posts.map((p) => p.date).filter(Boolean).sort();
  const latestDate = dates[dates.length - 1];
  const latestLabel = latestDate
    ? new Date(latestDate).toLocaleDateString("en-IN", { month: "short", year: "numeric" })
    : "Dec 2026";

  const totalMins = posts.reduce((sum, p) => {
    const m = parseInt(String(p.readingTime || ""), 10);
    return sum + (Number.isFinite(m) && m > 0 ? m : 12);
  }, 0);
  const avgMins = Math.round(totalMins / posts.length);

  return { latest: latestLabel, avgRead: `${avgMins} min` };
}

function useDarkMode() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const s = localStorage.getItem("blog-theme");
    const preferred = s ? s === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
    if (preferred) {
      queueMicrotask(() => setDark(true));
    }
  }, []);
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
    localStorage.setItem("blog-theme", dark ? "dark" : "light");
  }, [dark]);
  return [dark, () => setDark((d) => !d)];
}

const Navbar = ({ dark, toggleDark }) => {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 30);
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);

  const navBg = dark
    ? scrolled ? "rgba(15,14,13,0.96)" : "rgba(15,14,13,0.85)"
    : scrolled ? "rgba(250,248,244,0.96)" : "rgba(250,248,244,0.85)";
  const border = dark ? "rgba(255,255,255,0.07)" : "#EAE4DC";
  const textMuted = dark ? "rgba(250,248,244,0.52)" : "#5A5046";

  return (
    <header
      className="fixed top-0 left-0 right-0 z-50 transition-all duration-300"
      style={{ background: navBg, backdropFilter: "blur(18px)", borderBottom: `1px solid ${border}` }}
    >
      <div className="max-w-[1280px] mx-auto px-6 h-[62px] flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link to="/" className="font-['DM_Serif_Display',serif] text-[1.4rem]" style={{ color: dark ? "#FAF8F4" : "#1A1612", textDecoration: "none" }}>
            Veeresh<span style={{ color: "#E60023" }}>.</span>
          </Link>
          <span className="hidden sm:inline text-[0.72rem]" style={{ color: border }}>/</span>
          <span className="hidden sm:inline text-[0.74rem] font-semibold" style={{ color: textMuted }}>
            Categories
          </span>
        </div>

        <div className="flex items-center gap-3">
          <Link to="/blog" className="hidden md:inline-flex items-center gap-1.5 text-[0.76rem] font-semibold hover:text-red-500 transition-colors" style={{ color: textMuted, textDecoration: "none" }}>
            ← All Guides
          </Link>
          <Link to="/series" className="hidden md:inline-flex items-center gap-1.5 text-[0.76rem] font-semibold hover:text-red-500 transition-colors" style={{ color: textMuted, textDecoration: "none" }}>
            Series Playlists
          </Link>
          <button
            type="button"
            onClick={toggleDark}
            aria-label="Toggle dark mode"
            className="w-8 h-8 rounded-full flex items-center justify-center transition-all hover:scale-110 cursor-pointer"
            style={{ background: dark ? "rgba(255,255,255,0.08)" : "#F2ECE3", border: `1px solid ${border}`, color: dark ? "#FAF8F4" : "#1A1612" }}
          >
            {dark ? "☀️" : "🌙"}
          </button>
          <Link
            to="/contact"
            className="inline-flex items-center gap-1.5 text-[0.74rem] font-bold px-3.5 py-1.5 rounded-full transition-all hover:opacity-90"
            style={{ background: "#E60023", color: "#fff", textDecoration: "none" }}
          >
            Contact
          </Link>
        </div>
      </div>
    </header>
  );
};

const CategoryCard = ({ group, dark }) => {
  const [hovered, setHovered] = useState(false);
  const bg = dark ? "#1A1816" : "#FFFFFF";
  const border = hovered ? group.accentBorder : (dark ? "rgba(255,255,255,0.07)" : "#EAE4DC");
  const titleColor = dark ? "#FAF8F4" : "#1A1612";
  const mutedColor = dark ? "rgba(250,248,244,0.48)" : "#7A6E64";
  const previewPosts = group.posts.slice(0, 4);

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="rounded-2xl overflow-hidden flex flex-col justify-between transition-all duration-300"
      style={{
        background: bg,
        border: `1.5px solid ${border}`,
        transform: hovered ? "translateY(-4px)" : "none",
        boxShadow: hovered ? "0 18px 40px rgba(0,0,0,0.09)" : "0 2px 10px rgba(0,0,0,0.03)",
      }}
    >
      <div className="h-[3px] w-full" style={{ background: group.accent }} />

      <div className="p-6 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-start justify-between gap-3 mb-4">
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl flex-shrink-0"
              style={{ background: group.accentLight, border: `1px solid ${group.accentBorder}` }}
            >
              {group.emoji}
            </div>
            <span
              className="text-[0.65rem] font-bold tracking-[0.09em] uppercase px-2.5 py-1 rounded-full"
              style={{ background: group.accentLight, color: group.accent, border: `1px solid ${group.accentBorder}` }}
            >
              {group.tagLabel}
            </span>
          </div>

          <h2 className="font-['DM_Serif_Display',serif] text-[1.6rem] leading-tight mb-2" style={{ color: titleColor }}>
            {group.title}
          </h2>
          <p className="text-[0.84rem] leading-relaxed mb-5" style={{ color: mutedColor }}>
            {group.description}
          </p>

          <div className="space-y-2 mb-5 pt-4" style={{ borderTop: `1px solid ${dark ? "rgba(255,255,255,0.06)" : "#F0EBE3"}` }}>
            <div className="text-[0.64rem] font-bold uppercase tracking-[0.11em] mb-2" style={{ color: dark ? "rgba(250,248,244,0.3)" : "#9C8E84" }}>
              Latest in {group.title}
            </div>
            {previewPosts.map((p) => (
              <Link
                key={p.slug}
                to={`/blog/${p.slug}`}
                className="flex items-center gap-2.5 group/item py-1.5 rounded-lg transition-colors"
                style={{ textDecoration: "none" }}
              >
                <span className="text-sm flex-shrink-0">{p.emoji}</span>
                <span
                  className="text-[0.82rem] font-medium line-clamp-1 flex-1 transition-colors group-hover/item:text-red-500"
                  style={{ color: dark ? "rgba(250,248,244,0.8)" : "#2D2722" }}
                >
                  {p.title}
                </span>
                <span className="text-[0.72rem] flex-shrink-0" style={{ color: group.accent }}>→</span>
              </Link>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between pt-3" style={{ borderTop: `1px solid ${dark ? "rgba(255,255,255,0.06)" : "#F0EBE3"}` }}>
          <span className="text-[0.76rem] font-semibold" style={{ color: mutedColor }}>
            {group.posts.length} {group.posts.length === 1 ? "article" : "articles"}
          </span>
          <Link
            to={`/category/${group.slug}`}
            className="inline-flex items-center gap-1.5 text-[0.8rem] font-bold transition-all duration-200 hover:gap-2.5"
            style={{ color: group.accent, textDecoration: "none" }}
          >
            View all {group.title} →
          </Link>
        </div>
      </div>
    </div>
  );
};

const StatsRow = ({ categories, posts, dark }) => {
  const border = dark ? "rgba(255,255,255,0.07)" : "#EAE4DC";
  const { latest, avgRead } = computeStats(posts);
  const stats = [
    { label: "Total Guides", value: posts.length },
    { label: "Categories", value: categories.length },
    { label: "Latest", value: latest },
    { label: "Avg Read", value: avgRead },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-px rounded-2xl overflow-hidden mb-12" style={{ border: `1px solid ${border}` }}>
      {stats.map((s, i) => (
        <div
          key={s.label}
          className="flex flex-col items-center justify-center py-5 px-4 text-center"
          style={{
            background: dark ? "rgba(255,255,255,0.022)" : "#FFFFFF",
            borderRight: i < 3 ? `1px solid ${border}` : "none",
          }}
        >
          <div className="font-['DM_Serif_Display',serif] text-[1.75rem] leading-none mb-1" style={{ color: dark ? "#FAF8F4" : "#1A1612" }}>
            {s.value}
          </div>
          <div className="text-[0.63rem] font-semibold uppercase tracking-[0.1em]" style={{ color: dark ? "rgba(250,248,244,0.4)" : "#9C8E84" }}>
            {s.label}
          </div>
        </div>
      ))}
    </div>
  );
};

const Footer = () => (
  <footer style={{ background: "#0F0E0D" }}>
    <div className="h-px w-full" style={{ background: "linear-gradient(90deg,transparent,#E60023,transparent)" }} />
    <div className="max-w-[1280px] mx-auto px-6 pt-10 pb-8">
      <div className="flex flex-col md:flex-row items-start justify-between gap-6 pb-8" style={{ borderBottom: "1px solid rgba(250,248,244,0.07)" }}>
        <div>
          <div className="font-['DM_Serif_Display',serif] text-[1.7rem] mb-1.5" style={{ color: "#FAF8F4" }}>
            Veeresh<span style={{ color: "#E60023" }}>.</span>
          </div>
          <p className="text-[0.8rem] max-w-[280px] leading-relaxed" style={{ color: "rgba(250,248,244,0.48)" }}>
            Practical web development, AI engineering, and developer career guides from Hubballi, India.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/series"
            className="inline-flex items-center gap-2 font-bold text-[0.8rem] px-5 py-2.5 rounded-full hover:opacity-90 transition-all"
            style={{ background: "#E60023", color: "#fff", textDecoration: "none" }}
          >
            Series Playlists →
          </Link>
          <a
            href={SITE.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 font-bold text-[0.8rem] px-5 py-2.5 rounded-full border hover:opacity-90 transition-all"
            style={{ borderColor: "rgba(250,248,244,0.2)", color: "#FAF8F4", textDecoration: "none" }}
          >
            GitHub ↗
          </a>
        </div>
      </div>
      <div className="pt-5 flex flex-col md:flex-row items-center justify-between gap-3">
        <span className="text-[0.72rem]" style={{ color: "rgba(250,248,244,0.35)" }}>
          © {new Date().getFullYear()} Veeresh Bashetti. All rights reserved.
        </span>
        <div className="flex items-center gap-4 text-[0.72rem]" style={{ color: "rgba(250,248,244,0.4)" }}>
          <Link to="/about" style={{ color: "inherit", textDecoration: "none" }}>About</Link>
          <Link to="/contact" style={{ color: "inherit", textDecoration: "none" }}>Contact</Link>
          <Link to="/privacy-policy" style={{ color: "inherit", textDecoration: "none" }}>Privacy</Link>
          <Link to="/sitemap" style={{ color: "inherit", textDecoration: "none" }}>Sitemap</Link>
        </div>
      </div>
    </div>
  </footer>
);

export default function CategoriesPage() {
  const [dark, toggleDark] = useDarkMode();
  const [posts, setPosts] = useState(REAL_POSTS);
  const [query, setQuery] = useState("");

  const bg = dark ? "#0F0E0D" : "#FAF8F4";
  const border = dark ? "rgba(255,255,255,0.07)" : "#EAE4DC";

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    (async () => {
      try {
        const res = await fetch("/blogs/manifest.json");
        const ct = res.headers.get("content-type") || "";
        if (!res.ok || ct.includes("text/html")) return;
        const data = await res.json();
        if (Array.isArray(data.posts) && data.posts.length) {
          setPosts(data.posts.filter((p) => !p.noindex));
        }
      } catch {
        /* keep initial manifest */
      }
    })();
  }, []);

  const allGroups = groupByCategory(posts);
  const filtered = allGroups.filter(
    (g) =>
      g.title.toLowerCase().includes(query.toLowerCase()) ||
      g.description.toLowerCase().includes(query.toLowerCase()) ||
      g.tagLabel.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <>
      <style>{`
        body { font-family:'Outfit',sans-serif; background:${bg}; color:${dark ? "#FAF8F4" : "#1A1612"}; overflow-x:hidden; }
        a { text-decoration:none; }
      `}</style>

      <div style={{ background: bg, minHeight: "100vh" }}>
        <Navbar dark={dark} toggleDark={toggleDark} />

        <section className="max-w-[1280px] mx-auto px-6 pt-28 pb-10">
          <nav className="flex items-center gap-2 text-[0.72rem] font-medium mb-8 flex-wrap" style={{ color: dark ? "rgba(250,248,244,0.42)" : "#9C8E84" }}>
            <Link to="/" className="hover:text-red-500 transition-colors">Home</Link>
            <span>›</span>
            <Link to="/blog" className="hover:text-red-500 transition-colors">Blog</Link>
            <span>›</span>
            <span style={{ color: dark ? "rgba(250,248,244,0.8)" : "#3D3530" }}>Categories</span>
          </nav>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-[580px]">
              <span
                className="inline-block text-[0.66rem] font-bold tracking-[0.13em] uppercase px-3 py-1.5 rounded-full mb-4"
                style={{ background: "#E600230F", color: "#E60023", border: "1px solid #E6002322" }}
              >
                Browse Topics
              </span>
              <h1 className="font-['DM_Serif_Display',serif] leading-[1.04] tracking-[-0.02em] mb-3" style={{ fontSize: "clamp(2.2rem,5vw,3.4rem)", color: dark ? "#FAF8F4" : "#1A1612" }}>
                All Categories
              </h1>
              <p className="text-[0.95rem] leading-relaxed" style={{ color: dark ? "rgba(250,248,244,0.5)" : "#7A6E64" }}>
                Every guide on this site is organized under two core tracks—hands-on engineering tutorials and real-world developer career lessons.
              </p>
            </div>

            <div className="relative w-full lg:w-[270px]">
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter categories..."
                aria-label="Filter categories"
                className="w-full px-4 py-2.5 rounded-xl text-[0.84rem] border"
                style={{
                  background: dark ? "#1A1816" : "#FFFFFF",
                  borderColor: border,
                  color: dark ? "#FAF8F4" : "#1A1612",
                }}
              />
            </div>
          </div>
        </section>

        <section className="max-w-[1280px] mx-auto px-6 pb-20">
          <StatsRow categories={allGroups} posts={posts} dark={dark} />

          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 rounded-2xl text-center" style={{ background: dark ? "rgba(255,255,255,0.02)" : "#F9F6F1", border: `1px dashed ${border}` }}>
              <div className="text-4xl mb-3">🔍</div>
              <h2 className="font-['DM_Serif_Display',serif] text-2xl mb-2" style={{ color: dark ? "#FAF8F4" : "#1A1612" }}>
                No matching categories
              </h2>
              <button
                type="button"
                onClick={() => setQuery("")}
                className="mt-2 px-5 py-2.5 rounded-full text-[0.8rem] font-bold cursor-pointer border-none"
                style={{ background: "#E60023", color: "#fff" }}
              >
                Clear filter
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filtered.map((group) => (
                <CategoryCard key={group.key} group={group} dark={dark} />
              ))}
            </div>
          )}
        </section>

        <section className="max-w-[1280px] mx-auto px-6 pb-20">
          <div className="rounded-2xl px-8 py-10 flex flex-col md:flex-row items-center justify-between gap-6" style={{ background: dark ? "rgba(255,255,255,0.03)" : "#FFFFFF", border: `1px solid ${border}` }}>
            <div>
              <h2 className="font-['DM_Serif_Display',serif] text-[1.5rem] mb-1" style={{ color: dark ? "#FAF8F4" : "#1A1612" }}>
                Prefer step-by-step learning tracks?
              </h2>
              <p className="text-[0.85rem]" style={{ color: dark ? "rgba(250,248,244,0.5)" : "#7A6E64" }}>
                Follow our structured multi-part series playlists from Part 1 to mastery.
              </p>
            </div>
            <div className="flex items-center gap-3 flex-shrink-0 flex-wrap">
              <Link
                to="/series"
                className="inline-flex items-center gap-2 font-bold text-[0.82rem] px-6 py-3 rounded-full hover:opacity-90 transition-all"
                style={{ background: "#E60023", color: "#fff" }}
              >
                Browse Series Playlists →
              </Link>
              <Link
                to="/newsletter"
                className="inline-flex items-center gap-2 font-bold text-[0.82rem] px-6 py-3 rounded-full hover:opacity-90 transition-all"
                style={{ background: dark ? "rgba(255,255,255,0.08)" : "#1A1612", color: "#fff" }}
              >
                Join Newsletter
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center text-[0.8rem] font-semibold px-5 py-3 rounded-full border hover:opacity-80 transition-all"
                style={{ borderColor: border, color: dark ? "rgba(250,248,244,0.75)" : "#3D3530" }}
              >
                Contact →
              </Link>
            </div>
          </div>
        </section>

        <Footer />
      </div>
    </>
  );
}