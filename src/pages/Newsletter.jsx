import { Link, useSearchParams } from "react-router-dom";
import { Head } from "vite-react-ssg";
import NewsletterSubscribe from "../components/NewsletterSubscribe.jsx";
import { BUTTONDOWN_ARCHIVE_URL } from "../utils/newsletterConfig.js";

const SITE_URL = "https://www.veereshbashetti.com";

const TOPICS = [
    {
        title: "Python & Django",
        text: "Backend patterns, debugging walkthroughs, ORM tips, and production lessons.",
    },
    {
        title: "React & Modern Web",
        text: "Practical frontend tutorials, routing, performance, and clean UI architecture.",
    },
    {
        title: "SQL, Git, Linux & Docker",
        text: "Everyday developer tooling, commands, and workflows tested on real projects.",
    },
    {
        title: "AI Tools for Developers",
        text: "Honest breakdowns of AI coding workflows, prompts, and free tools worth using.",
    },
];

export default function Newsletter() {
    const [searchParams] = useSearchParams();
    const status = searchParams.get("status");

    const isCheckEmail = status === "check-email";
    const isConfirmed = status === "confirmed";

    const graph = {
        "@context": "https://schema.org",
        "@type": "WebPage",
        name: "Newsletter | Veeresh Bashetti",
        url: `${SITE_URL}/newsletter`,
        description:
            "Subscribe to Veeresh Bashetti's developer newsletter for practical Python, Django, React, SQL, Git, Linux, Docker, and AI guides.",
        publisher: {
            "@type": "Person",
            name: "Veeresh Bashetti",
            url: SITE_URL,
        },
    };

    return (
        <div
            className="min-h-screen"
            style={{
                background: "#FAF8F4",
                color: "#1A1612",
                fontFamily: "'Outfit', system-ui, sans-serif",
            }}
        >
            <Head>
                <title>Newsletter | Veeresh Bashetti</title>
                <meta
                    name="description"
                    content="Subscribe to Veeresh Bashetti's newsletter for practical tutorials on Python, Django, React, SQL, Git, Linux, Docker, and AI tools."
                />
                <meta name="robots" content="index, follow" />
                <link rel="canonical" href={`${SITE_URL}/newsletter`} />
                <meta property="og:type" content="website" />
                <meta property="og:site_name" content="Veeresh Bashetti" />
                <meta property="og:title" content="Newsletter | Veeresh Bashetti" />
                <meta
                    property="og:description"
                    content="Subscribe to Veeresh Bashetti's newsletter for practical tutorials on Python, Django, React, SQL, Git, Linux, Docker, and AI tools."
                />
                <meta property="og:url" content={`${SITE_URL}/newsletter`} />
                <meta property="og:image" content={`${SITE_URL}/images/veeresh-about.webp`} />
                <meta name="twitter:card" content="summary_large_image" />
                <meta name="twitter:title" content="Newsletter | Veeresh Bashetti" />
                <meta
                    name="twitter:description"
                    content="Subscribe to Veeresh Bashetti's newsletter for practical tutorials on Python, Django, React, SQL, Git, Linux, Docker, and AI tools."
                />
                <meta name="twitter:image" content={`${SITE_URL}/images/veeresh-about.webp`} />
                <script type="application/ld+json">{JSON.stringify(graph)}</script>
            </Head>

            <header style={{ borderBottom: "1px solid #E8E0D5" }}>
                <div
                    style={{
                        maxWidth: 960,
                        margin: "0 auto",
                        padding: "20px 24px",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: 16,
                    }}
                >
                    <Link
                        to="/"
                        style={{
                            fontFamily: "'DM Serif Display', serif",
                            fontSize: 24,
                            color: "#1A1612",
                            textDecoration: "none",
                        }}
                    >
                        Veeresh<span style={{ color: "#E60023" }}>.</span>
                    </Link>
                    <nav aria-label="Primary" style={{ display: "flex", gap: 20, fontSize: 14, flexWrap: "wrap" }}>
                        <Link to="/blog" style={{ color: "#5D534E", textDecoration: "none" }}>
                            Blog
                        </Link>
                        <Link to="/categories" style={{ color: "#5D534E", textDecoration: "none" }}>
                            Topics
                        </Link>
                        <Link to="/about" style={{ color: "#5D534E", textDecoration: "none" }}>
                            About
                        </Link>
                        <Link to="/newsletter" style={{ color: "#1A1612", textDecoration: "none", fontWeight: 600 }}>
                            Newsletter
                        </Link>
                    </nav>
                </div>
            </header>

            <main style={{ maxWidth: 880, margin: "0 auto", padding: "56px 24px 96px" }}>
                {isCheckEmail && (
                    <div
                        role="status"
                        className="mb-8 rounded-2xl p-5 sm:p-6"
                        style={{
                            background: "#FFF5F6",
                            border: "1.5px solid #F7C2CA",
                            color: "#1A1612",
                        }}
                    >
                        <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#E60023] mb-1">
                            Almost there
                        </p>
                        <h2 className="font-['DM_Serif_Display',serif] text-2xl m-0 mb-1.5">
                            Check your inbox to confirm your subscription
                        </h2>
                        <p className="text-[0.95rem] text-[#5D534E] m-0 leading-relaxed">
                            Buttondown just sent you a confirmation email. Click the confirmation link inside so you can start receiving guides (check your spam or promotions tab if you don&apos;t see it within a minute).
                        </p>
                    </div>
                )}

                {isConfirmed && (
                    <div
                        role="status"
                        className="mb-8 rounded-2xl p-5 sm:p-6"
                        style={{
                            background: "#EEF9F1",
                            border: "1.5px solid #B7E4C7",
                            color: "#1A1612",
                        }}
                    >
                        <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#1B7A3D] mb-1">
                            Subscription confirmed
                        </p>
                        <h2 className="font-['DM_Serif_Display',serif] text-2xl m-0 mb-1.5">
                            You&apos;re in! Welcome to the newsletter
                        </h2>
                        <p className="text-[0.95rem] text-[#3D4F44] m-0 leading-relaxed">
                            Your email is confirmed. Meanwhile, you can explore{" "}
                            <Link to="/blog" className="font-semibold underline text-[#1A1612]">
                                all developer guides
                            </Link>{" "}
                            or browse the{" "}
                            <a
                                href={BUTTONDOWN_ARCHIVE_URL}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="font-semibold underline text-[#1A1612]"
                            >
                                Buttondown archive
                            </a>
                            .
                        </p>
                    </div>
                )}

                <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#E60023] mb-3">
                    Veeresh Bashetti Newsletter
                </p>
                <h1
                    style={{
                        fontFamily: "'DM Serif Display', serif",
                        fontSize: "clamp(2.1rem, 5vw, 3.2rem)",
                        lineHeight: 1.1,
                        margin: "0 0 18px",
                    }}
                >
                    Practical developer guides, straight to your inbox
                </h1>
                <p
                    style={{
                        fontSize: 17,
                        lineHeight: 1.8,
                        color: "#5D534E",
                        marginBottom: 36,
                        maxWidth: 680,
                    }}
                >
                    Join readers getting hands-on tutorials on React, Python, Django, SQL, Git, Linux, Docker, and AI tools—with tested code and real examples. Powered by Buttondown. No spam, unsubscribe in one click anytime.
                </p>

                <NewsletterSubscribe
                    variant="section"
                    eyebrow="Free Newsletter"
                    title="Subscribe via email"
                    description="Enter your email below and confirm via the double opt-in link sent by Buttondown."
                />

                <section className="mt-14">
                    <h2
                        style={{
                            fontFamily: "'DM Serif Display', serif",
                            fontSize: 26,
                            margin: "0 0 16px",
                        }}
                    >
                        What you&apos;ll get
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {TOPICS.map((topic) => (
                            <div
                                key={topic.title}
                                className="rounded-2xl p-5"
                                style={{ background: "#FFFFFF", border: "1px solid #E8E0D5" }}
                            >
                                <h3 className="text-[1.02rem] font-semibold m-0 mb-1.5 text-[#1A1612]">
                                    {topic.title}
                                </h3>
                                <p className="text-[0.9rem] leading-relaxed text-[#5D534E] m-0">
                                    {topic.text}
                                </p>
                            </div>
                        ))}
                    </div>
                </section>

                <section
                    className="mt-10 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    style={{ background: "#FFFFFF", border: "1px solid #E8E0D5" }}
                >
                    <div>
                        <h2 className="font-['DM_Serif_Display',serif] text-xl m-0 mb-1 text-[#1A1612]">
                            Prefer reading via RSS or web archive?
                        </h2>
                        <p className="text-[0.88rem] text-[#5D534E] m-0">
                            Follow updates in your RSS reader or browse past issues on Buttondown.
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-2.5 flex-shrink-0">
                        <a
                            href="/rss.xml"
                            className="inline-flex items-center px-4 py-2 rounded-full text-xs font-semibold border border-[#E8E0D5] bg-[#FAF8F4] text-[#1A1612] hover:border-[#1A1612] transition-colors"
                            style={{ textDecoration: "none" }}
                        >
                            RSS Feed
                        </a>
                        <a
                            href={BUTTONDOWN_ARCHIVE_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center px-4 py-2 rounded-full text-xs font-semibold bg-[#1A1612] text-[#FAF8F4] hover:bg-[#E60023] transition-colors"
                            style={{ textDecoration: "none" }}
                        >
                            View Archive ↗
                        </a>
                    </div>
                </section>
            </main>

            <footer
                style={{
                    borderTop: "1px solid #E8E0D5",
                    padding: "24px",
                    textAlign: "center",
                    fontSize: 13,
                    color: "#8C7E74",
                }}
            >
                © {new Date().getFullYear()} Veeresh Bashetti ·{" "}
                <Link to="/blog" style={{ color: "#8C7E74" }}>
                    Blog
                </Link>{" "}
                ·{" "}
                <Link to="/privacy-policy" style={{ color: "#8C7E74" }}>
                    Privacy
                </Link>{" "}
                ·{" "}
                <Link to="/terms" style={{ color: "#8C7E74" }}>
                    Terms
                </Link>{" "}
                ·{" "}
                <Link to="/sitemap" style={{ color: "#8C7E74" }}>
                    Sitemap
                </Link>
            </footer>
        </div>
    );
}
