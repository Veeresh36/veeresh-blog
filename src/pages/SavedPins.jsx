import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import SEO from "../components/SEO.jsx";

const ArrowLeft = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
        <line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" />
    </svg>
);

const TrashIcon = () => (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    </svg>
);

const resolveInlineGradient = (idx) => {
    const presets = [
        "linear-gradient(135deg,#F5EFE6,#E8DDD0)",
        "linear-gradient(135deg,#E8F0E8,#D4E4D4)",
        "linear-gradient(135deg,#F0E8F0,#E0D4E4)"
    ];
    return { background: presets[idx % presets.length] };
};

export default function SavedPins() {
    const [savedPosts, setSavedPosts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function loadSavedArticles() {
            try {
                const rawBookmarks = JSON.parse(localStorage.getItem("bookmarks") || "[]");
                if (rawBookmarks.length === 0) {
                    setSavedPosts([]);
                    return;
                }

                const res = await fetch("/blogs/manifest.json");
                if (!res.ok) return;
                const data = await res.json();
                const allPosts = Array.isArray(data) ? data : data.posts || [];
                const resolvedMatches = allPosts.filter((p) => rawBookmarks.includes(p.slug));
                setSavedPosts(resolvedMatches);
            } catch (err) {
                console.error("Failed to load saved articles:", err);
            } finally {
                setLoading(false);
            }
        }
        loadSavedArticles();
    }, []);

    const removeBookmark = (slug, e) => {
        e.preventDefault();
        const currentIds = JSON.parse(localStorage.getItem("bookmarks") || "[]");
        const filteredIds = currentIds.filter((id) => id !== slug);
        localStorage.setItem("bookmarks", JSON.stringify(filteredIds));
        setSavedPosts((prev) => prev.filter((p) => p.slug !== slug));
    };

    return (
        <div className="bg-[#FAF9F5] text-[#1A1612] min-h-screen font-body antialiased selection:bg-[#1A1612] selection:text-white">
            <SEO
                title="Saved Articles | Veeresh Bashetti"
                description="Your locally bookmarked developer guides and tutorials on veereshbashetti.com."
                path="/saved"
                robots="noindex, nofollow"
            />
            <style>{`
                .font-display { font-family: 'DM Serif Display', serif; }
                .saved-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 1.5rem; }
            `}</style>

            <header className="bg-white border-b border-[#EAE3D2] pt-20 pb-8 px-6">
                <div className="max-w-[1280px] mx-auto flex items-end justify-between gap-6">
                    <div className="space-y-1.5">
                        <Link to="/blog" className="inline-flex items-center gap-1.5 text-[0.7rem] font-bold uppercase tracking-[0.14em] text-[#8A7D73] hover:text-[#E60023] transition-colors mb-2" style={{ textDecoration: "none" }}>
                            <ArrowLeft /> Back to All Guides
                        </Link>
                        <h1 className="font-display text-2xl md:text-3xl font-bold tracking-tight text-[#1A1612]">
                            Saved Articles
                        </h1>
                        <p className="text-xs md:text-sm text-[#7A6E65] font-light">
                            Developer guides and tutorials bookmarked in your browser for quick reference.
                        </p>
                    </div>
                    <span className="hidden sm:inline-block bg-[#FAF9F5] border border-[#EAE3D2] px-4 py-2 rounded-xl text-xs font-bold text-[#8A7D73] uppercase tracking-wider">
                        Saved: {savedPosts.length}
                    </span>
                </div>
            </header>

            <main className="max-w-[1280px] mx-auto px-4 md:px-6 py-10">
                {loading ? (
                    <div className="text-center py-20 text-xs tracking-widest text-[#8A7D73] uppercase">
                        Loading saved articles...
                    </div>
                ) : savedPosts.length === 0 ? (
                    <div className="text-center py-20 bg-white border border-[#EAE3D2] rounded-3xl p-10 max-w-md mx-auto shadow-sm">
                        <span className="text-4xl block mb-4">🔖</span>
                        <h2 className="font-display text-xl font-semibold text-[#1A1612] mb-2">
                            No saved articles yet
                        </h2>
                        <p className="text-sm text-[#7A6E65] leading-relaxed mb-6">
                            Click the bookmark icon on any guide to save it to your local reading list on this device.
                        </p>
                        <Link
                            to="/blog"
                            className="inline-block bg-[#1A1612] hover:bg-[#E60023] transition-colors text-white text-xs font-bold uppercase tracking-wider px-6 py-3 rounded-full"
                            style={{ textDecoration: "none" }}
                        >
                            Browse All Guides
                        </Link>
                    </div>
                ) : (
                    <div className="saved-grid">
                        {savedPosts.map((post, idx) => (
                            <article key={post.slug} className="bg-white rounded-2xl overflow-hidden border border-[#EAE3D2] shadow-sm hover:shadow-md transition-all duration-300 relative group flex flex-col">
                                <Link to={`/blog/${post.slug}`} className="flex-1 flex flex-col" style={{ textDecoration: "none" }}>
                                    <div className="relative aspect-video w-full overflow-hidden bg-[#1A1612]">
                                        {post.image ? (
                                            <img
                                                src={post.image}
                                                alt={post.title || "Saved article thumbnail"}
                                                width={480}
                                                height={270}
                                                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                                                loading="lazy"
                                            />
                                        ) : (
                                            <div style={resolveInlineGradient(idx)} className="w-full h-full flex items-center justify-center text-4xl">
                                                {post.emoji || "📝"}
                                            </div>
                                        )}
                                    </div>
                                    <div className="p-4 flex-1 flex flex-col justify-between gap-2">
                                        <h2 className="font-display text-lg font-bold text-[#1A1612] line-clamp-2 group-hover:text-[#E60023] transition-colors">
                                            {post.title}
                                        </h2>
                                        <p className="text-xs text-[#7A6E65] line-clamp-2">
                                            {post.excerpt || post.description}
                                        </p>
                                    </div>
                                </Link>
                                <button
                                    type="button"
                                    onClick={(e) => removeBookmark(post.slug, e)}
                                    aria-label={`Remove ${post.title} from saved`}
                                    className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/95 border border-[#EAE3D2] text-[#1A1612] hover:text-[#E60023] flex items-center justify-center shadow-sm cursor-pointer"
                                >
                                    <TrashIcon />
                                </button>
                            </article>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
}