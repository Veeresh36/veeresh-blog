import { useState, useEffect, useMemo } from "react";
import { Link, useParams, useLoaderData } from "react-router-dom";
import SEO from "../components/SEO.jsx";
import SeriesPlaylistCard from "../components/SeriesPlaylistCard.jsx";
import { groupSeriesFromPosts } from "../utils/seriesData.js";
import { getReadSlugs, getSeriesProgress } from "../utils/seriesProgress.js";
import { prefetchPost } from "../utils/blogData.js";

const ACCENT = "#E60023";

const PlayIcon = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <polygon points="6 4 20 12 6 20 6 4" />
    </svg>
);

const SortIcon = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 6h18" />
        <path d="M7 12h10" />
        <path d="M10 18h4" />
    </svg>
);

function formatDate(dateStr) {
    if (!dateStr) return "";
    return new Date(dateStr).toLocaleDateString("en-IN", {
        year: "numeric",
        month: "short",
        day: "numeric",
    });
}

export default function SeriesDetail() {
    const { seriesSlug } = useParams();
    const loaderData = useLoaderData();
    const [fetchedManifest, setFetchedManifest] = useState(null);
    const [loading, setLoading] = useState(() => !loaderData);
    const [order, setOrder] = useState("asc"); // "asc" = Part 1 -> N (playlist order)
    const [readSet, setReadSet] = useState(() => new Set());
    const manifest = loaderData || fetchedManifest;

    useEffect(() => {
        window.scrollTo({ top: 0, left: 0, behavior: "instant" });
        queueMicrotask(() => {
            setOrder("asc");
            setReadSet(getReadSlugs());
        });
    }, [seriesSlug]);

    useEffect(() => {
        if (loaderData) return;
        let active = true;
        fetch("/blogs/manifest.json")
            .then((r) => (r.ok ? r.json() : { posts: [] }))
            .then((data) => {
                if (active) {
                    setFetchedManifest(data);
                    setLoading(false);
                }
            })
            .catch(() => {
                if (active) setLoading(false);
            });
        return () => { active = false; };
    }, [loaderData]);

    const allSeries = useMemo(
        () => groupSeriesFromPosts(manifest?.posts || []),
        [manifest]
    );

    const series = useMemo(
        () => allSeries.find((s) => s.slug === seriesSlug) || null,
        [allSeries, seriesSlug]
    );

    const otherSeries = useMemo(
        () => allSeries.filter((s) => s.slug !== seriesSlug).slice(0, 3),
        [allSeries, seriesSlug]
    );

    const displayedParts = useMemo(() => {
        if (!series) return [];
        return order === "asc" ? series.parts : [...series.parts].reverse();
    }, [series, order]);

    if (loading) {
        return (
            <div className="min-h-screen font-body antialiased px-4 md:px-6 py-12" style={{ background: "#FAF9F5", color: "#1A1612" }}>
                <div className="max-w-[1180px] mx-auto grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-8">
                    <div className="h-[420px] rounded-3xl bg-white border animate-pulse" style={{ borderColor: "#EAE3D2" }} />
                    <div className="space-y-4">
                        {[1, 2, 3, 4].map((i) => (
                            <div key={i} className="h-28 rounded-2xl bg-white border animate-pulse" style={{ borderColor: "#EAE3D2" }} />
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    if (!series) {
        return (
            <div className="min-h-screen font-body antialiased flex items-center justify-center px-4" style={{ background: "#FAF9F5", color: "#1A1612" }}>
                <SEO
                    title="Series Not Found | Veeresh Bashetti"
                    description="The requested series playlist could not be found."
                    path={`/series/${seriesSlug}`}
                    noindex
                />
                <div className="max-w-md w-full text-center bg-white rounded-3xl border p-8 space-y-4" style={{ borderColor: "#EAE3D2" }}>
                    <p className="text-4xl">📚</p>
                    <h1 className="font-display text-2xl">Series Not Found</h1>
                    <p className="text-sm" style={{ color: "#7A6E65" }}>
                        This series playlist doesn&apos;t exist yet or may have moved.
                    </p>
                    <Link
                        to="/series"
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1A1612] text-[#FAF9F5] text-xs font-semibold"
                        style={{ textDecoration: "none" }}
                    >
                        ← View all series playlists
                    </Link>
                </div>
            </div>
        );
    }

    const isComplete = series.publishedCount >= series.total;

    return (
        <div className="min-h-screen font-body antialiased" style={{ background: "#FAF9F5", color: "#1A1612" }}>
            <SEO
                title={`${series.title} — Series Playlist (${series.publishedCount} Parts) | Veeresh Bashetti`}
                description={series.description}
                path={`/series/${series.slug}`}
            />
            <style>{`
                .font-display { font-family: 'DM Serif Display', serif; }
                .font-body { font-family: 'Outfit', sans-serif; }
            `}</style>

            {/* Top Breadcrumb */}
            <div className="max-w-[1180px] mx-auto px-4 md:px-6 pt-8 pb-6 flex flex-wrap items-center justify-between gap-4">
                <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[0.75rem] font-medium flex-wrap" style={{ color: "#8A7D73" }}>
                    <Link to="/" className="hover:text-[#1A1612] transition-colors" style={{ textDecoration: "none" }}>Home</Link>
                    <span aria-hidden="true">/</span>
                    <Link to="/series" className="hover:text-[#1A1612] transition-colors" style={{ textDecoration: "none" }}>Series</Link>
                    <span aria-hidden="true">/</span>
                    <span style={{ color: "#1A1612" }} aria-current="page" className="truncate max-w-[240px] sm:max-w-none">{series.title}</span>
                </nav>

                <Link
                    to="/series"
                    className="text-[0.78rem] font-semibold text-[#1A1612] hover:text-[#E60023] transition-colors"
                    style={{ textDecoration: "none" }}
                >
                    ← All series playlists
                </Link>
            </div>

            {/* YouTube-Style Split Playlist Layout */}
            <main className="max-w-[1180px] mx-auto px-4 md:px-6 pb-16">
                <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-8 items-start">

                    {/* LEFT / TOP: Sticky Playlist Overview Card */}
                    <aside className="lg:sticky lg:top-8 pt-3">
                        <div className="relative">
                            {/* Back stacked layers */}
                            <div
                                aria-hidden="true"
                                className="absolute -top-3 inset-x-5 h-5 rounded-t-xl border"
                                style={{ background: "#D8CFC0", borderColor: "#C9BEA9" }}
                            />
                            <div
                                aria-hidden="true"
                                className="absolute -top-1.5 inset-x-2.5 h-5 rounded-t-xl border"
                                style={{ background: "#EAE3D2", borderColor: "#D8CFC0" }}
                            />

                            <div className="relative z-10 bg-white rounded-3xl border overflow-hidden shadow-sm" style={{ borderColor: "#EAE3D2" }}>
                                {/* Cover Thumbnail */}
                                <div className="relative aspect-video w-full overflow-hidden bg-[#1A1612]">
                                    {series.coverImage ? (
                                        <img
                                            src={series.coverImage}
                                            alt={series.title}
                                            width={640}
                                            height={360}
                                            className="w-full h-full object-cover"
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-4xl">📚</div>
                                    )}
                                    <div className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#1A1612]/85 backdrop-blur-sm text-[#FAF8F4] text-[0.62rem] font-bold uppercase tracking-widest border border-white/10">
                                        <span className={`w-1.5 h-1.5 rounded-full ${isComplete ? "bg-emerald-400" : "bg-[#E60023]"}`} />
                                        <span>{isComplete ? "Complete Series" : "Ongoing Series"}</span>
                                    </div>
                                </div>

                                {/* Playlist Info */}
                                <div className="p-6 space-y-5">
                                    <div className="space-y-2.5">
                                        <div className="flex flex-wrap items-center gap-2 text-[0.72rem] font-semibold" style={{ color: "#8A7D73" }}>
                                            <span>{series.publishedCount} of {series.total} parts</span>
                                            <span aria-hidden="true">·</span>
                                            <span>~{series.totalReadingMinutes} min total</span>
                                        </div>

                                        <h1 className="font-display text-2xl sm:text-[1.7rem] leading-tight tracking-tight" style={{ color: "#1A1612" }}>
                                            {series.title}
                                        </h1>

                                        <p className="text-[0.88rem] leading-relaxed" style={{ color: "#7A6E65" }}>
                                            {series.description}
                                        </p>
                                    </div>

                                    {/* Progress Bar */}
                                    <div className="space-y-1.5">
                                        <div className="flex items-center justify-between text-[0.72rem] font-semibold">
                                            <span style={{ color: "#7A6E65" }}>Series progress</span>
                                            <span style={{ color: "#1A1612" }}>{series.progressPct}%</span>
                                        </div>
                                        <div className="w-full h-2 rounded-full overflow-hidden" style={{ background: "#F2EDE4" }}>
                                            <div
                                                className="h-full rounded-full transition-all duration-500"
                                                style={{
                                                    width: `${series.progressPct}%`,
                                                    background: isComplete ? "#059669" : ACCENT,
                                                }}
                                            />
                                        </div>
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5 pt-1">
                                        {(() => {
                                            const { readCount, nextPart } = getSeriesProgress(series, readSet);
                                            const targetPart = readCount > 0 && nextPart ? nextPart : series.firstPart;
                                            if (!targetPart) return null;
                                            return (
                                                <Link
                                                    to={`/blog/${targetPart.slug}`}
                                                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#1A1612] hover:bg-[#E60023] text-[#FAF9F5] text-[0.84rem] font-semibold transition-colors duration-200"
                                                    style={{ textDecoration: "none" }}
                                                >
                                                    <PlayIcon />
                                                    <span>
                                                        {readCount > 0
                                                            ? `Continue with Part ${targetPart.series?.part || 1}`
                                                            : `Start with Part ${targetPart.series?.part || 1}`}
                                                    </span>
                                                </Link>
                                            );
                                        })()}

                                        {series.latestPart && series.latestPart.slug !== series.firstPart?.slug && (
                                            <Link
                                                to={`/blog/${series.latestPart.slug}`}
                                                className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#FAF9F5] hover:bg-[#F2EDE4] text-[#1A1612] border text-[0.82rem] font-semibold transition-colors duration-200"
                                                style={{ borderColor: "#EAE3D2", textDecoration: "none" }}
                                            >
                                                <span>Jump to Latest (Part {series.latestPart.series?.part || series.publishedCount})</span>
                                            </Link>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </aside>

                    {/* RIGHT / MAIN: Ordered Playlist Episodes */}
                    <section aria-label="Series episodes" className="space-y-4 min-w-0">
                        <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b" style={{ borderColor: "#EAE3D2" }}>
                            <h2 className="font-display text-xl sm:text-2xl" style={{ color: "#1A1612" }}>
                                All Parts ({series.publishedCount})
                            </h2>

                            <button
                                type="button"
                                onClick={() => setOrder((o) => (o === "asc" ? "desc" : "asc"))}
                                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border text-[0.76rem] font-semibold text-[#1A1612] hover:border-[#1A1612] transition-colors cursor-pointer"
                                style={{ borderColor: "#EAE3D2" }}
                            >
                                <SortIcon />
                                <span>{order === "asc" ? "Part 1 → Latest" : "Latest → Part 1"}</span>
                            </button>
                        </div>

                        <ol className="space-y-3.5 list-none m-0 p-0">
                            {displayedParts.map((part, idx) => {
                                const partNum = part.series?.part || idx + 1;
                                const isLatest = part.slug === series.latestPart?.slug;

                                return (
                                    <li key={part.slug}>
                                        <Link
                                            to={`/blog/${part.slug}`}
                                            onMouseEnter={() => prefetchPost(part.slug)}
                                            onFocus={() => prefetchPost(part.slug)}
                                            onTouchStart={() => prefetchPost(part.slug)}
                                            className="group flex flex-col sm:flex-row items-stretch gap-4 p-3.5 sm:p-4 bg-white rounded-2xl border transition-all duration-200 hover:-translate-y-0.5 hover:border-[#1A1612] hover:shadow-[0_14px_30px_-18px_rgba(26,22,18,0.18)]"
                                            style={{ borderColor: "#EAE3D2", textDecoration: "none" }}
                                        >
                                            {/* Episode Index + Thumbnail */}
                                            <div className="flex items-center gap-3.5 w-full sm:w-auto flex-shrink-0">
                                                <span
                                                    className="hidden sm:flex w-8 h-8 rounded-full items-center justify-center font-display text-sm font-bold flex-shrink-0 transition-colors duration-200 group-hover:bg-[#E60023] group-hover:text-white"
                                                    style={{ background: "#F5F1E8", color: "#5C534A" }}
                                                >
                                                    {String(partNum).padStart(2, "0")}
                                                </span>

                                                <div className="relative w-full sm:w-48 aspect-video rounded-xl overflow-hidden border bg-[#1A1612] shadow-xs" style={{ borderColor: "#EAE3D2" }}>
                                                    {part.image ? (
                                                        <img
                                                            src={part.image}
                                                            alt={part.title}
                                                            width={320}
                                                            height={180}
                                                            loading="lazy"
                                                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                                                        />
                                                    ) : (
                                                        <div className="w-full h-full flex items-center justify-center text-2xl">
                                                            {part.emoji || "📝"}
                                                        </div>
                                                    )}
                                                    <span className="absolute top-2 left-2 sm:top-auto sm:left-auto sm:bottom-1.5 sm:right-1.5 px-2 py-0.5 rounded-md bg-[#1A1612]/88 backdrop-blur-xs text-[#FAF8F4] text-[0.62rem] font-bold tracking-wide border border-white/10">
                                                        Part {String(partNum).padStart(2, "0")}
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Episode Details */}
                                            <div className="flex-1 min-w-0 flex flex-col justify-between gap-2 py-0.5">
                                                <div className="space-y-1">
                                                    <div className="flex flex-wrap items-center gap-2 text-[0.7rem] font-semibold" style={{ color: "#8A7D73" }}>
                                                        <time dateTime={part.date}>{formatDate(part.date)}</time>
                                                        {part.readingTime && (
                                                            <>
                                                                <span aria-hidden="true">·</span>
                                                                <span>{part.readingTime}</span>
                                                            </>
                                                        )}
                                                        {isLatest && (
                                                            <span
                                                                className="px-2 py-0.5 rounded-full text-[0.6rem] font-bold uppercase tracking-wider"
                                                                style={{ background: "#E6002312", color: ACCENT }}
                                                            >
                                                                Latest
                                                            </span>
                                                        )}
                                                        {readSet.has(part.slug) && (
                                                            <span
                                                                className="px-2 py-0.5 rounded-full text-[0.6rem] font-bold uppercase tracking-wider"
                                                                style={{ background: "#ECFDF5", color: "#059669" }}
                                                            >
                                                                ✓ Read
                                                            </span>
                                                        )}
                                                    </div>

                                                    <h3
                                                        className="font-display text-[1.12rem] sm:text-[1.18rem] leading-snug font-bold line-clamp-2 transition-colors group-hover:text-[#E60023]"
                                                        style={{ color: "#1A1612" }}
                                                    >
                                                        {part.title}
                                                    </h3>

                                                    {(part.excerpt || part.description) && (
                                                        <p className="text-[0.82rem] leading-relaxed line-clamp-2" style={{ color: "#7A6E65" }}>
                                                            {part.excerpt || part.description}
                                                        </p>
                                                    )}
                                                </div>

                                                <div className="flex items-center justify-end pt-1">
                                                    <span className="text-[0.76rem] font-bold inline-flex items-center gap-1" style={{ color: ACCENT }}>
                                                        Read Part {partNum}
                                                        <span className="transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true">→</span>
                                                    </span>
                                                </div>
                                            </div>
                                        </Link>
                                    </li>
                                );
                            })}
                        </ol>
                    </section>
                </div>

                {/* More Series (when multiple series exist) */}
                {otherSeries.length > 0 && (
                    <section className="mt-16 pt-12 border-t" style={{ borderColor: "#EAE3D2" }}>
                        <div className="flex items-center justify-between gap-4 mb-8">
                            <h2 className="font-display text-2xl sm:text-3xl" style={{ color: "#1A1612" }}>
                                More Series Playlists
                            </h2>
                            <Link
                                to="/series"
                                className="text-xs font-semibold text-[#1A1612] hover:text-[#E60023]"
                                style={{ textDecoration: "none" }}
                            >
                                View all series →
                            </Link>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {otherSeries.map((s) => (
                                <SeriesPlaylistCard key={s.slug} series={s} />
                            ))}
                        </div>
                    </section>
                )}
            </main>
        </div>
    );
}
