import { useId, useState } from "react";
import { Link } from "react-router-dom";
import {
    BUTTONDOWN_ARCHIVE_URL,
    BUTTONDOWN_SUBSCRIBE_ACTION,
} from "../utils/newsletterConfig.js";

/**
 * Reusable Buttondown newsletter subscription form styled to match veereshbashetti.com.
 * Variants:
 * - "section": full-width editorial card for homepage & landing sections
 * - "compact": concise card for inside/end of articles and directory pages
 */
export default function NewsletterSubscribe({
    variant = "section",
    dark = false,
    eyebrow = "Newsletter",
    title = "Get new developer guides in your inbox",
    description = "Practical tutorials on Python, Django, React, SQL, Git, Linux, Docker, and AI tools—with tested code and real examples. No spam, unsubscribe anytime.",
    buttonLabel = "Subscribe free",
    showArchiveLink = true,
    className = "",
}) {
    const inputId = useId();
    const [email, setEmail] = useState("");
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const isCompact = variant === "compact";

    const handleSubmit = (e) => {
        const trimmed = email.trim();
        if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
            e.preventDefault();
            setError("Please enter a valid email address.");
            return;
        }
        setError("");
        setSubmitting(true);
    };

    const cardStyle = isCompact
        ? {
            background: dark ? "rgba(255,255,255,0.03)" : "#FFFFFF",
            border: `1px solid ${dark ? "rgba(255,255,255,0.09)" : "#E8E0D5"}`,
            color: dark ? "#FAF8F4" : "#1A1612",
        }
        : {
            background: "#1A1612",
            border: "1px solid rgba(255,255,255,0.08)",
            color: "#FAF8F4",
            boxShadow: "0 24px 64px rgba(26,22,18,0.14)",
        };

    const mutedTextColor = isCompact
        ? (dark ? "rgba(250,248,244,0.68)" : "#5D534E")
        : "rgba(250,248,244,0.72)";

    const inputStyle = isCompact
        ? {
            background: dark ? "#141110" : "#FAF8F4",
            border: `1.5px solid ${dark ? "rgba(255,255,255,0.14)" : "#E2D8CB"}`,
            color: dark ? "#FAF8F4" : "#1A1612",
        }
        : {
            background: "rgba(255,255,255,0.08)",
            border: "1.5px solid rgba(255,255,255,0.16)",
            color: "#FAF8F4",
        };

    return (
        <div
            className={`rounded-[24px] ${isCompact ? "p-6 sm:p-7" : "p-7 sm:p-11"} ${className}`}
            style={cardStyle}
        >
            <div className={isCompact ? "space-y-4" : "grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-8 lg:gap-12 items-center"}>
                <div>
                    <p
                        className="text-[0.7rem] font-bold uppercase tracking-[0.14em] mb-2"
                        style={{ color: "#E60023" }}
                    >
                        {eyebrow}
                    </p>
                    <h2
                        className={`font-['DM_Serif_Display',serif] leading-[1.15] m-0 ${
                            isCompact ? "text-[1.45rem] sm:text-[1.65rem]" : "text-[clamp(1.75rem,3vw,2.4rem)]"
                        }`}
                        style={{ color: isCompact && !dark ? "#1A1612" : "#FAF8F4" }}
                    >
                        {title}
                    </h2>
                    <p
                        className={`mt-2.5 mb-0 leading-[1.7] ${isCompact ? "text-[0.88rem]" : "text-[0.95rem] max-w-[540px]"}`}
                        style={{ color: mutedTextColor }}
                    >
                        {description}
                    </p>
                </div>

                <div>
                    <form
                        action={BUTTONDOWN_SUBSCRIBE_ACTION}
                        method="post"
                        onSubmit={handleSubmit}
                        noValidate
                        className="space-y-3"
                    >
                        <label htmlFor={inputId} className="sr-only">
                            Email address
                        </label>
                        <div className="flex flex-col sm:flex-row gap-2.5">
                            <input
                                id={inputId}
                                type="email"
                                name="email"
                                required
                                autoComplete="email"
                                value={email}
                                onChange={(e) => {
                                    setEmail(e.target.value);
                                    if (error) setError("");
                                }}
                                placeholder="you@example.com"
                                className="flex-1 min-w-0 rounded-full px-5 py-3.5 text-[0.92rem] outline-none transition-colors focus:border-[#E60023]"
                                style={inputStyle}
                            />
                            <button
                                type="submit"
                                disabled={submitting}
                                className="flex-shrink-0 rounded-full px-6 py-3.5 text-[0.88rem] font-bold text-white transition-all duration-200 hover:-translate-y-0.5 hover:opacity-95 disabled:opacity-60 cursor-pointer border-0"
                                style={{ background: "#E60023" }}
                            >
                                {submitting ? "Subscribing..." : buttonLabel}
                            </button>
                        </div>

                        {error && (
                            <p role="alert" className="text-[0.8rem] font-medium m-0" style={{ color: "#FF6B81" }}>
                                {error}
                            </p>
                        )}

                        <div
                            className="flex flex-wrap items-center justify-between gap-2 text-[0.74rem] pt-0.5"
                            style={{ color: isCompact && !dark ? "#8C7E74" : "rgba(250,248,244,0.52)" }}
                        >
                            <span>
                                Double opt-in ·{" "}
                                <Link
                                    to="/privacy-policy"
                                    className="underline hover:opacity-80"
                                    style={{ color: "inherit" }}
                                >
                                    Privacy Policy
                                </Link>
                            </span>
                            {showArchiveLink && (
                                <a
                                    href={BUTTONDOWN_ARCHIVE_URL}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="font-semibold hover:underline"
                                    style={{ color: isCompact && !dark ? "#1A1612" : "#FAF8F4", textDecoration: "none" }}
                                >
                                    Browse archive ↗
                                </a>
                            )}
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
