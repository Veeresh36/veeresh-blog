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

// ─── Stay updated (RSS popup instead of raw XML page) ────────
const FEED = "https://www.veereshbashetti.com/rss.xml";

const RssModal = ({ onClose }) => {
    const [copied, setCopied] = useState(false);
    useEffect(() => {
        const onKey = (e) => e.key === "Escape" && onClose();
        document.addEventListener("keydown", onKey);
        const prev = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        return () => {
            document.removeEventListener("keydown", onKey);
            document.body.style.overflow = prev;
        };
    }, [onClose]);

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(FEED);
        } catch {
            const t = document.createElement("textarea");
            t.value = FEED;
            document.body.appendChild(t);
            t.select();
            document.execCommand("copy");
            t.remove();
        }
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const enc = encodeURIComponent(FEED);
    const readers = [
        { name: "Feedly", href: `https://feedly.com/i/subscription/feed/${enc}` },
        { name: "Inoreader", href: `https://www.inoreader.com/?add_feed=${enc}` },
        { name: "NewsBlur", href: `https://www.newsblur.com/?url=${enc}` },
    ];

    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="rss-title">
            <button type="button" aria-label="Close" onClick={onClose} className="absolute inset-0 bg-black/60 backdrop-blur-sm cursor-default" />
            <div className="pv-modal relative w-full max-w-[460px] rounded-3xl bg-white text-[#1A1612] p-7 shadow-2xl">
                <button type="button" aria-label="Close" onClick={onClose} className="absolute top-4 right-4 h-9 w-9 rounded-full bg-[#F2EDE4] hover:bg-[#1A1612] hover:text-white transition-colors">✕</button>
                <div className="h-12 w-12 rounded-2xl flex items-center justify-center text-white mb-4" style={{ background: "linear-gradient(135deg,#E60023,#FF7A45)" }}>
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="19" r="2" /><path d="M4 4a16 16 0 0 1 16 16h-3A13 13 0 0 0 4 7V4zm0 6a10 10 0 0 1 10 10h-3a7 7 0 0 0-7-7v-3z" /></svg>
                </div>
                <h3 id="rss-title" className="font-display text-2xl mb-1">What is RSS?</h3>
                <p className="text-sm text-[#6B5E54] mb-5">RSS is a feed that feed readers (Feedly, Inoreader) use to show you new posts automatically, without email. Paste this URL into a reader, or open it in one below.</p>
                <div className="flex items-center gap-2 rounded-xl border border-[#E8E0D5] bg-[#FAF8F4] p-2 pl-3 mb-4">
                    <code className="flex-1 text-xs break-all">{FEED}</code>
                    <button type="button" onClick={copy} className="shrink-0 rounded-lg bg-[#1A1612] text-white text-xs font-semibold px-4 py-2 hover:bg-[#E60023] transition-colors">{copied ? "Copied ✓" : "Copy"}</button>
                </div>
                <div className="grid grid-cols-3 gap-2 mb-4">
                    {readers.map((r) => (
                        <a key={r.name} href={r.href} target="_blank" rel="noopener noreferrer" className="rounded-xl border border-[#E8E0D5] py-2.5 text-center text-sm font-semibold hover:border-[#E60023] hover:text-[#E60023] transition-colors">{r.name}</a>
                    ))}
                </div>
                <a href="/rss.xml" target="_blank" rel="noopener noreferrer" className="block text-center text-xs text-[#8C7E74] hover:text-[#E60023] underline underline-offset-4">Open the feed page</a>
            </div>
        </div>
    );
};

// Email subscription is handled by Buttondown (free tier, double opt-in, unsubscribe links).
// Set VITE_BUTTONDOWN_USERNAME in Vercel env vars, then turn on "RSS to email" in Buttondown
// with https://www.veereshbashetti.com/rss.xml so every new post is emailed automatically.
const BD_USER = import.meta.env.VITE_BUTTONDOWN_USERNAME || "";

export const StayUpdated = () => {
    const [open, setOpen] = useState(false);
    const [email, setEmail] = useState("");
    const [sent, setSent] = useState(false);

    const onSubmit = (e) => {
        if (!BD_USER) {
            e.preventDefault();
            alert("Email subscriptions are being set up. Please check back soon, or use the RSS option for now.");
            return;
        }
        window.open(`https://buttondown.com/${BD_USER}`, "popupwindow", "scrolling=yes,width=560,height=640");
        setSent(true);
    };

    return (
        <section aria-labelledby="follow-heading" className="py-20 px-6">
            <HomeExtrasStyles />
            <div className="relative max-w-[1100px] mx-auto rounded-3xl p-10 md:p-14 text-center text-white overflow-hidden" style={{ background: "linear-gradient(135deg,#2A0A4A,#C2410C)" }}>
                <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-[#FFB020]/25 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-[#8B5CF6]/30 blur-3xl" />
                <p className="relative text-xs font-bold tracking-[0.16em] uppercase text-[#FFB020] mb-3">Newsletter</p>
                <h2 id="follow-heading" className="relative font-display text-[clamp(1.75rem,3.2vw,2.5rem)] mb-3">Get every new guide in your inbox</h2>
                <p className="relative text-white/80 max-w-xl mx-auto mb-8">
                    A new AI and web development guide is published daily at 12:00 PM IST. Enter your email (Gmail, Outlook, anything) and each new post lands in your inbox. No spam, unsubscribe anytime.
                </p>
                {sent ? (
                    <p className="relative font-semibold">Check your inbox to confirm your subscription ✓</p>
                ) : (
                    <form
                        action={BD_USER ? `https://buttondown.com/api/emails/embed-subscribe/${BD_USER}` : undefined}
                        method="post"
                        target="popupwindow"
                        onSubmit={onSubmit}
                        className="relative mx-auto flex max-w-lg flex-col sm:flex-row gap-3"
                    >
                        <label htmlFor="sub-email" className="sr-only">Email address</label>
                        <input
                            id="sub-email"
                            type="email"
                            name="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="you@gmail.com"
                            className="flex-1 rounded-full bg-white/95 text-[#1A1612] placeholder-[#8C7E74] px-6 py-3.5 outline-none focus:ring-4 focus:ring-[#FFB020]/50"
                        />
                        <input type="hidden" value="1" name="embed" />
                        <button type="submit" className="rounded-full bg-[#1A1612] text-white font-semibold px-7 py-3.5 hover:bg-black hover:-translate-y-0.5 transition-all">Subscribe</button>
                    </form>
                )}
                <p className="relative mt-5 text-xs text-white/60">
                    Prefer a feed reader?{" "}
                    <button type="button" onClick={() => setOpen(true)} className="underline underline-offset-4 hover:text-white">What is RSS? Use the RSS feed</button>
                </p>
            </div>
            {open && <RssModal onClose={() => setOpen(false)} />}
        </section>
    );
};

// ─── More to read: premium card grid ─────────────────────────
export const MoreToRead = ({ posts, onReadAll }) => {
    const latest = useMemo(() => [...posts].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5), [posts]);
    if (latest.length === 0) return null;
    const [first, ...rest] = latest;
    const fmt = (d) => (d ? new Date(d).toLocaleDateString("en-IN", { year: "numeric", month: "short", day: "numeric" }) : "");

    const Thumb = ({ p, className }) => (
        <div className={`relative overflow-hidden ${className}`} style={p.gradientStyle}>
            {p.image ? (
                <img src={p.image} alt={p.title} loading="lazy" decoding="async" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
            ) : (
                <span className="absolute inset-0 flex items-center justify-center text-5xl">{p.emoji}</span>
            )}
        </div>
    );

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
                        <Thumb p={first} className="aspect-video" />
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
                                <Thumb p={p} className="aspect-[4/3] rounded-xl" />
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
