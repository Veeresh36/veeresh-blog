/* eslint-disable react-refresh/only-export-components */
import { useState, useEffect, useRef } from "react";

// ─────────────────────────────────────────────────────────────
// Shared consent helpers — import these anywhere you gate ads / tracking
// ─────────────────────────────────────────────────────────────
export const CONSENT_KEY = "cookie_consent";

export const hasConsent = () => {
    if (typeof window === "undefined") return false;
    try {
        return localStorage.getItem(CONSENT_KEY) !== null;
    } catch {
        return false;
    }
};

/** Returns "accepted" | "declined" | "custom" | null */
export const getConsentStatus = () => {
    if (typeof window === "undefined") return null;
    try {
        const raw = localStorage.getItem(CONSENT_KEY);
        if (!raw) return null;
        try {
            const parsed = JSON.parse(raw);
            return parsed.status ?? raw;
        } catch {
            return raw; // legacy plain-string format
        }
    } catch {
        return null;
    }
};

/** Returns the granular preferences object or null */
export const getConsentPrefs = () => {
    if (typeof window === "undefined") return null;
    try {
        const raw = localStorage.getItem(CONSENT_KEY);
        if (!raw) return null;
        try {
            return JSON.parse(raw)?.prefs ?? null;
        } catch {
            return null;
        }
    } catch {
        return null;
    }
};

/** Re-open the banner from anywhere (e.g. a "Cookie settings" footer link) */
export const resetCookieConsent = () => {
    if (typeof window === "undefined") return;
    try {
        localStorage.removeItem(CONSENT_KEY);
    } catch { /* noop */ }
    window.dispatchEvent(new CustomEvent("cookieConsentReset"));
};

const syncGtagConsent = (prefs) => {
    if (typeof window === "undefined" || typeof window.gtag !== "function" || !prefs) return;
    window.gtag("consent", "update", {
        analytics_storage: prefs.analytics ? "granted" : "denied",
        ad_storage: prefs.marketing ? "granted" : "denied",
        ad_user_data: prefs.marketing ? "granted" : "denied",
        ad_personalization: prefs.marketing ? "granted" : "denied",
    });
};

const fireConsentEvent = (status, prefs) => {
    if (typeof window === "undefined") return;
    syncGtagConsent(prefs);
    window.dispatchEvent(
        new CustomEvent("cookieConsentChanged", { detail: { status, prefs } })
    );
};

// ─────────────────────────────────────────────────────────────
// Cookie categories (GDPR-style granular controls)
// ─────────────────────────────────────────────────────────────
const CATEGORIES = [
    {
        id: "necessary",
        title: "Strictly Necessary",
        description: "Essential for the site to function. These cannot be disabled.",
        locked: true,
    },
    {
        id: "analytics",
        title: "Analytics",
        description: "Help us understand how visitors interact with the site so we can improve it.",
        locked: false,
    },
    {
        id: "marketing",
        title: "Marketing",
        description: "Used to deliver personalized content and measure advertising campaigns.",
        locked: false,
    },
];

// ─────────────────────────────────────────────────────────────
// Cookie SVG icon (brand-coloured)
// ─────────────────────────────────────────────────────────────
const CookieIcon = ({ size = 22 }) => (
    <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
    >
        <path
            d="M21.5 11.5a3 3 0 0 1-3-3 3 3 0 0 1-3-3 3 3 0 0 1-3-3A9.5 9.5 0 1 0 21.5 11.5z"
            fill="url(#ck-grad)"
        />
        <circle cx="9" cy="10" r="1.1" fill="#1A1612" />
        <circle cx="13.5" cy="13.5" r="1.1" fill="#1A1612" />
        <circle cx="15.5" cy="9" r="0.85" fill="#1A1612" />
        <circle cx="10" cy="15.5" r="0.85" fill="#1A1612" />
        <defs>
            <linearGradient id="ck-grad" x1="2" y1="2" x2="22" y2="22">
                <stop offset="0%" stopColor="#FF5571" />
                <stop offset="100%" stopColor="#E60023" />
            </linearGradient>
        </defs>
    </svg>
);

// ─────────────────────────────────────────────────────────────
// iOS-style toggle switch
// ─────────────────────────────────────────────────────────────
const Toggle = ({ checked, locked, onChange, id }) => (
    <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={`${id}-label`}
        disabled={locked}
        onClick={() => !locked && onChange(!checked)}
        className={[
            "relative inline-flex h-[26px] w-[46px] shrink-0 items-center rounded-full",
            "transition-colors duration-200 ease-out",
            "focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40 focus-visible:ring-offset-2 focus-visible:ring-offset-[#1A1612]",
            locked ? "cursor-not-allowed opacity-50" : "cursor-pointer",
            checked ? "bg-[#E60023]" : "bg-white/15",
        ].join(" ")}
    >
        <span
            className={[
                "inline-block h-[18px] w-[18px] transform rounded-full bg-white shadow-md",
                "transition-transform duration-200 ease-out",
                checked ? "translate-x-[23px]" : "translate-x-[3px]",
            ].join(" ")}
        />
    </button>
);

// ─────────────────────────────────────────────────────────────
// Main Banner
// ─────────────────────────────────────────────────────────────
const CookieBanner = () => {
    const [visible, setVisible] = useState(false);
    const [closing, setClosing] = useState(false);
    const [showSettings, setShowSettings] = useState(false);
    const [prefs, setPrefs] = useState({
        necessary: true,
        analytics: true,
        marketing: false,
    });
    const enterTimer = useRef(null);

    // ── sync existing saved consent and show banner if unset
    useEffect(() => {
        try {
            const existing = getConsentPrefs();
            if (existing) {
                syncGtagConsent(existing);
                return;
            }
            if (localStorage.getItem(CONSENT_KEY)) return;
        } catch { return; }
        enterTimer.current = setTimeout(() => setVisible(true), 500);
        return () => clearTimeout(enterTimer.current);
    }, []);

    // ── re-open if someone calls resetCookieConsent()
    useEffect(() => {
        const onReset = () => {
            setShowSettings(false);
            setClosing(false);
            setVisible(true);
        };
        window.addEventListener("cookieConsentReset", onReset);
        return () => window.removeEventListener("cookieConsentReset", onReset);
    }, []);

    const persist = (status, preferences) => {
        try {
            localStorage.setItem(
                CONSENT_KEY,
                JSON.stringify({ status, prefs: preferences, ts: Date.now() })
            );
        } catch { /* noop */ }
        fireConsentEvent(status, preferences);
    };

    const dismiss = (status, preferences) => {
        persist(status, preferences);
        setClosing(true);
        setTimeout(() => {
            setVisible(false);
            setClosing(false);
        }, 380);
    };

    const acceptAll = () => dismiss("accepted", { necessary: true, analytics: true, marketing: true });
    const declineAll = () => dismiss("declined", { necessary: true, analytics: false, marketing: false });
    const saveCustom = () => dismiss("custom", prefs);

    if (!visible) return null;

    return (
        <div
            role="dialog"
            aria-modal="false"
            aria-labelledby="cookie-banner-title"
            className={[
                "fixed inset-x-0 bottom-0 z-[9999]",
                "px-3 pb-3 sm:px-5 sm:pb-5 md:px-6 md:pb-6",
                "transition-all duration-[400ms] ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
                closing ? "translate-y-[120%] opacity-0" : "translate-y-0 opacity-100",
            ].join(" ")}
        >
            <div className="mx-auto w-full max-w-3xl">
                <div
                    className={[
                        "relative overflow-hidden rounded-2xl sm:rounded-3xl",
                        "border border-white/10",
                        "shadow-[0_-12px_60px_-12px_rgba(0,0,0,0.6)]",
                        "backdrop-blur-2xl",
                    ].join(" ")}
                    style={{
                        background:
                            "linear-gradient(180deg, rgba(34,28,22,0.94) 0%, rgba(20,16,12,0.94) 100%)",
                    }}
                >
                    {/* subtle top edge highlight */}
                    <div
                        aria-hidden
                        className="pointer-events-none absolute inset-x-0 top-0 h-px"
                        style={{
                            background:
                                "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.20) 50%, transparent 100%)",
                        }}
                    />

                    {!showSettings ? (
                        /* ─────────────────── COMPACT VIEW ─────────────────── */
                        <div className="p-4 sm:p-5 md:p-6">
                            <div className="flex flex-col gap-3.5 sm:flex-row sm:items-start sm:gap-4 md:gap-5">
                                {/* Icon */}
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/[0.06] ring-1 ring-white/10 sm:h-11 sm:w-11">
                                    <CookieIcon size={20} />
                                </div>

                                {/* Text */}
                                <div className="min-w-0 flex-1">
                                    <h2
                                        id="cookie-banner-title"
                                        className="text-[14.5px] font-semibold leading-tight tracking-[-0.01em] text-white sm:text-[15px]"
                                    >
                                        We value your privacy
                                    </h2>
                                    <p className="mt-1 text-[12.5px] leading-relaxed text-white/55 sm:text-[13px]">
                                        We use cookies to enhance browsing, serve personalized content, and analyze
                                        traffic.{" "}
                                        <a
                                            href="/privacy-policy"
                                            className="font-medium text-white/70 underline decoration-white/30 underline-offset-2 transition-colors hover:text-white hover:decoration-white/60"
                                        >
                                            Privacy Policy
                                        </a>
                                    </p>
                                </div>

                                {/* Desktop buttons */}
                                <div className="hidden shrink-0 flex-col items-end gap-1.5 sm:flex">
                                    <div className="flex gap-2">
                                        <button
                                            onClick={declineAll}
                                            className="h-10 rounded-full px-4 text-[13px] font-semibold transition-all duration-200 hover:bg-white/[0.08] md:px-5"
                                            style={{
                                                background: "rgba(255,255,255,0.05)",
                                                color: "rgba(255,255,255,0.78)",
                                                border: "1px solid rgba(255,255,255,0.10)",
                                            }}
                                        >
                                            Decline
                                        </button>
                                        <button
                                            onClick={acceptAll}
                                            className="h-10 rounded-full px-5 text-[13px] font-semibold text-white shadow-[0_6px_20px_-6px_rgba(230,0,35,0.5)] transition-all duration-200 hover:shadow-[0_8px_28px_-6px_rgba(230,0,35,0.65)] active:scale-[0.98] md:px-6"
                                            style={{ background: "#E60023" }}
                                            onMouseEnter={(e) => (e.currentTarget.style.background = "#FF1A3D")}
                                            onMouseLeave={(e) => (e.currentTarget.style.background = "#E60023")}
                                        >
                                            Accept All
                                        </button>
                                    </div>
                                    <button
                                        onClick={() => setShowSettings(true)}
                                        className="text-[11.5px] font-medium text-white/45 transition-colors hover:text-white/80"
                                    >
                                        Customize settings
                                    </button>
                                </div>
                            </div>

                            {/* Mobile buttons */}
                            <div className="mt-4 flex flex-col gap-2 sm:hidden">
                                <div className="flex gap-2">
                                    <button
                                        onClick={declineAll}
                                        className="h-10 flex-1 rounded-full text-[13px] font-semibold transition-all duration-200 active:scale-[0.98]"
                                        style={{
                                            background: "rgba(255,255,255,0.05)",
                                            color: "rgba(255,255,255,0.78)",
                                            border: "1px solid rgba(255,255,255,0.10)",
                                        }}
                                    >
                                        Decline
                                    </button>
                                    <button
                                        onClick={acceptAll}
                                        className="h-10 flex-1 rounded-full text-[13px] font-semibold text-white shadow-[0_6px_20px_-6px_rgba(230,0,35,0.5)] transition-all duration-200 active:scale-[0.98]"
                                        style={{ background: "#E60023" }}
                                    >
                                        Accept All
                                    </button>
                                </div>
                                <button
                                    onClick={() => setShowSettings(true)}
                                    className="h-8 w-full text-[12px] font-medium text-white/55 transition-colors hover:text-white/85"
                                >
                                    Customize settings →
                                </button>
                            </div>
                        </div>
                    ) : (
                        /* ─────────────────── SETTINGS VIEW ─────────────────── */
                        <div className="p-4 sm:p-6">
                            <div className="mb-4 flex items-start justify-between gap-3">
                                <div className="min-w-0 flex-1">
                                    <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-white sm:text-base">
                                        Cookie Preferences
                                    </h2>
                                    <p className="mt-0.5 text-[12.5px] text-white/50">
                                        Choose which cookies you want to allow.
                                    </p>
                                </div>
                                <button
                                    onClick={() => setShowSettings(false)}
                                    aria-label="Close settings"
                                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white/55 transition-all hover:bg-white/5 hover:text-white"
                                >
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                                        <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                                    </svg>
                                </button>
                            </div>

                            <div className="space-y-1">
                                {CATEGORIES.map((cat) => (
                                    <div
                                        key={cat.id}
                                        className="flex items-start justify-between gap-4 rounded-xl p-3 transition-colors hover:bg-white/[0.025]"
                                    >
                                        <div className="min-w-0 flex-1">
                                            <h3
                                                id={`${cat.id}-label`}
                                                className="flex flex-wrap items-center gap-2 text-[13.5px] font-semibold text-white"
                                            >
                                                {cat.title}
                                                {cat.locked && (
                                                    <span className="rounded-full bg-white/[0.06] px-1.5 py-0.5 text-[9.5px] font-medium uppercase tracking-wider text-white/55">
                                                        Always on
                                                    </span>
                                                )}
                                            </h3>
                                            <p className="mt-0.5 text-[12.5px] leading-relaxed text-white/50">
                                                {cat.description}
                                            </p>
                                        </div>
                                        <div className="pt-0.5">
                                            <Toggle
                                                id={cat.id}
                                                checked={prefs[cat.id]}
                                                locked={cat.locked}
                                                onChange={(v) => setPrefs((p) => ({ ...p, [cat.id]: v }))}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
                                <button
                                    onClick={declineAll}
                                    className="text-[12.5px] font-medium text-white/45 transition-colors hover:text-white/85"
                                >
                                    Reject all
                                </button>
                                <div className="flex gap-2">
                                    <button
                                        onClick={saveCustom}
                                        className="h-10 flex-1 rounded-full px-4 text-[13px] font-semibold text-white/85 transition-all duration-200 hover:bg-white/[0.08] sm:flex-none sm:px-5"
                                        style={{
                                            background: "rgba(255,255,255,0.05)",
                                            border: "1px solid rgba(255,255,255,0.10)",
                                        }}
                                    >
                                        Save preferences
                                    </button>
                                    <button
                                        onClick={acceptAll}
                                        className="h-10 flex-1 rounded-full px-4 text-[13px] font-semibold text-white shadow-[0_6px_20px_-6px_rgba(230,0,35,0.5)] transition-all duration-200 hover:shadow-[0_8px_28px_-6px_rgba(230,0,35,0.65)] active:scale-[0.98] sm:flex-none sm:px-6"
                                        style={{ background: "#E60023" }}
                                    >
                                        Accept all
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default CookieBanner;
