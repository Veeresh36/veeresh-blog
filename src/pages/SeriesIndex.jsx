import { useState, useEffect, useMemo } from "react";
import { Link, useLoaderData } from "react-router-dom";
import SEO from "../components/SEO.jsx";
import SeriesPlaylistCard from "../components/SeriesPlaylistCard.jsx";
import { groupSeriesFromPosts } from "../utils/seriesData.js";

const ACCENT = "#E60023";

const SearchIcon = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
        <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
);

const CloseIcon = () => (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
        <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
    </svg>
);

export default function SeriesIndex() {
    const loaderData = useLoaderData();
    const [manifest, setManifest] = useState(() => loaderData || null);
    const [loading, setLoading] = useState(() => !loaderData);
    const [query, setQuery] = useState("");

    useEffect(() => {
        window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }, []);

    useEffect(() => {
        if (loaderData) {
            setManifest(loaderData);
            setLoading(false);
            return;
        }
        let active = true;
        fetch("/blogs/manifest.json")
            .then((r) => (r.ok ? r.json() : { posts: [] }))
            .then((data) => {
                if (active) {
                    setManifest(data);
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

    const totalEpisodes = useMemo(
        () => allSeries.reduce((sum, s) => sum + s.publishedCount, 0),
        [allSeries]
    );

    const filteredSeries = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q) return allSeries;
        return allSeries.filter(
            (s) =>
                s.title.toLowerCase().includes(q) ||
                s.description.toLowerCase().includes(q) ||
                s.parts.some((p) => (p.title || "").toLowerCase().includes(q))
        );
    }, [allSeries, query]);

    return (
        <div className="min-h-screen font-body antialiased" style={{ background: "#FAF9F5", color: "#1A1612" }}>
            <SEO
                title="Series Playlists — Multi-Part Learning Tracks | Veeresh Bashetti"
                description="Structured, step-by-step multi-part web development and AI series playlists. Follow each track in order from Part 1 to mastery."
                path="/series"
            />
            <style>{`
                .font-display { font-family: 'DM Serif Display', serif; }
                .font-body { font-family: 'Outfit', sans-serif; }
            `}</style>

            {/* Top Bar / Breadcrumb */}
            <div className="max-w-[1140px] mx-auto px-4 md:px-6 pt-8 flex flex-wrap items-center justify-between gap-4">
                <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[0.75rem] font-medium" style={{ color: "#8A7D73" }}>
                    <Link to="/" className="hover:text-[#1A1612] transition-colors" style={{ textDecoration: "none" }}>Home</Link>
                    <span aria-hidden="true">/</span>
                    <Link to="/blog" className="hover:text-[#1A1612] transition-colors" style={{ textDecoration: "none" }}>Blog</Link>
                    <span aria-hidden="true">/</span>
                    <span style={{ color: "#1A1612" }} aria-current="page">Series</span>
                </nav>

                <Link
                    to="/blog"
                    className="text-[0.78rem] font-semibold text-[#1A1612] hover:text-[#E60023] transition-colors"
                    style={{ textDecoration: "none" }}
                >
                    ← Back to all articles
                </Link>
            </div>

            {/* Header */}
            <header className="max-w-[1140px] mx-auto px-4 md:px-6 pt-8 pb-10 border-b" style={{ borderColor: "#EAE3D2" }}>
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <div className="max-w-2xl space-y-3">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[0.68rem] font-bold uppercase tracking-widest" style={{ background: "#E6002312", color: ACCENT }}>
                            <span>📚</span>
                            <span>Series Playlists</span>
                        </div>
                        <h1 className="font-display text-3xl sm:text-4xl md:text-[2.75rem] leading-[1.12] tracking-tight" style={{ color: "#1A1612" }}>
                            Step-by-Step Learning Series
                        </h1>
                        <p className="text-[0.98rem] leading-relaxed" style={{ color: "#7A6E65" }}>
                            Every multi-part track organized like a playlist. Pick a series below to view all parts in exact order from Part 1 onward.
                        </p>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                        <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border text-[0.78rem] font-semibold" style={{ borderColor: "#EAE3D2", color: "#1A1612" }}>
                            <span>{allSeries.length} {allSeries.length === 1 ? "Series" : "Series"}</span>
                            <span style={{ color: "#C9BEA9" }}>·</span>
                            <span style={{ color: "#7A6E65" }}>{totalEpisodes} {totalEpisodes === 1 ? "Part" : "Parts"}</span>
                        </div>

                        {allSeries.length > 1 && (
                            <div className="relative">
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: "#8A7D73" }}>
                                    <SearchIcon />
                                </span>
                                <input
                                    type="search"
                                    value={query}
                                    onChange={(e) => setQuery(e.target.value)}
                                    placeholder="Filter series..."
                                    aria-label="Filter series playlists"
                                    className="w-full sm:w-52 pl-9 pr-8 py-2 rounded-xl bg-white border text-[0.82rem] focus:outline-none focus:border-[#1A1612]"
                                    style={{ borderColor: "#EAE3D2", color: "#1A1612" }}
                                />
                                {query && (
                                    <button
                                        type="button"
                                        onClick={() => setQuery("")}
                                        aria-label="Clear search"
                                        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 text-[#8A7D73] hover:text-[#1A1612] bg-transparent border-none cursor-pointer"
                                    >
                                        <CloseIcon />
                                    </button>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </header>

            {/* Series Grid */}
            <main className="max-w-[1140px] mx-auto px-4 md:px-6 py-12">
                {loading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {[1, 2, 3].map((i) => (
                            <div key={i} className="h-[360px] rounded-2xl bg-white border animate-pulse" style={{ borderColor: "#EAE3D2" }} />
                        ))}
                    </div>
                ) : filteredSeries.length === 0 ? (
                    <div className="text-center py-20 px-6 bg-white rounded-3xl border" style={{ borderColor: "#EAE3D2" }}>
                        <p className="text-3xl mb-3">📚</p>
                        <h2 className="font-display text-2xl mb-2" style={{ color: "#1A1612" }}>
                            {query ? "No matching series found" : "No series published yet"}
                        </h2>
                        <p className="text-sm mb-6" style={{ color: "#7A6E65" }}>
                            {query ? "Try another keyword or clear your filter." : "New multi-part series are on the way."}
                        </p>
                        {query ? (
                            <button
                                type="button"
                                onClick={() => setQuery("")}
                                className="px-5 py-2.5 rounded-full bg-[#1A1612] text-[#FAF9F5] text-xs font-semibold cursor-pointer border-none"
                            >
                                Clear filter
                            </button>
                        ) : (
                            <Link
                                to="/blog"
                                className="inline-flex items-center px-5 py-2.5 rounded-full bg-[#1A1612] text-[#FAF9F5] text-xs font-semibold"
                                style={{ textDecoration: "none" }}
                            >
                                Browse all articles
                            </Link>
                        )}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {filteredSeries.map((series) => (
                            <SeriesPlaylistCard key={series.slug} series={series} />
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
}
