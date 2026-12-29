import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { groupSeriesFromPosts } from "../utils/seriesData.js";
import { getReadSlugs, getSeriesProgress } from "../utils/seriesProgress.js";
import { prefetchPost } from "../utils/blogData.js";

/**
 * Non-intrusive top-left toast shown ONLY to returning readers who have
 * already completed at least 1 part in a series (never shown to first-time
 * visitors or crawlers). Auto-dismisses and respects session dismissal.
 */
export default function SeriesContinueToast({ posts = [] }) {
    const [dismissed, setDismissed] = useState(false);
    const [visible, setVisible] = useState(false);
    const [resumeTarget, setResumeTarget] = useState(null);

    const seriesList = useMemo(() => groupSeriesFromPosts(posts), [posts]);

    useEffect(() => {
        if (typeof window === "undefined" || seriesList.length === 0) return;
        if (sessionStorage.getItem("series-toast-dismissed")) return;

        const readSet = getReadSlugs();
        if (readSet.size === 0) return;

        // Find the first series the user has started that still has an unread part
        for (const s of seriesList) {
            const { readCount, nextPart } = getSeriesProgress(s, readSet);
            if (readCount > 0 && readCount < s.publishedCount && nextPart) {
                prefetchPost(nextPart.slug);
                const target = {
                    seriesTitle: s.title,
                    seriesSlug: s.slug,
                    readCount,
                    total: s.total,
                    nextPart,
                };
                const showTimer = setTimeout(() => {
                    setResumeTarget(target);
                    setVisible(true);
                }, 250);
                const hideTimer = setTimeout(() => setVisible(false), 12000);
                return () => {
                    clearTimeout(showTimer);
                    clearTimeout(hideTimer);
                };
            }
        }
    }, [seriesList]);

    const handleDismiss = () => {
        setVisible(false);
        setDismissed(true);
        try {
            sessionStorage.setItem("series-toast-dismissed", "1");
        } catch {
            /* ignore */
        }
    };

    if (dismissed || !visible || !resumeTarget) return null;

    const partNum = resumeTarget.nextPart.series?.part || resumeTarget.readCount + 1;

    return (
        <aside
            aria-label="Continue reading series"
            className="fixed top-20 right-4 sm:right-6 z-40 max-w-[310px] w-[calc(100vw-2rem)] bg-white/95 backdrop-blur-md border border-[#EAE3D2] rounded-2xl shadow-[0_14px_34px_-12px_rgba(26,22,18,0.22)] p-3.5 transition-all duration-300"
        >
            <div className="flex items-start justify-between gap-2">
                <Link
                    to={`/blog/${resumeTarget.nextPart.slug}`}
                    onClick={() => setVisible(false)}
                    className="flex-1 min-w-0 group"
                    style={{ textDecoration: "none" }}
                >
                    <div className="flex items-center gap-1.5 text-[0.66rem] font-bold uppercase tracking-wider text-[#059669] mb-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#059669]" />
                        <span>Welcome back · {resumeTarget.readCount}/{resumeTarget.total} read</span>
                    </div>
                    <p className="font-['DM_Serif_Display',serif] text-[0.95rem] leading-snug text-[#1A1612] line-clamp-1 group-hover:text-[#E60023] transition-colors">
                        Continue Part {partNum}: {resumeTarget.nextPart.title}
                    </p>
                    <span className="mt-1 inline-flex items-center gap-1 text-[0.72rem] font-bold text-[#E60023]">
                        Resume reading →
                    </span>
                </Link>

                <button
                    type="button"
                    onClick={handleDismiss}
                    aria-label="Dismiss continue reading notification"
                    className="w-6 h-6 rounded-full flex items-center justify-center text-[#8A7D73] hover:text-[#1A1612] hover:bg-[#F2EDE4] transition-colors flex-shrink-0 border-none bg-transparent cursor-pointer text-xs"
                >
                    ✕
                </button>
            </div>
        </aside>
    );
}
