/**
 * HomeExtras.jsx — new home page UX additions
 * - ReadingProgress: thin top scroll progress bar
 * - BackToTop: floating button (appears after scrolling)
 * - LearningPaths: "Start here" guided reading tracks
 * - AIWebSpotlight: horizontal scroll strip of AI + web dev posts
 * - StayUpdated: email newsletter signup
 * All client-only effects run inside useEffect, so SSG output stays safe.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
    BUTTONDOWN_ARCHIVE_URL,
    BUTTONDOWN_SUBSCRIBE_ACTION,
} from "../utils/newsletterConfig.js";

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
            "22-year-old-startup-developer-life",
            "first-project-failure-lessons",
        ],
    },
];

export const LearningPaths = ({ posts }) => {
    const [active, setActive] = useState("frontend");
    const bySlug = useMemo(() => Object.fromEntries(posts.map((p) => [p.slug, p])), [posts]);
    const path = PATHS.find((p) => p.id === active) || PATHS[0];
    const steps = path.slugs.map((s) => bySlug[s]).filter(Boolean);

    const totalMinutes = useMemo(() => {
        return steps.reduce((acc, p) => {
            const m = parseInt(String(p.readingTime || "5").match(/\d+/)?.[0] || "5", 10);
            return acc + m;
        }, 0);
    }, [steps]);

    return (
        <section aria-labelledby="paths-heading" className="py-24 px-6 relative overflow-hidden">
            <div
                aria-hidden="true"
                className="pointer-events-none absolute top-12 right-0 w-96 h-96 rounded-full"
                style={{ background: "radial-gradient(circle, rgba(230,0,35,0.05) 0%, transparent 70%)" }}
            />
            <div className="max-w-[1320px] mx-auto relative">
                {/* Header */}
                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
                    <div>
                        <div className="inline-flex items-center gap-2 rounded-full bg-[#FFF0F0] border border-[#FFD6DC] px-3.5 py-1 mb-3">
                            <span className="h-1.5 w-1.5 rounded-full bg-[#E60023] animate-pulseDot" />
                            <span className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#E60023]">
                                Guided Roadmaps
                            </span>
                        </div>
                        <h2 id="paths-heading" className="font-display text-[clamp(2rem,3.6vw,2.85rem)] leading-tight text-[#1A1612]">
                            Pick a path, <em className="text-[#8C7E74]">follow the order</em>
                        </h2>
                        <p className="mt-2.5 text-[#6B5E54] max-w-xl leading-relaxed">
                            New here? Each track is a curated step-by-step reading order so you build real momentum instead of jumping between random posts.
                        </p>
                    </div>

                    {/* Track selector pills */}
                    <div role="tablist" aria-label="Learning paths" className="flex flex-wrap gap-2.5">
                        {PATHS.map((p) => {
                            const isSelected = active === p.id;
                            return (
                                <button
                                    key={p.id}
                                    role="tab"
                                    aria-selected={isSelected}
                                    type="button"
                                    onClick={() => setActive(p.id)}
                                    className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold border transition-all duration-300 cursor-pointer ${
                                        isSelected
                                            ? "bg-[#141211] text-[#FAF8F4] border-[#141211] shadow-lg -translate-y-0.5"
                                            : "bg-white text-[#1A1612] border-[#E8E0D5] hover:border-[#1A1612]"
                                    }`}
                                >
                                    <span aria-hidden="true">{p.icon}</span>
                                    <span>{p.title}</span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Active Track Banner */}
                <div className="rounded-2xl bg-white border border-[#E8E0D5] px-5 py-4 mb-8 flex flex-wrap items-center justify-between gap-4 shadow-xs">
                    <div className="flex items-center gap-3">
                        <span
                            className="w-9 h-9 rounded-xl flex items-center justify-center text-lg"
                            style={{ background: `${path.color}18`, color: path.color }}
                            aria-hidden="true"
                        >
                            {path.icon}
                        </span>
                        <div>
                            <p className="text-xs font-bold uppercase tracking-wider" style={{ color: path.color }}>
                                {path.title} Track
                            </p>
                            <p className="text-sm text-[#4A3F37] font-medium">{path.blurb}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3 text-xs font-semibold text-[#7A6E64]">
                        <span className="px-3 py-1 rounded-full bg-[#FAF8F4] border border-[#E8E0D5]">
                            {steps.length} steps
                        </span>
                        <span className="px-3 py-1 rounded-full bg-[#FAF8F4] border border-[#E8E0D5]">
                            ~{totalMinutes} min total
                        </span>
                    </div>
                </div>

                {/* Roadmap Steps Grid */}
                <div className="relative">
                    {/* Desktop connector line */}
                    <div
                        aria-hidden="true"
                        className="hidden lg:block absolute top-9 left-12 right-12 h-[2px]"
                        style={{ background: `linear-gradient(90deg, ${path.color}55, #E8E0D5 50%, ${path.color}55)` }}
                    />

                    <ol key={active} className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4 relative">
                        {steps.map((post, i) => (
                            <li key={post.slug} className="pv-modal" style={{ animationDelay: `${i * 60}ms` }}>
                                <Link
                                    to={`/blog/${post.slug}`}
                                    className="group relative flex flex-col justify-between h-full rounded-3xl bg-white border border-[#E8E0D5] p-6 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl hover:border-[#1A1612]"
                                    style={{ textDecoration: "none" }}
                                >
                                    <div>
                                        <div className="flex items-center justify-between gap-3 mb-5">
                                            <span
                                                className="inline-flex items-center justify-center w-9 h-9 rounded-xl text-xs font-bold text-white shadow-sm transition-transform duration-300 group-hover:scale-110"
                                                style={{ background: path.color }}
                                            >
                                                0{i + 1}
                                            </span>
                                            <span className="text-[0.7rem] font-semibold text-[#8C7E74] bg-[#FAF8F4] border border-[#E8E0D5] px-2.5 py-1 rounded-full">
                                                {post.readingTime || "5 min"}
                                            </span>
                                        </div>

                                        <h3 className="font-display text-[1.15rem] leading-snug text-[#1A1612] group-hover:text-[#E60023] transition-colors line-clamp-3 mb-2">
                                            {post.title}
                                        </h3>

                                        {post.excerpt && (
                                            <p className="text-xs text-[#7A6E64] line-clamp-2 leading-relaxed">
                                                {post.excerpt}
                                            </p>
                                        )}
                                    </div>

                                    <div className="mt-5 pt-3.5 border-t border-[#F2EDE4] flex items-center justify-between text-xs font-bold text-[#1A1612] group-hover:text-[#E60023] transition-colors">
                                        <span>{i === 0 ? "Start here" : `Step ${i + 1}`}</span>
                                        <span className="transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true">→</span>
                                    </div>
                                </Link>
                            </li>
                        ))}
                    </ol>
                </div>
            </div>
        </section>
    );
};

// ─── Shared premium styles (custom scrollbar etc.) ───────────
export const HomeExtrasStyles = () => (
    <style>{`
    .pv-scroll{scrollbar-width:thin;scrollbar-color:#FF7A45 rgba(255,255,255,.08)}
    .pv-scroll::-webkit-scrollbar{height:8px}
    .pv-scroll::-webkit-scrollbar-track{background:rgba(255,255,255,.07);border-radius:999px;margin:0 8px}
    .pv-scroll::-webkit-scrollbar-thumb{background:linear-gradient(90deg,#E60023,#FF7A45,#FFB020);border-radius:999px;border:2px solid transparent;background-clip:padding-box}
    .pv-scroll::-webkit-scrollbar-thumb:hover{background:linear-gradient(90deg,#FF2D4F,#FF9A6B,#FFC94D);background-clip:padding-box}
    .pv-card{position:relative}
    .pv-card::before{content:"";position:absolute;inset:0;border-radius:inherit;padding:1px;background:linear-gradient(135deg,rgba(255,122,69,.0),rgba(255,122,69,.9),rgba(255,176,32,0));-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;opacity:0;transition:opacity .35s;pointer-events:none}
    .pv-card:hover::before{opacity:1}
    @keyframes pvFade{from{opacity:0;transform:translateY(12px) scale(.98)}to{opacity:1;transform:none}}
    .pv-modal{animation:pvFade .25s ease-out}
    `}</style>
);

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
        <section
            aria-labelledby="spot-heading"
            className="relative py-24 px-6 text-[#FAF8F4] overflow-hidden"
            style={{ background: "radial-gradient(900px 400px at 85% -10%, rgba(255,122,69,.22), transparent 60%), radial-gradient(700px 400px at 0% 110%, rgba(139,92,246,.20), transparent 60%), #14110E" }}
        >
            <HomeExtrasStyles />
            <div className="max-w-[1320px] mx-auto relative">
                <div className="flex items-end justify-between gap-6 flex-wrap mb-10">
                    <div>
                        <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 backdrop-blur px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#FFB020] mb-4">
                            <span className="h-1.5 w-1.5 rounded-full bg-[#FF7A45]" /> Trending · AI &amp; Web Dev
                        </span>
                        <h2 id="spot-heading" className="font-display text-[clamp(2rem,3.5vw,2.9rem)] leading-tight">
                            Fresh guides for <em className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF7A45] to-[#FFB020]">builders</em>
                        </h2>
                        <p className="mt-2 text-white/60 text-sm">Swipe or use the arrows. New guides added daily.</p>
                    </div>
                    <div className="flex gap-2">
                        <button type="button" aria-label="Scroll left" onClick={() => scrollBy(-1)} className="h-11 w-11 rounded-full border border-white/20 bg-white/5 hover:bg-gradient-to-r hover:from-[#E60023] hover:to-[#FF7A45] hover:border-transparent transition-all">←</button>
                        <button type="button" aria-label="Scroll right" onClick={() => scrollBy(1)} className="h-11 w-11 rounded-full border border-white/20 bg-white/5 hover:bg-gradient-to-r hover:from-[#E60023] hover:to-[#FF7A45] hover:border-transparent transition-all">→</button>
                    </div>
                </div>
                <div ref={scrollRef} className="pv-scroll flex gap-6 overflow-x-auto snap-x snap-mandatory pt-8 pb-12 px-4 -mt-6 -mx-4 scroll-px-4">
                    {items.map((p, i) => (
                        <Link
                            key={p.slug}
                            to={`/blog/${p.slug}`}
                            className="pv-card group snap-start shrink-0 w-[310px] rounded-[22px] overflow-hidden bg-white/[0.04] border border-white/10 backdrop-blur transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_24px_60px_-12px_rgba(255,122,69,.35)]"
                        >
                            <div className="relative aspect-video overflow-hidden" style={p.gradientStyle}>
                                {p.image && (
                                    <img src={p.image} alt={p.title} loading="lazy" width="310" height="174" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                                )}
                                <span className="absolute top-3 left-3 rounded-full bg-black/60 backdrop-blur px-2.5 py-1 text-[10px] font-bold tracking-widest">#{i + 1}</span>
                                <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/50 to-transparent" />
                            </div>
                            <div className="p-5">
                                <p className="text-[11px] uppercase tracking-widest text-[#FF7A45] font-bold">{p.category} · {p.readingTime}</p>
                                <h3 className="mt-2 font-semibold leading-snug line-clamp-3 min-h-[3.9rem]">{p.title}</h3>
                                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-white/70 group-hover:text-[#FFB020] transition-colors">Read guide <span className="transition-transform group-hover:translate-x-1">→</span></span>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>
        </section>
    );
};

// Email subscription is handled by Buttondown (double opt-in, one-click unsubscribe).
// On Buttondown's Free plan, new posts are emailed via .github/workflows/newsletter-on-new-post.yml
// (using BUTTONDOWN_API_KEY) or manually from Buttondown, with redirect back to /newsletter.
export const StayUpdated = () => {
    const [email, setEmail] = useState("");
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const onSubmit = (e) => {
        const trimmed = email.trim();
        if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
            e.preventDefault();
            setError("Please enter a valid email address.");
            return;
        }
        setError("");
        setSubmitting(true);
    };

    return (
        <section id="newsletter" aria-labelledby="follow-heading" className="py-20 px-6">
            <HomeExtrasStyles />
            <div
                className="relative max-w-[1100px] mx-auto rounded-3xl p-8 sm:p-12 md:p-14 text-center text-white overflow-hidden border border-[#2A2522] shadow-2xl"
                style={{
                    backgroundColor: "#141211",
                    backgroundImage:
                        "radial-gradient(circle at 85% 15%, rgba(230,0,35,0.22), transparent 45%), radial-gradient(circle at 12% 88%, rgba(245,158,11,0.12), transparent 42%), linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px)",
                    backgroundSize: "100% 100%, 100% 100%, 24px 24px, 24px 24px",
                }}
            >
                <div className="relative inline-flex items-center gap-2 rounded-full bg-[#E60023]/15 border border-[#E60023]/30 px-3.5 py-1 mb-4">
                    <span className="h-2 w-2 rounded-full bg-[#FF3B4E] animate-pulse" />
                    <span className="text-[11px] font-bold tracking-[0.16em] uppercase text-[#FF6B78]">
                        Daily Newsletter · 12:00 PM IST
                    </span>
                </div>

                <h2 id="follow-heading" className="relative font-display text-[clamp(1.85rem,3.4vw,2.65rem)] leading-tight text-[#FAF8F4] mb-3">
                    Get every new guide in your <span className="text-[#FF4D5E]">inbox</span>
                </h2>
                <p className="relative text-[#C2B8AE] max-w-xl mx-auto mb-6 leading-relaxed">
                    A new AI and web development guide is published daily at 12:00 PM IST. Enter your email and each new post lands in your inbox—zero spam, unsubscribe anytime.
                </p>

                <div className="relative flex flex-wrap items-center justify-center gap-2.5 mb-8 text-xs font-medium text-[#E7DFD7]">
                    {["Tested code examples", "Zero spam", "1-click unsubscribe"].map((perk) => (
                        <span
                            key={perk}
                            className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.04] border border-white/10 px-3.5 py-1.5"
                        >
                            <span className="text-emerald-400">✓</span> {perk}
                        </span>
                    ))}
                </div>

                <form
                    action={BUTTONDOWN_SUBSCRIBE_ACTION}
                    method="post"
                    onSubmit={onSubmit}
                    noValidate
                    className="relative mx-auto max-w-lg"
                >
                    <div className="flex flex-col sm:flex-row gap-3">
                        <label htmlFor="sub-email" className="sr-only">Email address</label>
                        <input
                            id="sub-email"
                            type="email"
                            name="email"
                            required
                            autoComplete="email"
                            value={email}
                            onChange={(e) => {
                                setEmail(e.target.value);
                                if (error) setError("");
                            }}
                            placeholder="you@gmail.com"
                            className="flex-1 rounded-full bg-white/95 text-[#1A1612] placeholder-[#8C7E74] px-6 py-3.5 outline-none focus:ring-4 focus:ring-[#E60023]/40"
                        />
                        <button
                            type="submit"
                            disabled={submitting}
                            className="rounded-full text-white font-semibold px-7 py-3.5 hover:-translate-y-0.5 transition-all disabled:opacity-60 cursor-pointer shadow-lg"
                            style={{
                                background: "linear-gradient(135deg, #FF3B4E, #E60023)",
                                boxShadow: "0 10px 26px -8px rgba(230, 0, 35, 0.55)",
                            }}
                        >
                            {submitting ? "Subscribing..." : "Subscribe →"}
                        </button>
                    </div>
                    {error && (
                        <p role="alert" className="mt-3 text-sm font-medium text-[#FF8A98]">
                            {error}
                        </p>
                    )}
                    <div className="mt-5 flex flex-wrap items-center justify-center gap-3 text-xs text-[#9C9086]">
                        <span>Double opt-in · <Link to="/privacy-policy" className="underline text-[#FAF8F4] hover:text-[#FF6B78]">Privacy Policy</Link></span>
                        <span aria-hidden="true">·</span>
                        <a
                            href={BUTTONDOWN_ARCHIVE_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="underline text-white hover:text-[#FFB020]"
                        >
                            Browse past issues ↗
                        </a>
                    </div>
                </form>
            </div>
        </section>
    );
};

// ─── More to read: premium card grid ─────────────────────────
const PostThumb = ({ p, className }) => (
    <div className={`relative overflow-hidden ${className}`} style={p.gradientStyle}>
        {p.image ? (
            <img src={p.image} alt={p.title} loading="lazy" decoding="async" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
        ) : (
            <span className="absolute inset-0 flex items-center justify-center text-5xl">{p.emoji}</span>
        )}
    </div>
);

export const MoreToRead = ({ posts, onReadAll }) => {
    const latest = useMemo(() => [...posts].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5), [posts]);
    if (latest.length === 0) return null;
    const [first, ...rest] = latest;
    const fmt = (d) => (d ? new Date(d).toLocaleDateString("en-IN", { year: "numeric", month: "short", day: "numeric" }) : "");

    return (
        <section aria-labelledby="latest-heading" className="py-24 px-6">
            <HomeExtrasStyles />
            <div className="max-w-[1320px] mx-auto">
                <div className="flex items-end justify-between mb-10 gap-8 flex-wrap">
                    <div>
                        <p className="text-xs font-bold tracking-[0.12em] uppercase text-[#E60023] mb-2">Recent Posts</p>
                        <h2 id="latest-heading" className="font-display text-[clamp(2rem,3.5vw,2.75rem)] text-[#1A1612]">
                            More <em className="text-[#8C7E74]">to read</em>
                        </h2>
                    </div>
                    <button type="button" onClick={onReadAll} className="inline-flex items-center gap-2 bg-[#1A1612] text-[#FAF8F4] font-semibold text-sm px-7 py-[0.85rem] rounded-full hover:bg-[#E60023] transition-all duration-300 hover:-translate-y-0.5 shadow-sm">
                        Read the Blog ↑
                    </button>
                </div>

                <div className="grid gap-6 lg:grid-cols-5">
                    <Link to={`/blog/${first.slug}`} className="group lg:col-span-3 rounded-[26px] overflow-hidden bg-white border border-[#E8E0D5] transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_28px_60px_-18px_rgba(26,22,18,.28)]">
                        <PostThumb p={first} className="aspect-video" />
                        <div className="p-7">
                            <div className="flex items-center gap-3 mb-3">
                                <span className="rounded-full bg-[#FFF0F0] text-[#E60023] text-[11px] font-bold uppercase tracking-widest px-3 py-1">Newest</span>
                                <span className="text-xs text-[#8C7E74] font-medium">{fmt(first.date)} · {first.readingTime}</span>
                            </div>
                            <h3 className="font-display text-[1.6rem] leading-snug text-[#1A1612] group-hover:text-[#E60023] transition-colors">{first.title}</h3>
                            <p className="mt-3 text-[#6B5E54] leading-relaxed line-clamp-2">{first.excerpt}</p>
                        </div>
                    </Link>

                    <div className="lg:col-span-2 grid gap-4">
                        {rest.map((p) => (
                            <Link key={p.slug} to={`/blog/${p.slug}`} className="group grid grid-cols-[132px_1fr] gap-4 items-center rounded-2xl bg-white border border-[#E8E0D5] p-3 transition-all duration-300 hover:-translate-y-1 hover:border-[#1A1612] hover:shadow-xl">
                                <PostThumb p={p} className="aspect-[4/3] rounded-xl" />
                                <div className="pr-2">
                                    <p className="text-[10px] font-bold uppercase tracking-widest text-[#E60023] mb-1">{p.category}</p>
                                    <h3 className="font-semibold text-[0.95rem] leading-snug text-[#1A1612] line-clamp-3 group-hover:text-[#E60023] transition-colors">{p.title}</h3>
                                    <p className="mt-1.5 text-[11px] text-[#8C7E74]">{fmt(p.date)} · {p.readingTime}</p>
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
};

export const ScanYourToolSpotlight = () => {
    const tools = [
        { name: "Merge & Edit PDF", tag: "PDF", dot: "#FF3B4E", href: "https://www.scanyourtool.com/tools/merge-pdf" },
        { name: "Compress Image", tag: "Media", dot: "#F59E0B", href: "https://www.scanyourtool.com/tools/compress-image" },
        { name: "JSON Formatter", tag: "Dev", dot: "#38BDF8", href: "https://www.scanyourtool.com/tools/json-formatter" },
        { name: "JWT Decoder", tag: "Auth", dot: "#A78BFA", href: "https://www.scanyourtool.com/tools/jwt-decoder" },
        { name: "Regex Tester", tag: "Code", dot: "#34D399", href: "https://www.scanyourtool.com/tools/regex-tester" },
        { name: "EMI & GST Calc", tag: "Finance", dot: "#FB7185", href: "https://www.scanyourtool.com/tools/emi-calculator" },
    ];

    const stats = [
        { value: "75+", label: "Browser tools" },
        { value: "0", label: "File uploads" },
        { value: "100%", label: "Free & instant" },
    ];

    return (
        <section aria-labelledby="scanyourtool-heading" className="w-full py-6">
            <div
                className="group relative w-full overflow-hidden border-y border-[#2A2522] shadow-xl transition-all duration-300 hover:border-[#E60023]/40"
                style={{
                    backgroundColor: "#141211",
                    backgroundImage:
                        "radial-gradient(circle at 85% 20%, rgba(230,0,35,0.18), transparent 45%), radial-gradient(circle at 10% 90%, rgba(245,158,11,0.08), transparent 40%), linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px)",
                    backgroundSize: "100% 100%, 100% 100%, 24px 24px, 24px 24px",
                }}
            >
                <div className="max-w-[1280px] mx-auto px-6 md:px-10 py-10 md:py-14 grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-8 lg:gap-12 items-center">
                    {/* Left: Editorial Copy, Stats & Interactive Tool Grid */}
                    <div>
                        <div className="inline-flex items-center gap-2 rounded-full bg-[#E60023]/15 border border-[#E60023]/30 px-3 py-1 mb-4">
                            <span className="h-2 w-2 rounded-full bg-[#FF3B4E] animate-pulse" />
                            <span className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#FF6B78]">
                                Web App · Built by Veeresh
                            </span>
                        </div>

                        <h2
                            id="scanyourtool-heading"
                            className="font-display text-[clamp(1.6rem,2.8vw,2.25rem)] leading-[1.12] text-[#FAF8F4] mb-3"
                        >
                            ScanYourTool — <span className="text-[#FF4D5E]">75+ Free</span> Browser Tools
                        </h2>

                        <p className="text-[0.95rem] leading-relaxed text-[#C2B8AE] mb-5 max-w-xl">
                            Merge a PDF, shrink an image, format JSON, or decode a JWT right inside your browser. Zero uploads, zero sign-up, zero watermarks.
                        </p>

                        {/* Quick Trust Stats */}
                        <div className="grid grid-cols-3 gap-3 max-w-md mb-6">
                            {stats.map((s) => (
                                <div
                                    key={s.label}
                                    className="rounded-2xl px-3.5 py-2.5 border border-white/10 bg-white/[0.03]"
                                >
                                    <div className="font-display text-xl text-[#FAF8F4] leading-none">{s.value}</div>
                                    <div className="text-[0.7rem] text-[#9C9086] mt-1 font-medium">{s.label}</div>
                                </div>
                            ))}
                        </div>

                        {/* Interactive Tool Launcher Pills */}
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-6">
                            {tools.map((t) => (
                                <a
                                    key={t.name}
                                    href={t.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs font-medium text-[#E7DFD7] bg-white/[0.04] border border-white/10 hover:border-[#FF4D5E]/50 hover:bg-white/[0.08] hover:-translate-y-0.5 transition-all duration-200"
                                    style={{ textDecoration: "none" }}
                                >
                                    <span className="flex items-center gap-2 truncate">
                                        <span
                                            aria-hidden="true"
                                            className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                                            style={{ backgroundColor: t.dot }}
                                        />
                                        <span className="truncate">{t.name}</span>
                                    </span>
                                    <span className="text-[0.62rem] uppercase tracking-wider text-[#9C9086] flex-shrink-0">
                                        {t.tag}
                                    </span>
                                </a>
                            ))}
                        </div>

                        <div className="flex flex-wrap items-center gap-4">
                            <a
                                href="https://www.scanyourtool.com/"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center justify-center gap-2 rounded-full text-white text-sm font-semibold px-6 py-3.5 hover:-translate-y-0.5 transition-all duration-200 shadow-lg"
                                style={{
                                    background: "linear-gradient(135deg, #FF3B4E, #E60023)",
                                    boxShadow: "0 10px 28px -8px rgba(230, 0, 35, 0.55)",
                                    textDecoration: "none",
                                }}
                            >
                                Open ScanYourTool.com ↗
                            </a>
                            <span className="text-xs text-[#9C9086]">
                                Works offline · Instant results
                            </span>
                        </div>
                    </div>

                    {/* Right: Custom Showcase Visual */}
                    <div className="relative">
                        <div
                            className="relative rounded-2xl overflow-hidden border border-white/10 shadow-2xl"
                            style={{ background: "#0E0D0C" }}
                        >
                            <img
                                src="/images/scanyourtool-showcase.webp"
                                alt="ScanYourTool browser workspace showing PDF Merge, Image Compression, JSON Formatter, and Privacy Shield"
                                width="800"
                                height="600"
                                loading="lazy"
                                decoding="async"
                                className="w-full h-auto block transition-transform duration-500 group-hover:scale-[1.03]"
                            />
                            <div
                                className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 rounded-xl px-3.5 py-2 backdrop-blur-md border border-white/10"
                                style={{ background: "rgba(14, 13, 12, 0.78)" }}
                            >
                                <span className="flex items-center gap-2 text-[0.72rem] font-semibold text-[#FAF8F4]">
                                    <span className="h-2 w-2 rounded-full bg-emerald-400" />
                                    100% Client-Side Processing
                                </span>
                                <span className="text-[0.68rem] font-mono text-[#9C9086]">scanyourtool.com</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};
