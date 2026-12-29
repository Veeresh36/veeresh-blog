const STORAGE_KEY = "veeresh-read-posts";

/**
 * SSR-safe localStorage helper to track which blog post slugs a reader has visited.
 */
export function getReadSlugs() {
    if (typeof window === "undefined") return new Set();
    try {
        const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
        return new Set(Array.isArray(raw) ? raw : []);
    } catch {
        return new Set();
    }
}

export function markSlugRead(slug) {
    if (typeof window === "undefined" || !slug) return;
    try {
        const current = getReadSlugs();
        if (!current.has(slug)) {
            current.add(slug);
            localStorage.setItem(STORAGE_KEY, JSON.stringify([...current]));
        }
    } catch {
        /* ignore storage quota errors */
    }
}

export function getSeriesProgress(series, readSet) {
    if (!series || !Array.isArray(series.parts) || !readSet || readSet.size === 0) {
        return { readCount: 0, nextPart: series?.firstPart || null };
    }
    const readCount = series.parts.filter((p) => readSet.has(p.slug)).length;
    const firstUnread = series.parts.find((p) => !readSet.has(p.slug)) || series.latestPart || series.firstPart;
    return { readCount, nextPart: firstUnread };
}
