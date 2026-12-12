/**
 * HomeExtras.jsx — new home page UX additions
 * - ReadingProgress: thin top scroll progress bar
 * - BackToTop: floating button (appears after scrolling)
 * - LearningPaths: "Start here" guided reading tracks
 * - AIWebSpotlight: horizontal scroll strip of AI + web dev posts
 * - StayUpdated: RSS / follow call to action
 * All client-only effects run inside useEffect, so SSG output stays safe.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";

// ─── Reading progress + back to top ──────────────────────────
export const ReadingProgress = () => {
    const barRef = useRef(null);
    const [showTop, setShowTop] = useState(false);

    useEffect(() => {
        let ticking = false;
        const update = () => {
            const h = document.documentElement;
            const max = h.scrollHeight - h.clientHeight;
            const p = max > 0 ? Math.min(1, window.scrollY / max) : 0;
            if (barRef.current) barRef.current.style.transform = `scaleX(${p})`;
            setShowTop(window.scrollY > 900);
            ticking = false;
        };
        const onScroll = () => {
            if (!ticking) {
                ticking = true;
                requestAnimationFrame(update);
            }
        };
        update();
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    return (
        <>
            <div className="fixed top-0 left-0 right-0 h-[3px] z-[100] pointer-events-none" aria-hidden="true">
                <div
                    ref={barRef}
                    className="h-full origin-left bg-gradient-to-r from-[#E60023] via-[#FF7A45] to-[#FFB020]"
                    style={{ transform: "scaleX(0)", willChange: "transform" }}
                />
            </div>
            <button
                type="button"
                aria-label="Back to top"
                onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                className={`fixed bottom-6 right-6 z-[90] h-12 w-12 rounded-full bg-[#1A1612] text-white shadow-lg flex items-center justify-center transition-all duration-300 hover:bg-[#E60023] hover:-translate-y-1 ${showTop ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4 pointer-events-none"}`}
            >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 19V5M5 12l7-7 7 7" /></svg>
            </button>
        </>
    );
};

// ─── Learning paths ──────────────────────────────────────────
const PATHS = [
    {
        id: "frontend",
        icon: "⚛️",
        title: "Frontend Developer",
        blurb: "From roadmap to fast React apps.",
        color: "#0EA5E9",
        slugs: [
            "frontend-developer-roadmap-2026-learn-in-this-order",
            "react-state-12-things-every-developer-should-know",
            "12-ways-to-build-faster-react-apps",
            "do-frontend-developers-need-dsa-12-concepts-worth-learning",
        ],
    },
    {
        id: "backend",
        icon: "🛠️",
        title: "Backend & DevOps",
        blurb: "APIs, databases, Linux and containers.",
        color: "#10B981",
        slugs: [
            "types-of-apis-and-their-use-cases-explained",
            "15-sql-queries-every-developer-should-know",
            "20-linux-commands-every-developer-should-know",
            "docker-for-beginners-10-commands-and-concepts",
        ],
    },
    {
        id: "ai",
        icon: "🤖",
        title: "AI for Developers",
        blurb: "Use AI daily without losing your skills.",
        color: "#8B5CF6",
        slugs: [
            "how-i-actually-use-ai-every-day-as-a-developer-2026",
            "9-totally-free-ai-tools-for-developers-2026",
            "genai-developer-2026-hype-reality-pros-cons-students",
            "are-ai-jobs-in-demand-2026",
        ],
    },
    {
        id: "career",
        icon: "🚀",
        title: "Career & Mindset",
        blurb: "Grow, earn smart and stay sane.",
        color: "#F59E0B",
        slugs: [
            "best-programming-languages-to-learn-for-different-careers",
            "10-ai-prompts-to-prepare-for-your-next-job-search",
            "10-productivity-habits-that-actually-changed-my-work",
            "money-mistakes-20s",
        ],
    },
];

export const LearningPaths = ({ posts }) => {
    const [active, setActive] = useState("frontend");
    const bySlug = useMemo(() => Object.fromEntries(posts.map((p) => [p.slug, p])), [posts]);
    const path = PATHS.find((p) => p.id === active) || PATHS[0];
    const steps = path.slugs.map((s) => bySlug[s]).filter(Boolean);

    return (
        <section aria-labelledby="paths-heading" className="py-24 px-6">
            <div className="max-w-[1320px] mx-auto">
                <p className="text-xs font-bold tracking-[0.12em] uppercase text-[#E60023] mb-2">Start Here</p>
                <h2 id="paths-heading" className="font-display text-[clamp(2rem,3.5vw,2.75rem)] text-[#1A1612] mb-3">
                    Pick a path, <em className="text-[#8C7E74]">follow the order</em>
                </h2>
                <p className="text-[#6B5E54] max-w-2xl mb-8">
                    New here? Each track is a hand-picked reading order so you learn step by step instead of jumping between random posts.
                </p>

                <div role="tablist" aria-label="Learning paths" className="flex flex-wrap gap-3 mb-8">
                    {PATHS.map((p) => (
                        <button
                            key={p.id}
                            role="tab"
                            aria-selected={active === p.id}
                            type="button"
                            onClick={() => setActive(p.id)}
                            className={`px-5 py-2.5 rounded-full text-sm font-semibold border transition-all duration-300 ${active === p.id ? "bg-[#1A1612] text-white border-[#1A1612] shadow-md" : "bg-white text-[#1A1612] border-[#E8E0D5] hover:border-[#1A1612]"}`}
                        >
                            <span className="mr-2" aria-hidden="true">{p.icon}</span>{p.title}
                        </button>
                    ))}
                </div>

                <p className="text-sm font-medium mb-5" style={{ color: path.color }}>{path.blurb}</p>

                <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" style={{ minHeight: 168 }}>
                    {steps.map((post, i) => (
                        <li key={post.slug}>
                            <Link
                                to={`/blog/${post.slug}`}
                                className="group relative block h-full rounded-2xl bg-white border border-[#E8E0D5] p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
                                style={{ borderTop: `3px solid ${path.color}` }}
                            >
                                <span className="text-xs font-bold tracking-widest" style={{ color: path.color }}>STEP {i + 1}</span>
                                <h3 className="mt-2 font-semibold text-[#1A1612] leading-snug group-hover:text-[#E60023] transition-colors">
                                    {post.title}
                                </h3>
                                <p className="mt-3 text-xs text-[#8C7E74]">{post.readingTime}</p>
                            </Link>
                        </li>
                    ))}
                </ol>
            </div>
        </section>
    );
};

// ─── AI + Web spotlight ──────────────────────────────────────
const SPOT_RE = /\b(ai|llm|gpt|gemini|prompt|react|web|frontend|api|http|css|javascript|typescript|docker|linux)\b/i;

export const AIWebSpotlight = ({ posts }) => {
    const items = useMemo(() => {
        const sorted = [...posts].sort((a, b) => new Date(b.date) - new Date(a.date));
        return sorted
            .filter((p) => SPOT_RE.test(`${p.title} ${(p.keywords || []).join(" ")}`))
            .slice(0, 8);
    }, [posts]);
    const scrollRef = useRef(null);
    if (items.length < 3) return null;

    const scrollBy = (dir) => {
        const el = scrollRef.current;
        if (el) el.scrollBy({ left: dir * 340, behavior: "smooth" });
    };

    return (
        <section aria-labelledby="spot-heading" className="py-24 px-6 bg-[#1A1612] text-[#FAF8F4]">
            <div className="max-w-[1320px] mx-auto">
                <div className="flex items-end justify-between gap-6 flex-wrap mb-8">
                    <div>
                        <p className="text-xs font-bold tracking-[0.12em] uppercase text-[#FF7A45] mb-2">Trending · AI &amp; Web Dev</p>
                        <h2 id="spot-heading" className="font-display text-[clamp(2rem,3.5vw,2.75rem)]">
                            Fresh guides for <em className="text-[#FFB020]">builders</em>
                        </h2>
                    </div>
                    <div className="flex gap-2">
                        <button type="button" aria-label="Scroll left" onClick={() => scrollBy(-1)} className="h-11 w-11 rounded-full border border-white/20 hover:bg-white hover:text-[#1A1612] transition-colors">←</button>
                        <button type="button" aria-label="Scroll right" onClick={() => scrollBy(1)} className="h-11 w-11 rounded-full border border-white/20 hover:bg-white hover:text-[#1A1612] transition-colors">→</button>
                    </div>
                </div>
                <div ref={scrollRef} className="flex gap-5 overflow-x-auto snap-x snap-mandatory pb-4 -mx-2 px-2" style={{ scrollbarWidth: "thin" }}>
                    {items.map((p) => (
                        <Link
                            key={p.slug}
                            to={`/blog/${p.slug}`}
                            className="group snap-start shrink-0 w-[300px] rounded-2xl overflow-hidden bg-white/5 border border-white/10 hover:border-[#FF7A45] transition-all duration-300 hover:-translate-y-1"
                        >
                            <div className="aspect-video overflow-hidden" style={p.gradientStyle}>
                                {p.image && (
                                    <img src={p.image} alt={p.title} loading="lazy" width="300" height="169" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                                )}
                            </div>
                            <div className="p-4">
                                <p className="text-[11px] uppercase tracking-widest text-[#FF7A45] font-bold">{p.category} · {p.readingTime}</p>
                                <h3 className="mt-2 font-semibold leading-snug line-clamp-3">{p.title}</h3>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>
        </section>
    );
};

// ─── Stay updated ────────────────────────────────────────────
export const StayUpdated = () => (
    <section aria-labelledby="follow-heading" className="py-20 px-6">
        <div className="max-w-[1100px] mx-auto rounded-3xl p-10 md:p-14 text-center text-white" style={{ background: "linear-gradient(135deg,#2A0A4A,#C2410C)" }}>
            <h2 id="follow-heading" className="font-display text-[clamp(1.75rem,3.2vw,2.5rem)] mb-3">A new guide lands every day at 12:00 PM IST</h2>
            <p className="text-white/80 max-w-xl mx-auto mb-8">
                Fresh posts on AI, web development and developer careers. Never miss one: add the RSS feed to your reader.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
                <a href="/rss.xml" className="rounded-full bg-white text-[#1A1612] font-semibold px-7 py-3 hover:-translate-y-0.5 transition-transform">Subscribe via RSS</a>
                <Link to="/blog" className="rounded-full border border-white/40 font-semibold px-7 py-3 hover:bg-white/10 transition-colors">Browse all guides</Link>
            </div>
        </div>
    </section>
);
