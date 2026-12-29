import { useState } from "react";
import { Link } from "react-router-dom";
import { Head } from "vite-react-ssg";

const SITE_URL = "https://www.veereshbashetti.com";
const EMAIL = "veeresh.b.bashetti@gmail.com";
const GITHUB = "https://github.com/Veeresh36";
const LINKEDIN = "https://www.linkedin.com/in/veeresh-bashetti";

const REASONS = [
    {
        title: "Corrections",
        text: "Found a mistake in a tutorial, a broken code sample or an outdated fact? Tell me the post URL and what is wrong. I fix verified errors and note the update date on the post.",
    },
    {
        title: "Topic requests",
        text: "Stuck on a Python, Django, React or SQL concept and want a guide on it? Send the topic and what confused you. Reader questions decide what I write next.",
    },
    {
        title: "Collaboration",
        text: "For guest posts, freelance web development or tool partnerships, share a short summary of the project and your timeline.",
    },
];

export default function Contact() {
    const [form, setForm] = useState({ name: "", email: "", topic: "Correction", message: "" });
    const [status, setStatus] = useState({ type: "", text: "" });
    const [sending, setSending] = useState(false);

    const openMailtoFallback = () => {
        const subject = encodeURIComponent(`[veereshbashetti.com] ${form.topic} from ${form.name.trim()}`);
        const body = encodeURIComponent(`Name: ${form.name.trim()}\nEmail: ${form.email.trim()}\nTopic: ${form.topic}\n\n${form.message.trim()}`);
        window.location.href = `mailto:${EMAIL}?subject=${subject}&body=${body}`;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
            setStatus({ type: "error", text: "Please fill in your name, email address, and message." });
            return;
        }

        setSending(true);
        setStatus({ type: "", text: "" });

        try {
            const res = await fetch("/api/contact", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name: form.name.trim(),
                    email: form.email.trim(),
                    topic: form.topic,
                    message: form.message.trim(),
                }),
            });

            const data = await res.json().catch(() => ({}));

            if (res.ok && data.ok) {
                setForm({ name: "", email: "", topic: "Correction", message: "" });
                setStatus({
                    type: "success",
                    text: "Message sent! I've received your note and will reply within 2 to 3 working days.",
                });
                return;
            }

            if (data.fallback || res.status === 501) {
                openMailtoFallback();
                setStatus({
                    type: "success",
                    text: `Opening your email client to send this message to ${EMAIL}.`,
                });
                return;
            }

            setStatus({
                type: "error",
                text: data.error || `Could not send right now. Please email ${EMAIL} directly.`,
            });
        } catch {
            openMailtoFallback();
            setStatus({
                type: "success",
                text: `Opening your email client to send this message to ${EMAIL}.`,
            });
        } finally {
            setSending(false);
        }
    };

    const graph = {
        "@context": "https://schema.org",
        "@type": "ContactPage",
        name: "Contact Veeresh Bashetti",
        url: `${SITE_URL}/contact`,
        mainEntity: {
            "@type": "Person",
            name: "Veeresh Bashetti",
            email: EMAIL,
            url: SITE_URL,
            sameAs: [GITHUB, LINKEDIN],
        },
    };

    return (
        <div className="min-h-screen" style={{ background: "#FAF8F4", color: "#1A1612", fontFamily: "'Outfit', system-ui, sans-serif" }}>
            <Head>
                <title>Contact | Veeresh Bashetti</title>
                <meta name="description" content="Contact Veeresh Bashetti to report a correction, suggest a tutorial topic or discuss a web development project. Replies within 2 to 3 working days." />
                <meta name="robots" content="index, follow" />
                <link rel="canonical" href={`${SITE_URL}/contact`} />
                <meta property="og:type" content="website" />
                <meta property="og:site_name" content="Veeresh Bashetti" />
                <meta property="og:title" content="Contact | Veeresh Bashetti" />
                <meta property="og:description" content="Contact Veeresh Bashetti to report a correction, suggest a tutorial topic or discuss a web development project. Replies within 2 to 3 working days." />
                <meta property="og:url" content={`${SITE_URL}/contact`} />
                <meta property="og:image" content={`${SITE_URL}/images/veeresh-about.webp`} />
                <meta name="twitter:card" content="summary_large_image" />
                <meta name="twitter:title" content="Contact | Veeresh Bashetti" />
                <meta name="twitter:description" content="Contact Veeresh Bashetti to report a correction, suggest a tutorial topic or discuss a web development project. Replies within 2 to 3 working days." />
                <meta name="twitter:image" content={`${SITE_URL}/images/veeresh-about.webp`} />
                <script type="application/ld+json">{JSON.stringify(graph)}</script>
            </Head>

            <header style={{ borderBottom: "1px solid #E8E0D5" }}>
                <div style={{ maxWidth: 960, margin: "0 auto", padding: "20px 24px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <Link to="/" style={{ fontFamily: "'DM Serif Display', serif", fontSize: 24, color: "#1A1612", textDecoration: "none" }}>
                        Veeresh<span style={{ color: "#E60023" }}>.</span>
                    </Link>
                    <nav aria-label="Primary" style={{ display: "flex", gap: 20, fontSize: 14 }}>
                        <Link to="/blog" style={{ color: "#5D534E", textDecoration: "none" }}>Blog</Link>
                        <Link to="/series" style={{ color: "#5D534E", textDecoration: "none" }}>Series</Link>
                        <Link to="/about" style={{ color: "#5D534E", textDecoration: "none" }}>About</Link>
                        <Link to="/newsletter" style={{ color: "#5D534E", textDecoration: "none" }}>Newsletter</Link>
                        <Link to="/contact" style={{ color: "#1A1612", textDecoration: "none", fontWeight: 600 }}>Contact</Link>
                    </nav>
                </div>
            </header>

            <main style={{ maxWidth: 760, margin: "0 auto", padding: "64px 24px 96px" }}>
                <p style={{ fontSize: 12, letterSpacing: "0.14em", textTransform: "uppercase", color: "#A6791E", marginBottom: 12 }}>Contact</p>
                <h1 style={{ fontFamily: "'DM Serif Display', serif", fontSize: "clamp(2rem, 5vw, 3rem)", lineHeight: 1.1, margin: "0 0 20px" }}>
                    Get in touch
                </h1>
                <p style={{ fontSize: 17, lineHeight: 1.8, color: "#5D534E", marginBottom: 32 }}>
                    I&apos;m Veeresh Bashetti, a web developer from Hubballi, Karnataka, India, and I write every guide on this site myself.
                    Use the form below or email me directly — I read every message and usually reply within 2 to 3 working days.
                </p>

                {/* Direct Contact Form */}
                <form
                    onSubmit={handleSubmit}
                    style={{ background: "#fff", border: "1px solid #E8E0D5", borderRadius: 16, padding: 24, marginBottom: 32, display: "grid", gap: 16 }}
                >
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16 }}>
                        <div>
                            <label htmlFor="contact-name" style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 6 }}>Your Name</label>
                            <input
                                id="contact-name"
                                type="text"
                                required
                                value={form.name}
                                onChange={(e) => setForm({ ...form, name: e.target.value })}
                                placeholder="Veeresh"
                                style={{ width: "100%", padding: "10px 12px", borderRadius: 10, border: "1px solid #D8CFC0", fontSize: 15, background: "#FAF8F4" }}
                            />
                        </div>
                        <div>
                            <label htmlFor="contact-email" style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 6 }}>Your Email</label>
                            <input
                                id="contact-email"
                                type="email"
                                required
                                value={form.email}
                                onChange={(e) => setForm({ ...form, email: e.target.value })}
                                placeholder="you@example.com"
                                style={{ width: "100%", padding: "10px 12px", borderRadius: 10, border: "1px solid #D8CFC0", fontSize: 15, background: "#FAF8F4" }}
                            />
                        </div>
                    </div>

                    <div>
                        <label htmlFor="contact-topic" style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 6 }}>Reason</label>
                        <select
                            id="contact-topic"
                            value={form.topic}
                            onChange={(e) => setForm({ ...form, topic: e.target.value })}
                            style={{ width: "100%", padding: "10px 12px", borderRadius: 10, border: "1px solid #D8CFC0", fontSize: 15, background: "#FAF8F4" }}
                        >
                            <option value="Correction">Report a correction / bug</option>
                            <option value="Topic Request">Suggest a tutorial topic</option>
                            <option value="Collaboration">Collaboration / Freelance inquiry</option>
                            <option value="General">General question</option>
                        </select>
                    </div>

                    <div>
                        <label htmlFor="contact-message" style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 6 }}>Message</label>
                        <textarea
                            id="contact-message"
                            rows={4}
                            required
                            value={form.message}
                            onChange={(e) => setForm({ ...form, message: e.target.value })}
                            placeholder="Include the article URL if you are reporting a correction..."
                            style={{ width: "100%", padding: "10px 12px", borderRadius: 10, border: "1px solid #D8CFC0", fontSize: 15, background: "#FAF8F4", resize: "vertical" }}
                        />
                    </div>

                    {status.text && (
                        <p
                            role="status"
                            style={{
                                margin: 0,
                                fontSize: 14,
                                padding: "10px 14px",
                                borderRadius: 10,
                                background: status.type === "error" ? "#FEE2E2" : "#ECFDF5",
                                color: status.type === "error" ? "#991B1B" : "#065F46",
                            }}
                        >
                            {status.text}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={sending}
                        style={{
                            justifySelf: "start",
                            background: sending ? "#5D534E" : "#1A1612",
                            color: "#FAF8F4",
                            border: "none",
                            borderRadius: 999,
                            padding: "12px 24px",
                            fontSize: 14,
                            fontWeight: 600,
                            cursor: sending ? "not-allowed" : "pointer",
                            opacity: sending ? 0.75 : 1,
                        }}
                    >
                        {sending ? "Sending..." : "Send Message →"}
                    </button>
                </form>

                <div style={{ background: "#fff", border: "1px solid #E8E0D5", borderRadius: 16, padding: 24, marginBottom: 40 }}>
                    <p style={{ fontSize: 13, textTransform: "uppercase", letterSpacing: "0.08em", color: "#8C7E74", margin: "0 0 6px" }}>Direct Email</p>
                    <a href={`mailto:${EMAIL}`} style={{ fontSize: 20, fontWeight: 600, color: "#1A1612" }}>{EMAIL}</a>
                    <p style={{ fontSize: 14, color: "#8C7E74", margin: "16px 0 0" }}>
                        Also on <a href={GITHUB} target="_blank" rel="noopener noreferrer" style={{ color: "#1A1612" }}>GitHub</a> and{" "}
                        <a href={LINKEDIN} target="_blank" rel="noopener noreferrer" style={{ color: "#1A1612" }}>LinkedIn</a>.
                    </p>
                </div>

                <h2 style={{ fontFamily: "'DM Serif Display', serif", fontSize: 26, margin: "0 0 16px" }}>What to write to me about</h2>
                <div style={{ display: "grid", gap: 14 }}>
                    {REASONS.map((r) => (
                        <section key={r.title} style={{ background: "#fff", border: "1px solid #E8E0D5", borderRadius: 14, padding: "18px 20px" }}>
                            <h3 style={{ margin: "0 0 6px", fontSize: 17 }}>{r.title}</h3>
                            <p style={{ margin: 0, fontSize: 15, lineHeight: 1.75, color: "#5D534E" }}>{r.text}</p>
                        </section>
                    ))}
                </div>

                <p style={{ fontSize: 14, lineHeight: 1.8, color: "#8C7E74", marginTop: 40 }}>
                    Please include the post URL when you write about a specific guide. For how your data is handled, see the <Link to="/privacy-policy" style={{ color: "#1A1612" }}>Privacy Policy</Link>.
                </p>
            </main>

            <footer style={{ borderTop: "1px solid #E8E0D5", padding: "24px", textAlign: "center", fontSize: 13, color: "#8C7E74" }}>
                © 2026 Veeresh Bashetti ·{" "}
                <Link to="/newsletter" style={{ color: "#8C7E74" }}>Newsletter</Link> ·{" "}
                <Link to="/privacy-policy" style={{ color: "#8C7E74" }}>Privacy</Link> ·{" "}
                <Link to="/terms" style={{ color: "#8C7E74" }}>Terms</Link> ·{" "}
                <Link to="/sitemap" style={{ color: "#8C7E74" }}>Sitemap</Link>
            </footer>
        </div>
    );
}
