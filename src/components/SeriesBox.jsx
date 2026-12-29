import { Link } from "react-router-dom";

/**
 * Renders a series navigation box inside an article when the post
 * belongs to a multi-part series (via frontmatter `seriesSlug` / `seriesTitle`
 * or `manifest.json` `series` metadata).
 */
export default function SeriesBox({ fm, allPosts = [], currentSlug, dark = false }) {
  const seriesSlug = fm?.seriesSlug || fm?.series?.slug;
  if (!seriesSlug) return null;

  const seriesTitle = fm?.seriesTitle || fm?.series?.title || "Blog Series";
  const currentPartNum = Number(fm?.seriesPart || fm?.series?.part || 1);
  const totalParts = Number(fm?.seriesTotal || fm?.series?.total || 0);

  // Collect all published posts in this series from manifest
  const seriesPosts = allPosts
    .filter((p) => {
      const pSlug = p?.series?.slug || p?.seriesSlug;
      return pSlug === seriesSlug;
    })
    .map((p) => ({
      slug: p.slug,
      title: p.title,
      part: Number(p?.series?.part || p?.seriesPart || 0),
    }))
    .sort((a, b) => a.part - b.part);

  // Ensure current post is represented even if manifest hasn't been synced yet
  const hasCurrent = seriesPosts.some((p) => p.slug === currentSlug);
  const items = hasCurrent
    ? seriesPosts
    : [
        ...seriesPosts,
        { slug: currentSlug, title: fm.title, part: currentPartNum },
      ].sort((a, b) => a.part - b.part);

  const displayTotal = Math.max(totalParts, items.length);
  const pct = displayTotal > 0 ? Math.min(100, Math.round((items.length / displayTotal) * 100)) : 100;

  const cardBg = dark ? "#161412" : "#FFFFFF";
  const borderCol = dark ? "rgba(255,255,255,0.09)" : "#E8E0D5";
  const textMain = dark ? "#FAF8F4" : "#1A1612";
  const textMuted = dark ? "rgba(250,248,244,0.65)" : "#7A6E64";
  const itemHoverBg = dark ? "rgba(255,255,255,0.04)" : "#FAF8F4";
  const activeBg = dark ? "rgba(230, 0, 35, 0.12)" : "rgba(230, 0, 35, 0.06)";

  return (
    <section
      aria-label={`Series: ${seriesTitle}`}
      className="not-prose my-7 rounded-2xl border p-4 sm:p-6 transition-colors"
      style={{
        background: cardBg,
        borderColor: borderCol,
        boxShadow: dark
          ? "0 8px 30px -12px rgba(0,0,0,0.45)"
          : "0 10px 30px -16px rgba(26,22,18,0.12)",
      }}
    >
      {/* Header row */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <span
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[0.68rem] font-bold tracking-[0.1em] uppercase"
            style={{ background: "#E60023", color: "#FFFFFF" }}
          >
            <span>📚</span> Series
          </span>
          <span
            className="text-[0.75rem] font-semibold"
            style={{ color: textMuted }}
          >
            Part {currentPartNum} of {displayTotal}
          </span>
        </div>

        <span
          className="text-[0.72rem] font-medium"
          style={{ color: textMuted }}
        >
          {items.length} / {displayTotal} published
        </span>
      </div>

      {/* Series Title */}
      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
        <h3
          className="font-['DM_Serif_Display',serif] text-[1.28rem] sm:text-[1.4rem] leading-snug"
          style={{ color: textMain, margin: 0 }}
        >
          {seriesTitle}
        </h3>
        <Link
          to={`/series/${seriesSlug}`}
          className="text-[0.74rem] font-bold hover:underline"
          style={{ color: "#E60023", textDecoration: "none" }}
        >
          Full playlist →
        </Link>
      </div>

      {/* Progress bar */}
      <div
        className="w-full h-1.5 rounded-full overflow-hidden mb-4"
        style={{ background: dark ? "rgba(255,255,255,0.08)" : "#F0EBE3" }}
      >
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${pct}%`, background: "#E60023" }}
        />
      </div>

      {/* Parts list */}
      <ol className="list-none m-0 p-0 space-y-1.5">
        {items.map((item) => {
          const isCurrent = item.slug === currentSlug;
          return (
            <li key={item.slug}>
              {isCurrent ? (
                <div
                  className="flex items-start sm:items-center gap-2.5 sm:gap-3 px-3 sm:px-3.5 py-2.5 rounded-xl border text-[0.84rem] sm:text-[0.86rem] font-semibold"
                  style={{
                    background: activeBg,
                    borderColor: "rgba(230, 0, 35, 0.35)",
                    color: textMain,
                  }}
                >
                  <span
                    className="w-6 h-6 mt-0.5 sm:mt-0 rounded-full flex items-center justify-center text-[0.72rem] font-bold shrink-0"
                    style={{ background: "#E60023", color: "#FFFFFF" }}
                  >
                    {item.part}
                  </span>
                  <span className="flex-1 min-w-0 leading-snug">{item.title}</span>
                  <span
                    className="mt-0.5 sm:mt-0 text-[0.66rem] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full shrink-0"
                    style={{ background: "#E60023", color: "#FFFFFF" }}
                  >
                    Reading
                  </span>
                </div>
              ) : (
                <Link
                  to={`/blog/${item.slug}`}
                  className="flex items-start sm:items-center gap-2.5 sm:gap-3 px-3 sm:px-3.5 py-2.5 rounded-xl text-[0.84rem] sm:text-[0.86rem] transition-colors"
                  style={{
                    color: textMuted,
                    textDecoration: "none",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = itemHoverBg;
                    e.currentTarget.style.color = textMain;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "transparent";
                    e.currentTarget.style.color = textMuted;
                  }}
                >
                  <span
                    className="w-6 h-6 mt-0.5 sm:mt-0 rounded-full flex items-center justify-center text-[0.72rem] font-bold shrink-0 border"
                    style={{
                      borderColor: borderCol,
                      color: textMuted,
                    }}
                  >
                    {item.part}
                  </span>
                  <span className="flex-1 min-w-0 leading-snug">{item.title}</span>
                  <span className="mt-0.5 sm:mt-0 text-[0.75rem] shrink-0 opacity-70 whitespace-nowrap">Read &rarr;</span>
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}

export function SeriesUpNextBanner({ fm, allPosts = [], currentSlug, dark = false }) {
  const seriesSlug = fm?.seriesSlug || fm?.series?.slug;
  if (!seriesSlug) return null;

  const seriesTitle = fm?.seriesTitle || fm?.series?.title || "Blog Series";
  const currentPartNum = Number(fm?.seriesPart || fm?.series?.part || 1);

  const seriesPosts = allPosts
    .filter((p) => (p?.series?.slug || p?.seriesSlug) === seriesSlug)
    .map((p) => ({
      slug: p.slug,
      title: p.title,
      part: Number(p?.series?.part || p?.seriesPart || 0),
    }))
    .sort((a, b) => a.part - b.part);

  const idx = seriesPosts.findIndex((p) => p.slug === currentSlug);
  const nextItem = idx >= 0 && idx < seriesPosts.length - 1 ? seriesPosts[idx + 1] : null;
  if (!nextItem) return null;

  const bg = dark ? "#161412" : "#FAF8F4";
  const borderCol = dark ? "rgba(255,255,255,0.09)" : "#E8E0D5";
  const textMain = dark ? "#FAF8F4" : "#1A1612";
  const textMuted = dark ? "rgba(250,248,244,0.65)" : "#7A6E64";

  return (
    <div
      className="not-prose my-8 rounded-2xl border p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      style={{ background: bg, borderColor: borderCol }}
    >
      <div className="space-y-1 min-w-0">
        <div className="flex items-center gap-2 text-[0.7rem] font-bold uppercase tracking-wider" style={{ color: "#E60023" }}>
          <span>▶ Up Next in {seriesTitle}</span>
          <span>·</span>
          <span>Part {nextItem.part}</span>
        </div>
        <h3 className="font-['DM_Serif_Display',serif] text-[1.15rem] sm:text-[1.25rem] leading-snug" style={{ color: textMain, margin: 0 }}>
          {nextItem.title}
        </h3>
        <p className="text-[0.78rem]" style={{ color: textMuted, margin: 0 }}>
          Finished Part {currentPartNum}? Continue to the next part or view the{" "}
          <Link to={`/series/${seriesSlug}`} style={{ color: "#E60023", fontWeight: 600 }}>
            full playlist
          </Link>
          .
        </p>
      </div>
      <Link
        to={`/blog/${nextItem.slug}`}
        className="flex-shrink-0 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold transition-opacity hover:opacity-90"
        style={{ background: "#E60023", color: "#FFFFFF", textDecoration: "none" }}
      >
        Read Part {nextItem.part} →
      </Link>
    </div>
  );
}
