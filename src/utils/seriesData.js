/**
 * Groups manifest posts into ordered Series playlists.
 * Any post with `post.series = { slug, title, part, total }` is automatically
 * included—no manual registration needed when new parts or series are published.
 */
export function groupSeriesFromPosts(posts = []) {
    const map = new Map();

    (posts || [])
        .filter((p) => !p.noindex && p.series && p.series.slug)
        .forEach((post) => {
            const s = post.series;
            const slug = String(s.slug).trim();
            if (!slug) return;

            if (!map.has(slug)) {
                map.set(slug, {
                    slug,
                    title: s.title || slug,
                    total: Number(s.total) || 0,
                    parts: [],
                });
            }

            const group = map.get(slug);
            if (s.title) group.title = s.title;
            if (Number(s.total) > group.total) group.total = Number(s.total);
            group.parts.push(post);
        });

    const list = [];
    map.forEach((group) => {
        const sortedParts = [...group.parts].sort((a, b) => {
            const pa = Number(a.series?.part) || 0;
            const pb = Number(b.series?.part) || 0;
            if (pa !== pb) return pa - pb;
            return new Date(a.date || 0) - new Date(b.date || 0);
        });

        const publishedCount = sortedParts.length;
        const total = Math.max(group.total || 0, publishedCount);
        const firstPart = sortedParts[0];
        const latestPart = sortedParts[sortedParts.length - 1];

        const coverImage =
            latestPart?.image ||
            firstPart?.image ||
            sortedParts.find((p) => p.image)?.image ||
            null;

        const previewImages = sortedParts
            .map((p) => p.image)
            .filter(Boolean)
            .slice(-3)
            .reverse();

        const totalReadingMinutes = sortedParts.reduce((sum, p) => {
            const mins = parseInt(String(p.readingTime || ""), 10);
            return sum + (Number.isFinite(mins) && mins > 0 ? mins : 10);
        }, 0);

        const latestDate = sortedParts.reduce((max, p) => {
            if (!p.date) return max;
            return !max || p.date > max ? p.date : max;
        }, "");

        list.push({
            slug: group.slug,
            title: group.title,
            total,
            publishedCount,
            progressPct: total > 0 ? Math.min(100, Math.round((publishedCount / total) * 100)) : 100,
            coverImage,
            previewImages,
            description:
                firstPart?.excerpt ||
                firstPart?.description ||
                `Step-by-step ${publishedCount}-part series covering ${group.title}.`,
            category: firstPart?.category || "tech",
            firstPart,
            latestPart,
            latestDate,
            totalReadingMinutes,
            parts: sortedParts,
        });
    });

    return list.sort((a, b) => {
        if (b.latestDate && a.latestDate && b.latestDate !== a.latestDate) {
            return b.latestDate.localeCompare(a.latestDate);
        }
        return b.publishedCount - a.publishedCount;
    });
}
