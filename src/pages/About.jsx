import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Head } from "vite-react-ssg";

// ═══════════════════════════════════════════════
// CONFIG
// ═══════════════════════════════════════════════
const SITE = {
    name: "Veeresh Bashetti",
    email: "veeresh.b.bashetti@gmail.com",
    githubUrl: "https://github.com/Veeresh36", // GitHub profile (name kept so the rest of the file is unchanged)
    linkedinUrl: "https://www.linkedin.com/in/veeresh-bashetti",
    baseUrl: "https://www.veereshbashetti.com",
    location: "Hubballi, Karnataka, India",
};

const AUTHOR_PHOTO_URL = "https://www.veereshbashetti.com/images/veeresh-about.webp?v=3";

const TOPICS = [
    { emoji: "🐍", label: "Tech", desc: "Python, Django, React, SQL, APIs and the developer tools I actually use.", path: "/category/tech" },
    { emoji: "💼", label: "Career", desc: "First projects, interviews, AI and the job market for beginner developers.", path: "/category/career" },
];

const VALUES = [
    {
        icon: "M12 20h9M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z",
        label: "Write to understand",
        text: "I write to figure things out, not to show off. If a post helped me understand something, I share it.",
    },
    {
        icon: "M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z",
        label: "Honest over impressive",
        text: "Code is tested before I publish it and sources are linked. If a tool or approach is bad, I say so. I'd rather be useful than popular.",
    },
    {
        icon: "M13 10V3L4 14h7v7l9-11h-7z",
        label: "Small things compound",
        text: "Most of what I write about is small. Small habits, small changes, small tools. They add up.",
    },
];

const TIMELINE = [
    {
        year: "2026",
        event: "Building websites, learning every day, and documenting my experiences through this blog."
    },
    {
        year: "2025",
        event: "Joined a web development course and started taking software development seriously."
    },
    {
        year: "2024",
        event: "Graduated from college and spent a year working in sales, where I learned how people think, communicate, and make decisions."
    },
    {
        year: "2023",
        event: "Still figuring out what I wanted to do and exploring different possibilities."
    },
    {
        year: "Earlier",
        event: "Always curious about how things work, even when I didn't know where that curiosity would lead."
    }
];

const RIGHT_NOW = [
    {
        icon: "M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253",
        label: "Learning",
        value: "Advanced Django, REST APIs and React state management",
    },
    {
        icon: "M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 1 1 3.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z",
        label: "Writing",
        value: "Beginner guides on Python, Django, React and SQL",
    },
    {
        icon: "M17.657 16.657L13.414 20.9a1.998 1.998 0 0 1-2.827 0l-4.244-4.243a8 8 0 1 1 11.314 0zM15 11a3 3 0 1 1-6 0 3 3 0 0 1 6 0z",
        label: "Based in",
        value: "Hubballi, Karnataka",
    },
];

// ═══════════════════════════════════════════════
// SEO SCHEMA (rendered inside <Head> so it is in the prerendered HTML)
// ═══════════════════════════════════════════════
const PAGE_TITLE = "About Veeresh Bashetti | Python Full Stack Developer";
const PAGE_DESC = "Veeresh Bashetti is a 22-year-old Python full-stack developer from Hubballi, India. Read his story, what he writes about, and how to get in touch.";

const profileJsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "url": `${SITE.baseUrl}/about`,
    "name": "About Veeresh Bashetti",
    "mainEntity": {
        "@type": "Person",
        "@id": `${SITE.baseUrl}/#person`,
        "name": "Veeresh Bashetti",
        "alternateName": ["Veeresh B", "Veeresh36"],
        "jobTitle": "Python Full Stack Developer",
        "description": "Python full-stack developer from Hubballi, India who writes practical Python, Django, React and SQL guides for beginners.",
        "url": SITE.baseUrl,
        "image": AUTHOR_PHOTO_URL,
        "address": {
            "@type": "PostalAddress",
            "addressLocality": "Hubballi",
            "addressRegion": "Karnataka",
            "addressCountry": "IN",
        },
        "knowsAbout": ["Python", "Django", "React", "JavaScript", "SQL", "Web Development"],
        "sameAs": [SITE.githubUrl, SITE.linkedinUrl],
    },
};

// ═══════════════════════════════════════════════
// ICONS
// ═══════════════════════════════════════════════
const Icon = ({ d, size = 18, className = "" }) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}
        strokeLinecap="round" strokeLinejoin="round" width={size} height={size}
        className={className} aria-hidden="true">
        <path d={d} />
    </svg>
);

const SunIcon = () => <Icon d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10z" />;
const MoonIcon = () => <Icon d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />;

// ═══════════════════════════════════════════════
// HOOKS
// ═══════════════════════════════════════════════
function useDarkMode() {
    const [dark, setDark] = useState(() => {
        if (typeof window !== "undefined") {
            const stored = localStorage.getItem("blog-theme");
            if (stored) return stored === "dark";
            return window.matchMedia("(prefers-color-scheme: dark)").matches;
        }
        return false;
    });
    useEffect(() => {
        document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
        localStorage.setItem("blog-theme", dark ? "dark" : "light");
    }, [dark]);
    return [dark, () => setDark((d) => !d)];
}

function useFadeIn(delay = 0) {
    const ref = useRef(null);
    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        el.style.opacity = "0";
        el.style.transform = "translateY(16px)";
        el.style.transition = `opacity 0.55s ease ${delay}ms, transform 0.55s ease ${delay}ms`;
        const obs = new IntersectionObserver(
            ([e]) => {
                if (e.isIntersecting) {
                    el.style.opacity = "1";
                    el.style.transform = "none";
                    obs.unobserve(el);
                }
            },
            { threshold: 0.08 }
        );
        obs.observe(el);
        return () => obs.disconnect();
    }, [delay]);
    return ref;
}

// ═══════════════════════════════════════════════
// SUB-COMPONENTS
// ═══════════════════════════════════════════════

const Navbar = ({ dark, toggleDark }) => {
    const [scrolled, setScrolled] = useState(false);
    useEffect(() => {
        const fn = () => setScrolled(window.scrollY > 20);
        window.addEventListener("scroll", fn, { passive: true });
        return () => window.removeEventListener("scroll", fn);
    }, []);

    return (
        <nav
            className="fixed top-0 left-0 right-0 z-[100] transition-all duration-300"
            style={{
                background: dark ? "rgba(15,14,13,0.92)" : "rgba(250,248,244,0.92)",
                backdropFilter: "blur(20px)",
                borderBottom: scrolled
                    ? `1px solid ${dark ? "rgba(255,255,255,0.06)" : "rgba(26,22,18,0.08)"}`
                    : "1px solid transparent",
            }}
        >
            <div className="max-w-[1280px] mx-auto px-6 h-[68px] flex items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                    <Link to="/" className="font-['DM_Serif_Display',serif] text-[1.3rem] tracking-tight"
                        style={{ color: dark ? "#FAF8F4" : "#1A1612" }}>
                        Veeresh<span className="text-red-500">.</span>
                    </Link>
                    <Link to="/blog"
                        className="hidden md:inline-flex items-center gap-1.5 text-[0.75rem] font-semibold px-3 py-1.5 rounded-full border transition-all duration-200 hover:opacity-70"
                        style={{ borderColor: dark ? "rgba(255,255,255,0.1)" : "rgba(26,22,18,0.12)", color: dark ? "rgba(250,248,244,0.55)" : "#7A6E64" }}>
                        ← Blog
                    </Link>
                </div>
                <div className="flex items-center gap-2">
                    <button onClick={toggleDark}
                        className="w-9 h-9 flex items-center justify-center rounded-lg border transition-all duration-200 hover:opacity-70"
                        style={{ borderColor: dark ? "rgba(255,255,255,0.1)" : "rgba(26,22,18,0.12)", color: dark ? "#FAF8F4" : "#3D3530" }}
                        aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}>
                        {dark ? <SunIcon /> : <MoonIcon />}
                    </button>
                    <a href={SITE.githubUrl} target="_blank" rel="noopener noreferrer me"
                        className="hidden sm:inline-flex items-center gap-1.5 text-[0.78rem] font-bold px-4 py-2 rounded-full transition-all duration-300 hover:-translate-y-px hover:opacity-90"
                        style={{ background: "#E60023", color: "#fff" }}>
                        Follow
                    </a>
                </div>
            </div>
        </nav>
    );
};

// Large, animated author photo panel for the hero's right column.
const BigAuthorPhoto = ({ dark, border }) => {
    const [imgFailed, setImgFailed] = useState(false);
    const [tilt, setTilt] = useState({ x: 0, y: 0 });
    const cardRef = useRef(null);

    const handleMouseMove = (e) => {
        const el = cardRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        setTilt({ x: (py - 0.5) * -10, y: (px - 0.5) * 10 });
    };
    const resetTilt = () => setTilt({ x: 0, y: 0 });

    return (
        <div className="relative w-full max-w-[460px] mx-auto px-6 pt-10 pb-4" style={{ perspective: "1400px" }}>

            {/* Rotating conic-gradient halo */}
            <div
                className="absolute inset-6 rounded-[40%] blur-3xl pointer-events-none opacity-70"
                style={{
                    background: "conic-gradient(from 0deg, #E60023, #FF8A65, #E60023, #7A1F2B, #E60023)",
                    animation: "haloSpin 14s linear infinite",
                }}
            />

            {/* Secondary soft blob */}
            <div
                className="absolute rounded-full blur-3xl pointer-events-none"
                style={{
                    width: "55%", height: "55%", bottom: "0%", left: "-6%",
                    background: dark
                        ? "radial-gradient(circle, #FAF8F42A, transparent 70%)"
                        : "radial-gradient(circle, #1A16121A, transparent 70%)",
                    animation: "blobFloat2 11s ease-in-out infinite",
                }}
            />

            {/* Top floating badges */}
            <div className="absolute top-0 left-2 z-20 hidden sm:block" style={{ animation: "badgeFloat 4.5s ease-in-out infinite" }}>
                <span
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[0.7rem] font-bold whitespace-nowrap select-none"
                    style={{
                        background: dark ? "rgba(26,22,18,0.9)" : "#FFFFFF",
                        color: dark ? "#FAF8F4" : "#1A1612",
                        border: `1px solid ${border}`,
                        boxShadow: "0 10px 28px -10px rgba(0,0,0,0.4)",
                        backdropFilter: "blur(8px)",
                    }}
                >
                    💻 Full-Stack Developer
                </span>
            </div>
            <div className="absolute top-14 right-0 z-20 hidden sm:block" style={{ animation: "badgeFloat 4.5s ease-in-out infinite", animationDelay: "1.4s" }}>
                <span
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[0.7rem] font-bold whitespace-nowrap select-none"
                    style={{
                        background: "#E60023",
                        color: "#fff",
                        boxShadow: "0 10px 28px -10px rgba(230,0,35,0.55)",
                    }}
                >
                    ✍️ Writer
                </span>
            </div>

            {/* Tilting photo card */}
            <div
                ref={cardRef}
                onMouseMove={handleMouseMove}
                onMouseLeave={resetTilt}
                className="relative rounded-[32px] overflow-hidden w-full z-10 transition-transform duration-200 ease-out"
                style={{
                    aspectRatio: "4 / 5",
                    transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) scale(${tilt.x || tilt.y ? 1.015 : 1})`,
                    transformStyle: "preserve-3d",
                    border: "3px solid transparent",
                    backgroundImage: dark
                        ? "linear-gradient(160deg, rgba(255,255,255,0.04), rgba(255,255,255,0.01)), linear-gradient(120deg, #E60023, #FF6B6B, #E60023)"
                        : "linear-gradient(160deg, #F5F1EB, #EAE4DC), linear-gradient(120deg, #E60023, #FF6B6B, #E60023)",
                    backgroundOrigin: "border-box",
                    backgroundClip: "padding-box, border-box",
                    backgroundSize: "auto, 200% 200%",
                    animation: "borderFlow 6s ease infinite",
                    boxShadow: dark
                        ? "0 30px 70px -20px rgba(0,0,0,0.75)"
                        : "0 30px 70px -25px rgba(26,22,18,0.4)",
                }}
            >
                {AUTHOR_PHOTO_URL && !imgFailed ? (
                    <img
                        src={AUTHOR_PHOTO_URL}
                        alt="Veeresh Bashetti, web developer and writer"
                        loading="eager"
                        onError={() => setImgFailed(true)}
                        className="w-full h-full object-cover select-none"
                        style={{ transform: "translateZ(20px) scale(1.02)" }}
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center">
                        <span
                            className="font-['DM_Serif_Display',serif] select-none"
                            style={{ fontSize: "5rem", color: dark ? "#FAF8F4" : "#1A1612", opacity: 0.85 }}
                        >
                            VB
                        </span>
                    </div>
                )}

                {/* Corner frame brackets */}
                {[
                    { top: 14, left: 14, borderWidth: "3px 0 0 3px", radius: "10px 0 0 0" },
                    { top: 14, right: 14, borderWidth: "3px 3px 0 0", radius: "0 10px 0 0" },
                    { bottom: 14, left: 14, borderWidth: "0 0 3px 3px", radius: "0 0 0 10px" },
                    { bottom: 14, right: 14, borderWidth: "0 3px 3px 0", radius: "0 0 10px 0" },
                ].map((c, i) => (
                    <div key={i} className="absolute w-6 h-6 pointer-events-none"
                        style={{
                            top: c.top, left: c.left, right: c.right, bottom: c.bottom,
                            borderStyle: "solid",
                            borderWidth: c.borderWidth,
                            borderColor: "rgba(255,255,255,0.85)",
                            borderRadius: c.radius,
                        }}
                    />
                ))}

                {/* Shine sweep overlay */}
                <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                        background: "linear-gradient(115deg, transparent 20%, rgba(255,255,255,0.25) 35%, transparent 50%)",
                        backgroundSize: "250% 250%",
                        animation: "shineSweep 5s ease-in-out infinite",
                        mixBlendMode: "overlay",
                    }}
                />

                {/* bottom gradient + caption */}
                <div
                    className="absolute inset-x-0 bottom-0 px-5 py-4"
                    style={{ background: "linear-gradient(0deg, rgba(0,0,0,0.65), transparent)" }}
                >
                    <div className="text-[0.9rem] font-bold text-white">{SITE.name}</div>
                    <div className="text-[0.7rem] text-white/75 mt-0.5">📍 {SITE.location}</div>
                </div>
            </div>
        </div>
    );
};

// Reusable section heading
const SectionHeading = ({ eyebrow, title, dark }) => (
    <div className="mb-8">
        <p className="text-[0.7rem] font-bold tracking-[0.12em] uppercase mb-2" style={{ color: "#E60023" }}>
            {eyebrow}
        </p>
        <h2 className="font-['DM_Serif_Display',serif] text-[1.9rem] leading-tight"
            style={{ color: dark ? "#FAF8F4" : "#1A1612" }}>
            {title}
        </h2>
    </div>
);

// Topic card
const TopicCard = ({ topic, dark, border, delay }) => {
    const ref = useFadeIn(delay);
    return (
        <Link ref={ref} to={topic.path}
            className="flex flex-col gap-3 p-5 rounded-2xl border transition-all duration-300 hover:-translate-y-1 hover:shadow-sm"
            style={{
                background: dark ? "rgba(255,255,255,0.02)" : "#FFFFFF",
                borderColor: border,
                textDecoration: "none",
            }}>
            <div className="flex items-center gap-3">
                <span className="text-2xl">{topic.emoji}</span>
                <span className="font-semibold text-[0.92rem]"
                    style={{ color: dark ? "#FAF8F4" : "#1A1612" }}>
                    {topic.label}
                </span>
            </div>
            <p className="text-[0.82rem] leading-relaxed font-light"
                style={{ color: dark ? "rgba(250,248,244,0.5)" : "#7A6E64" }}>
                {topic.desc}
            </p>
            <span className="text-[0.72rem] font-semibold mt-auto" style={{ color: "#E60023" }}>
                Browse articles →
            </span>
        </Link>
    );
};

// Value card
const ValueCard = ({ item, dark, border, delay }) => {
    const ref = useFadeIn(delay);
    return (
        <div ref={ref} className="flex gap-4 p-5 rounded-2xl border"
            style={{ background: dark ? "rgba(255,255,255,0.02)" : "#FFFFFF", borderColor: border }}>
            <div className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"
                style={{ background: dark ? "rgba(230,0,35,0.12)" : "#FFF0F1" }}>
                <Icon d={item.icon} size={15} className="text-red-500" />
            </div>
            <div>
                <div className="font-semibold text-[0.9rem] mb-1.5"
                    style={{ color: dark ? "#FAF8F4" : "#1A1612" }}>
                    {item.label}
                </div>
                <p className="text-[0.84rem] leading-relaxed font-light"
                    style={{ color: dark ? "rgba(250,248,244,0.55)" : "#5A5046" }}>
                    {item.text}
                </p>
            </div>
        </div>
    );
};

// Recent posts fetched from manifest (supports array or { posts: [] })
const RecentPosts = ({ dark, border }) => {
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const load = async () => {
            try {
                const res = await fetch("/blogs/manifest.json");
                if (!res.ok) throw new Error();
                const manifest = await res.json();
                const list = Array.isArray(manifest) ? manifest : (manifest.posts || []);
                const sorted = list
                    .filter((p) => !p.noindex)
                    .sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0))
                    .slice(0, 4);
                setPosts(sorted);
            } catch { setPosts([]); }
            finally { setLoading(false); }
        };
        load();
    }, []);

    if (loading) {
        return (
            <div className="space-y-3">
                {[...Array(3)].map((_, i) => (
                    <div key={i} className="animate-pulse flex gap-3 items-center py-2">
                        <div className="w-10 h-10 rounded-xl flex-shrink-0"
                            style={{ background: dark ? "rgba(255,255,255,0.05)" : "#EAE4DC" }} />
                        <div className="flex-1 space-y-2">
                            <div className="h-3 rounded-full w-3/4"
                                style={{ background: dark ? "rgba(255,255,255,0.05)" : "#EAE4DC" }} />
                            <div className="h-2.5 rounded-full w-1/3"
                                style={{ background: dark ? "rgba(255,255,255,0.04)" : "#F0EBE3" }} />
                        </div>
                    </div>
                ))}
            </div>
        );
    }

    if (!posts.length) return (
        <p className="text-[0.84rem] font-light py-3" style={{ color: dark ? "rgba(250,248,244,0.65)" : "#9C8E84" }}>
            No posts yet.
        </p>
    );

    return (
        <div className="space-y-0">
            {posts.map((post, i) => (
                <Link key={post.slug || i} to={`/blog/${post.slug}`}
                    className="flex items-start gap-3 py-3.5 group transition-opacity hover:opacity-70"
                    style={{
                        borderBottom: i < posts.length - 1 ? `1px solid ${border}` : "none",
                        textDecoration: "none",
                    }}>
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg flex-shrink-0"
                        style={{ background: dark ? "rgba(255,255,255,0.05)" : "#F5F1EB", border: `1px solid ${border}` }}>
                        {post.emoji || "📝"}
                    </div>
                    <div className="flex-1 min-w-0">
                        <div className="text-[0.85rem] font-semibold leading-snug truncate group-hover:text-red-500 transition-colors"
                            style={{ color: dark ? "rgba(250,248,244,0.88)" : "#1A1612" }}>
                            {post.title}
                        </div>
                        <div className="text-[0.72rem] mt-0.5 font-light"
                            style={{ color: dark ? "rgba(250,248,244,0.6)" : "#9C8E84" }}>
                            {(post.category || post.tag) && <span className="font-semibold" style={{ color: "#E60023" }}>{post.category || post.tag} · </span>}
                            {post.date && new Date(post.date).toLocaleDateString("en-IN", { month: "short", year: "numeric" })}
                        </div>
                    </div>
                    <Icon d="M9 18l6-6-6-6" size={14}
                        className="flex-shrink-0 mt-1 opacity-0 group-hover:opacity-40 transition-opacity" />
                </Link>
            ))}
        </div>
    );
};

// ═══════════════════════════════════════════════
// MAIN EXPORT
// ═══════════════════════════════════════════════
export default function About() {
    const [dark, toggleDark] = useDarkMode();
    const heroRef = useFadeIn(0);

    const bg = dark ? "#0F0E0D" : "#FAF8F4";
    const border = dark ? "rgba(255,255,255,0.07)" : "#EAE4DC";

    const pillStyle = {
        borderColor: dark ? "rgba(255,255,255,0.12)" : "#DDD7CE",
        color: dark ? "rgba(250,248,244,0.75)" : "#3D3530",
        background: dark ? "rgba(255,255,255,0.04)" : "#F5F1EB",
    };

    const bodyText = {
        color: dark ? "rgba(250,248,244,0.7)" : "#3D3530",
    };

    return (
        <>
            <Head>
                <title>{PAGE_TITLE}</title>
                <meta name="description" content={PAGE_DESC} />
                <meta name="robots" content="index, follow" />
                <link rel="canonical" href={`${SITE.baseUrl}/about`} />

                <meta property="og:title" content={PAGE_TITLE} />
                <meta property="og:description" content="Python full-stack developer from Hubballi, India, writing practical Python, Django, React and SQL guides." />
                <meta property="og:type" content="profile" />
                <meta property="og:url" content={`${SITE.baseUrl}/about`} />
                <meta property="og:image" content={AUTHOR_PHOTO_URL} />
                <meta property="og:site_name" content="Veeresh Bashetti" />

                <meta name="twitter:card" content="summary_large_image" />
                <meta name="twitter:title" content={PAGE_TITLE} />
                <meta name="twitter:description" content={PAGE_DESC} />
                <meta name="twitter:image" content={AUTHOR_PHOTO_URL} />

                <script type="application/ld+json">
                    {JSON.stringify(profileJsonLd)}
                </script>
            </Head>

            <style>{`

        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(18px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        @keyframes haloSpin {
          from { transform: rotate(0deg); }
          to   { transform: rotate(360deg); }
        }

        @keyframes blobFloat2 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50%      { transform: translate(-6%, -8%) scale(1.1); }
        }

        @keyframes badgeFloat {
          0%, 100% { transform: translateY(0); }
          50%      { transform: translateY(-10px); }
        }

        @keyframes borderFlow {
          0%   { background-position: 0 0, 0% 50%; }
          50%  { background-position: 0 0, 100% 50%; }
          100% { background-position: 0 0, 0% 50%; }
        }

        @keyframes shineSweep {
          0%, 100% { background-position: 0% 0%; }
          50%      { background-position: 100% 100%; }
        }

        html { scroll-behavior: smooth; }
        body {
          font-family: 'Outfit', sans-serif;
          background: ${bg};
          color: ${dark ? "#FAF8F4" : "#1A1612"};
          overflow-x: hidden;
          transition: background 0.3s, color 0.3s;
        }
        ::selection { background: #E6002326; }
      `}</style>

            <Navbar dark={dark} toggleDark={toggleDark} />

            <div style={{ background: bg, minHeight: "100vh" }}>

                {/* ── Breadcrumb ── */}
                <nav className="max-w-[1280px] mx-auto px-6 pt-28 pb-0 flex items-center gap-2 text-xs font-medium"
                    style={{ color: dark ? "rgba(250,248,244,0.65)" : "#9C8E84" }} aria-label="Breadcrumb">
                    <Link to="/" className="hover:text-red-500 transition-colors">Home</Link>
                    <span>›</span>
                    <span style={{ color: dark ? "rgba(250,248,244,0.7)" : "#3D3530" }}>About</span>
                </nav>

                {/* ══════════ HERO ══════════ */}
                <section ref={heroRef} className="max-w-[1280px] mx-auto px-6 pt-10 pb-20">
                    <div className="flex flex-col lg:flex-row lg:items-center gap-12">

                        {/* Text */}
                        <div className="flex-1 lg:max-w-[600px]">
                            <div
                                className="inline-flex items-center gap-2 text-[0.7rem] font-bold tracking-[0.1em] uppercase px-3 py-1.5 rounded-full mb-5"
                                style={{ background: "#E600230F", color: "#E60023", border: "1px solid #E6002322" }}>
                                Developer • Builder • Curious Learner • Writer
                            </div>

                            <h1 className="font-['DM_Serif_Display',serif] leading-[1.06] tracking-[-0.02em] mb-5"
                                style={{ fontSize: "clamp(2.2rem, 4.5vw, 3rem)", color: dark ? "#FAF8F4" : "#1A1612" }}>
                                Hi, I'm Veeresh.
                            </h1>

                            <div className="space-y-4 max-w-[650px]">
                                <p className="text-[1rem] leading-[1.85] font-light" style={bodyText}>
                                    Hi, I'm Veeresh, a 22-year-old Python full-stack developer from Hubballi, India who loves building things, learning new skills, and exploring how technology works.
                                </p>
                                <p className="text-[1rem] leading-[1.85] font-light" style={bodyText}>
                                    I graduated from college in 2024.
                                </p>
                                <p className="text-[1rem] leading-[1.85] font-light" style={bodyText}>
                                    Like many people in their early twenties, I wasn't completely sure what path I wanted to follow. After graduation, I spent about a year working in sales. That experience taught me a lot about communication, people, confidence, and solving real-world problems.
                                </p>
                                <p className="text-[1rem] leading-[1.85] font-light" style={bodyText}>
                                    But deep down, I was always curious about technology, websites, software, and how digital products are built. That curiosity eventually led me to web development.
                                </p>
                                <p className="text-[1rem] leading-[1.85] font-light" style={bodyText}>
                                    I joined a web development course and started learning seriously. Since then, I've spent countless hours building projects, fixing bugs, experimenting with new technologies, and improving my skills one step at a time.
                                </p>
                                <p className="text-[1rem] leading-[1.85] font-light" style={bodyText}>
                                    This blog is where I document that journey. I share things I learn, projects I build, useful tools I discover, mistakes I make, and experiences that help me grow both professionally and personally.
                                </p>
                                <p className="text-[1rem] leading-[1.85] font-light" style={bodyText}>
                                    I'm still learning, still building, and still figuring things out. That's what makes the journey exciting.
                                </p>
                            </div>

                            {/* Location + links row */}
                            <div className="flex items-center flex-wrap gap-3 mt-8">
                                <div className="flex items-center gap-1.5 text-[0.78rem]"
                                    style={{ color: dark ? "rgba(250,248,244,0.65)" : "#9C8E84" }}>
                                    <Icon d="M17.657 16.657L13.414 20.9a1.998 1.998 0 0 1-2.827 0l-4.244-4.243a8 8 0 1 1 11.314 0z M15 11a3 3 0 1 1-6 0 3 3 0 0 1 6 0z" size={14} />
                                    {SITE.location}
                                </div>

                                <div className="w-px h-4" style={{ background: border }} />

                                <a href={SITE.githubUrl} target="_blank" rel="noopener noreferrer me"
                                    className="inline-flex items-center gap-1.5 text-[0.78rem] font-bold px-4 py-2 rounded-full transition-all duration-300 hover:-translate-y-px hover:opacity-90"
                                    style={{ background: "#E60023", color: "#fff" }}>
                                    GitHub
                                </a>

                                <a href={SITE.linkedinUrl} target="_blank" rel="noopener noreferrer me"
                                    className="inline-flex items-center gap-1.5 text-[0.78rem] font-semibold px-4 py-2 rounded-full border transition-all duration-200 hover:opacity-70"
                                    style={pillStyle}>
                                    LinkedIn
                                </a>

                                <a href={`mailto:${SITE.email}`}
                                    className="inline-flex items-center gap-1.5 text-[0.78rem] font-semibold px-4 py-2 rounded-full border transition-all duration-200 hover:opacity-70"
                                    style={pillStyle}>
                                    <Icon d="M3 8l7.89 5.26a2 2 0 0 0 2.22 0L21 8M5 19h14a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2z" size={13} />
                                    Email me
                                </a>

                                <Link to="/blog"
                                    className="inline-flex items-center gap-1.5 text-[0.78rem] font-semibold px-4 py-2 rounded-full border transition-all duration-200 hover:opacity-70"
                                    style={pillStyle}>
                                    Read the blog →
                                </Link>
                            </div>
                        </div>

                        {/* Large author photo — right side */}
                        <div className="w-full lg:flex-1 flex justify-center">
                            <BigAuthorPhoto dark={dark} border={border} />
                        </div>
                    </div>
                </section>

                {/* Divider */}
                <div className="max-w-[1280px] mx-auto px-6">
                    <div className="h-px w-full" style={{ background: border }} />
                </div>

                {/* ══════════ TWO-COLUMN ══════════ */}
                <div className="max-w-[1280px] mx-auto px-6 pt-20 pb-10 flex flex-col lg:flex-row gap-16 items-start">

                    {/* LEFT — main content */}
                    <div className="flex-1 min-w-0">

                        {/* Topics */}
                        <section className="mb-20">
                            <SectionHeading eyebrow="What I write about" title="The two things I keep coming back to." dark={dark} />
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {TOPICS.map((topic, i) => (
                                    <TopicCard key={topic.label} topic={topic} dark={dark} border={border} delay={i * 70} />
                                ))}
                            </div>
                        </section>

                        {/* What I believe */}
                        <section className="mb-20">
                            <SectionHeading eyebrow="How I think" title="What I believe about writing." dark={dark} />
                            <div className="flex flex-col gap-4">
                                {VALUES.map((item, i) => (
                                    <ValueCard key={item.label} item={item} dark={dark} border={border} delay={i * 80} />
                                ))}
                            </div>
                        </section>

                        {/* Editorial & Code Verification Standards (E-E-A-T) */}
                        <section id="editorial-standards" className="mb-20 scroll-mt-24">
                            <SectionHeading eyebrow="Editorial policy" title="How guides are written & verified." dark={dark} />
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                {[
                                    {
                                        badge: "01 · Tested Code",
                                        title: "Verified Against Official Docs",
                                        desc: "Every command, config, and code snippet is checked against current official documentation and real builds before publishing.",
                                    },
                                    {
                                        badge: "02 · Firsthand",
                                        title: "Written From Real Projects",
                                        desc: "Guides reflect practical full-stack, React/Next.js, Python/Django, and AI-tooling workflows — never paid placements.",
                                    },
                                    {
                                        badge: "03 · Maintained",
                                        title: "Updated & Open to Feedback",
                                        desc: "Articles display publish/update dates and are revised when APIs change. Spot an issue? Report it directly via Contact.",
                                    },
                                ].map((card) => (
                                    <div key={card.badge} className="p-5 rounded-2xl border flex flex-col gap-2"
                                        style={{ background: dark ? "rgba(255,255,255,0.02)" : "#FFFFFF", borderColor: border }}>
                                        <span className="text-[0.65rem] font-bold uppercase tracking-[0.14em]" style={{ color: "#E60023" }}>
                                            {card.badge}
                                        </span>
                                        <h3 className="font-['DM_Serif_Display',serif] text-[1.12rem]" style={{ color: dark ? "#FAF8F4" : "#1A1612" }}>
                                            {card.title}
                                        </h3>
                                        <p className="text-[0.83rem] leading-relaxed font-light" style={bodyText}>
                                            {card.desc}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </section>

                        {/* Timeline */}
                        <section className="mb-20">
                            <SectionHeading eyebrow="A short backstory" title="How I got here." dark={dark} />
                            <div className="relative">
                                <div className="absolute left-[19px] top-2 bottom-2 w-px"
                                    style={{ background: dark ? "rgba(255,255,255,0.07)" : "#EAE4DC" }} />
                                <div className="space-y-0">
                                    {TIMELINE.map((item, i) => (
                                        <div key={i} className="flex gap-6 pb-8 relative">
                                            <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 z-10"
                                                style={{
                                                    background: i === 0 ? "#E60023" : (dark ? "#1A1815" : "#F5F1EB"),
                                                    border: `2px solid ${i === 0 ? "#E60023" : border}`,
                                                }}>
                                                <span className="text-[0.65rem] font-bold"
                                                    style={{ color: i === 0 ? "#fff" : (dark ? "rgba(250,248,244,0.65)" : "#9C8E84") }}>
                                                    {item.year.slice(2)}
                                                </span>
                                            </div>
                                            <div className="flex-1 pt-2 pb-4">
                                                <div className="text-[0.7rem] font-bold uppercase tracking-widest mb-1"
                                                    style={{ color: i === 0 ? "#E60023" : (dark ? "rgba(250,248,244,0.3)" : "#AAA09A") }}>
                                                    {item.year}
                                                </div>
                                                <p className="text-[0.9rem] leading-relaxed font-light" style={bodyText}>
                                                    {item.event}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </section>

                        {/* Right now */}
                        <section className="mb-10">
                            <SectionHeading eyebrow="Right now" title="What I'm up to these days." dark={dark} />
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                {RIGHT_NOW.map((item) => (
                                    <div key={item.label} className="p-5 rounded-2xl border flex flex-col gap-2"
                                        style={{ background: dark ? "rgba(255,255,255,0.02)" : "#FFFFFF", borderColor: border }}>
                                        <div className="flex items-center gap-2">
                                            <div className="w-6 h-6 rounded-full flex items-center justify-center"
                                                style={{ background: dark ? "rgba(230,0,35,0.12)" : "#FFF0F1" }}>
                                                <Icon d={item.icon} size={12} className="text-red-500" />
                                            </div>
                                            <span className="text-[0.68rem] font-bold uppercase tracking-widest"
                                                style={{ color: dark ? "rgba(250,248,244,0.6)" : "#9C8E84" }}>
                                                {item.label}
                                            </span>
                                        </div>
                                        <p className="text-[0.85rem] leading-snug font-light"
                                            style={{ color: dark ? "rgba(250,248,244,0.72)" : "#3D3530" }}>
                                            {item.value}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </section>
                    </div>

                    {/* RIGHT — sticky sidebar */}
                    <aside className="w-full lg:w-[300px] lg:shrink-0 lg:sticky lg:top-[96px] self-start flex flex-col gap-5">

                        {/* Recent posts */}
                        <div className="rounded-2xl overflow-hidden"
                            style={{ background: dark ? "rgba(255,255,255,0.02)" : "#FFFFFF", border: `1px solid ${border}` }}>
                            <div className="px-5 py-3.5 text-[0.62rem] font-bold tracking-[0.14em] uppercase"
                                style={{ color: dark ? "rgba(250,248,244,0.6)" : "#9C8E84", borderBottom: `1px solid ${border}` }}>
                                Recent articles
                            </div>
                            <div className="px-5">
                                <RecentPosts dark={dark} border={border} />
                            </div>
                            <div className="px-5 py-3" style={{ borderTop: `1px solid ${border}` }}>
                                <Link to="/blog"
                                    className="text-[0.78rem] font-semibold hover:opacity-70 transition-opacity"
                                    style={{ color: "#E60023" }}>
                                    All articles →
                                </Link>
                            </div>
                        </div>

                        {/* GitHub CTA */}
                        <a href={SITE.githubUrl} target="_blank" rel="noopener noreferrer me"
                            className="flex items-center gap-4 p-5 rounded-2xl border transition-all duration-300 hover:-translate-y-0.5 hover:opacity-90"
                            style={{ background: "#E60023", borderColor: "#E60023", textDecoration: "none" }}>
                            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">
                                <span className="text-white text-lg" aria-hidden="true">{"</>"}</span>
                            </div>
                            <div>
                                <div className="text-[0.85rem] font-bold text-white mb-0.5">Follow on GitHub</div>
                                <div className="text-[0.73rem] text-white/70">Projects and code from my guides</div>
                            </div>
                        </a>

                        {/* Get in touch */}
                        <div className="rounded-2xl overflow-hidden"
                            style={{ background: dark ? "rgba(255,255,255,0.02)" : "#FFFFFF", border: `1px solid ${border}` }}>
                            <div className="px-5 py-3.5 text-[0.62rem] font-bold tracking-[0.14em] uppercase"
                                style={{ color: dark ? "rgba(250,248,244,0.6)" : "#9C8E84", borderBottom: `1px solid ${border}` }}>
                                Get in touch
                            </div>
                            <div className="p-5">
                                <p className="text-[0.82rem] leading-relaxed font-light mb-4"
                                    style={{ color: dark ? "rgba(250,248,244,0.5)" : "#7A6E64" }}>
                                    Questions, feedback, or just want to say hello? I read every email.
                                </p>
                                <a href={`mailto:${SITE.email}`}
                                    className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl text-[0.82rem] font-bold border transition-all duration-200 hover:opacity-75"
                                    style={{ borderColor: dark ? "rgba(255,255,255,0.12)" : "#DDD7CE", color: dark ? "#FAF8F4" : "#1A1612", background: dark ? "rgba(255,255,255,0.04)" : "#F5F1EB" }}>
                                    <Icon d="M3 8l7.89 5.26a2 2 0 0 0 2.22 0L21 8M5 19h14a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2z" size={14} />
                                    {SITE.email}
                                </a>
                            </div>
                        </div>

                        {/* Quick links */}
                        <div className="rounded-2xl overflow-hidden"
                            style={{ background: dark ? "rgba(255,255,255,0.02)" : "#FFFFFF", border: `1px solid ${border}` }}>
                            <div className="px-5 py-3.5 text-[0.62rem] font-bold tracking-[0.14em] uppercase"
                                style={{ color: dark ? "rgba(250,248,244,0.6)" : "#9C8E84", borderBottom: `1px solid ${border}` }}>
                                Pages
                            </div>
                            <nav className="p-2" aria-label="Site pages">
                                {[
                                    { label: "Blog", path: "/blog", icon: "M12 20h9M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" },
                                    { label: "Newsletter", path: "/newsletter", icon: "M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2zM22 6l-10 7L2 6" },
                                    { label: "Contact", path: "/contact", icon: "M3 8l7.89 5.26a2 2 0 0 0 2.22 0L21 8M5 19h14a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2z" },
                                    { label: "Privacy Policy", path: "/privacy-policy", icon: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" },
                                    { label: "Terms of Use", path: "/terms", icon: "M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 0 0 1.946-.806 3.42 3.42 0 0 1 4.438 0 3.42 3.42 0 0 0 1.946.806 3.42 3.42 0 0 1 3.138 3.138 3.42 3.42 0 0 0 .806 1.946 3.42 3.42 0 0 1 0 4.438 3.42 3.42 0 0 0-.806 1.946 3.42 3.42 0 0 1-3.138 3.138 3.42 3.42 0 0 0-1.946.806 3.42 3.42 0 0 1-4.438 0 3.42 3.42 0 0 0-1.946-.806 3.42 3.42 0 0 1-3.138-3.138 3.42 3.42 0 0 0-.806-1.946 3.42 3.42 0 0 1 0-4.438 3.42 3.42 0 0 0 .806-1.946 3.42 3.42 0 0 1 3.138-3.138z" },
                                    { label: "Sitemap", path: "/sitemap", icon: "M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" },
                                ].map((link) => (
                                    <Link key={link.path} to={link.path}
                                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-[0.8rem] transition-all hover:opacity-70 group"
                                        style={{ color: dark ? "rgba(250,248,244,0.6)" : "#5A5046", textDecoration: "none" }}>
                                        <Icon d={link.icon} size={13} className="flex-shrink-0 opacity-60" />
                                        {link.label}
                                    </Link>
                                ))}
                            </nav>
                        </div>
                    </aside>
                </div>

                {/* ══════════ CLOSING CTA ══════════ */}
                <section className="max-w-[1280px] mx-auto px-6 pb-24">
                    <div className="rounded-2xl p-8 md:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-8"
                        style={{ background: dark ? "rgba(255,255,255,0.03)" : "#FFFFFF", border: `1px solid ${border}` }}>
                        <div className="max-w-[480px]">
                            <h2 className="font-['DM_Serif_Display',serif] text-[1.7rem] leading-snug mb-3"
                                style={{ color: dark ? "#FAF8F4" : "#1A1612" }}>
                                Start with a good article.
                            </h2>
                            <p className="text-[0.9rem] leading-relaxed font-light"
                                style={{ color: dark ? "rgba(250,248,244,0.5)" : "#7A6E64" }}>
                                Browse everything I've written, or pick a topic that interests you and start there.
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-3">
                            <Link to="/blog"
                                className="inline-flex items-center gap-2 font-bold text-[0.85rem] px-6 py-3 rounded-full transition-all duration-300 hover:-translate-y-px hover:opacity-90"
                                style={{ background: "#1A1612", color: "#FAF8F4" }}>
                                Browse all posts
                            </Link>
                            <Link to="/newsletter"
                                className="inline-flex items-center gap-2 font-bold text-[0.85rem] px-6 py-3 rounded-full transition-all duration-300 hover:-translate-y-px hover:opacity-90"
                                style={{ background: "#E60023", color: "#fff" }}>
                                Join Newsletter
                            </Link>
                            <a href={SITE.githubUrl} target="_blank" rel="noopener noreferrer me"
                                className="inline-flex items-center gap-2 font-bold text-[0.85rem] px-6 py-3 rounded-full border transition-all duration-300 hover:-translate-y-px hover:opacity-90"
                                style={{ borderColor: border, color: dark ? "#FAF8F4" : "#1A1612" }}>
                                Follow on GitHub
                            </a>
                        </div>
                    </div>
                </section>

                {/* ── Footer ── */}
                <footer className="relative z-10 overflow-hidden" style={{ background: "#0F0E0D" }}>
                    <div className="h-px w-full"
                        style={{ background: "linear-gradient(90deg, transparent, #E60023, transparent)" }} />
                    <div className="max-w-[1280px] mx-auto px-6 py-10 flex flex-col md:flex-row items-center justify-between gap-6">
                        <div className="flex items-center gap-3">
                            <Link to="/" className="font-['DM_Serif_Display',serif] text-[1.2rem]"
                                style={{ color: "#FAF8F4" }}>
                                Veeresh<span style={{ color: "#E60023" }}>.</span>
                            </Link>
                            <span className="text-[0.72rem]" style={{ color: "rgba(250,248,244,0.5)" }}>
                                © {new Date().getFullYear()} All rights reserved.
                            </span>
                        </div>
                        <div className="flex items-center gap-4 text-[0.78rem]"
                            style={{ color: "rgba(250,248,244,0.65)" }}>
                            <Link to="/blog" className="hover:text-white transition-colors">Blog</Link>
                            <span style={{ color: "rgba(250,248,244,0.15)" }}>·</span>
                            <a href="https://www.scanyourtool.com/" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">ScanYourTool ↗</a>
                            <span style={{ color: "rgba(250,248,244,0.15)" }}>·</span>
                            <Link to="/newsletter" className="hover:text-white transition-colors">Newsletter</Link>
                            <span style={{ color: "rgba(250,248,244,0.15)" }}>·</span>
                            <Link to="/contact" className="hover:text-white transition-colors">Contact</Link>
                            <span style={{ color: "rgba(250,248,244,0.15)" }}>·</span>
                            <Link to="/privacy-policy" className="hover:text-white transition-colors">Privacy Policy</Link>
                            <span style={{ color: "rgba(250,248,244,0.15)" }}>·</span>
                            <Link to="/terms" className="hover:text-white transition-colors">Terms</Link>
                            <span style={{ color: "rgba(250,248,244,0.15)" }}>·</span>
                            <Link to="/sitemap" className="hover:text-white transition-colors">Sitemap</Link>
                        </div>
                    </div>
                </footer>
            </div>
        </>
    );
}