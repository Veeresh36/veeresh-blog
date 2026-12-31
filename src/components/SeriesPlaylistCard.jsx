import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getReadSlugs, getSeriesProgress } from "../utils/seriesProgress.js";

const PlaylistIcon = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M21 15V6" />
        <path d="M18.5 18a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z" />
        <path d="M12 12H3" />
        <path d="M16 6H3" />
        <path d="M12 18H3" />
    </svg>
);

export default function SeriesPlaylistCard({ series }) {
    const [imgErr, setImgErr] = useState(false);
    const [readSet, setReadSet] = useState(() => new Set());

    useEffect(() => {
        queueMicrotask(() => setReadSet(getReadSlugs()));
    }, []);

    if (!series) return null;

    const { readCount, nextPart } = getSeriesProgress(series, readSet);
    const isComplete = series.publishedCount >= series.total;
    const countLabel = isComplete
        ? `${series.publishedCount} ${series.publishedCount === 1 ? "part" : "parts"}`
        : `${series.publishedCount} / ${series.total} parts`;

    return (
        <Link
            to={`/series/${series.slug}`}
            aria-label={`Open ${series.title} series playlist (${countLabel})`}
            className="group relative flex flex-col pt-4 focus-visible:outline-2 focus-visible:outline-[#E60023] focus-visible:outline-offset-4 rounded-2xl transition-transform duration-300 ease-out hover:-translate-y-1"
            style={{ textDecoration: "none" }}
        >
            {/* YouTube-style stacked multi-cards behind the main thumbnail */}
            <div className="relative w-full">
                <div
                    aria-hidden="true"
                    className="absolute -top-3.5 inset-x-6 h-5 rounded-t-2xl border transition-all duration-300 ease-out group-hover:-translate-y-0.5"
                    style={{ background: "#E2DACB", borderColor: "#CFC4B0" }}
                />
                <div
                    aria-hidden="true"
                    className="absolute -top-1.5 inset-x-3 h-5 rounded-t-2xl border transition-all duration-300 ease-out"
                    style={{ background: "#EFE9DD", borderColor: "#DDD3C1" }}
                />

                {/* Main cover thumbnail */}
                <div
                    className="relative z-10 aspect-video w-full overflow-hidden rounded-t-2xl border border-b-0 bg-[#14110E]"
                    style={{ borderColor: "#E4DDD0" }}
                >
                    {series.coverImage && !imgErr ? (
                        <img
                            src={series.coverImage}
                            alt={series.title}
                            width={640}
                            height={360}
                            loading="lazy"
                            onError={() => setImgErr(true)}
                            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                        />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#1A1612] to-[#3B2E26] text-4xl">
                            <span>📚</span>
                        </div>
                    )}

                    {/* Subtle bottom vignette for crisp badge contrast */}
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 bottom-0 h-16"
                        style={{ background: "linear-gradient(to top, rgba(20,17,14,0.65), transparent)" }}
                    />

                    {/* YouTube-style dark playlist count badge */}
                    <div className="absolute bottom-2.5 right-2.5 z-20 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#14110E]/88 backdrop-blur-md text-[#FAF8F4] text-[0.72rem] font-semibold tracking-wide shadow-md border border-white/15">
                        <PlaylistIcon />
                        <span>{countLabel}</span>
                    </div>

                    {/* Top-left series status pill */}
                    <div className="absolute top-2.5 left-2.5 z-20 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#14110E]/82 backdrop-blur-md text-[#FAF8F4] text-[0.62rem] font-bold uppercase tracking-widest border border-white/15">
                        <span className={`w-1.5 h-1.5 rounded-full ${isComplete ? "bg-emerald-400" : "bg-[#E60023]"}`} />
                        <span>{isComplete ? "Complete Series" : "Ongoing Series"}</span>
                    </div>
                </div>
            </div>

            {/* Card body */}
            <div
                className="relative z-10 flex-1 flex flex-col justify-between gap-4 p-5 bg-white rounded-b-2xl border transition-all duration-300 group-hover:border-[#1A1612] group-hover:shadow-[0_20px_40px_-18px_rgba(26,22,18,0.2)]"
                style={{ borderColor: "#E4DDD0" }}
            >
                <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-[0.68rem] font-semibold uppercase tracking-wider" style={{ color: "#8A7D73" }}>
                        <span>Series Playlist</span>
                        <span>~{series.totalReadingMinutes} min total</span>
                    </div>

                    <h3
                        className="font-display text-[1.22rem] leading-snug font-bold tracking-tight line-clamp-2 transition-colors duration-200 group-hover:text-[#E60023]"
                        style={{ color: "#1A1612" }}
                    >
                        {series.title}
                    </h3>

                    <p className="text-[0.84rem] leading-relaxed line-clamp-2" style={{ color: "#7A6E65" }}>
                        {series.description}
                    </p>
                </div>

                {/* Progress + View Playlist CTA */}
                <div className="space-y-2.5 pt-3 border-t" style={{ borderColor: "#F4EFE6" }}>
                    <div className="flex items-center justify-between text-[0.7rem] font-medium" style={{ color: "#7A6E65" }}>
                        <span>
                            {isComplete
                                ? `All ${series.publishedCount} parts ready`
                                : `${series.publishedCount} of ${series.total} parts published`}
                        </span>
                        <span className="font-bold text-[#1A1612]">{series.progressPct}%</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full overflow-hidden" style={{ background: "#F2EDE4" }}>
                        <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{
                                width: `${series.progressPct}%`,
                                background: isComplete ? "#059669" : "#E60023",
                            }}
                        />
                    </div>
                    <div className="pt-1 flex items-center justify-between">
                        <span className="text-[0.72rem] font-medium truncate" style={{ color: readCount > 0 ? "#059669" : "#8A7D73" }}>
                            {readCount > 0
                                ? `${readCount}/${series.publishedCount} read · Next: Part ${nextPart?.series?.part || 1}`
                                : `Starts with Part ${series.firstPart?.series?.part || 1}`}
                        </span>
                        <span className="text-[0.78rem] font-bold inline-flex items-center gap-1" style={{ color: "#E60023" }}>
                            View playlist
                            <span className="transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true">→</span>
                        </span>
                    </div>
                </div>
            </div>
        </Link>
    );
}
