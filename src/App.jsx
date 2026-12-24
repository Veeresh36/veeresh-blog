/* eslint-disable react-refresh/only-export-components */
import {
    useCallback,
    useMemo,
    createContext,
    useContext,
    useEffect,
    useRef,
    useSyncExternalStore,
} from "react"
import { Outlet, useLocation, useNavigation } from "react-router-dom"
import { HelmetProvider } from "react-helmet-async"
import { Analytics } from "@vercel/analytics/react"
import CookieBanner from "./pages/CookieBanner"
import "./App.css"

// ─────────────────────────────────────────────
// Saved Context
// ─────────────────────────────────────────────

export const SavedContext = createContext({
    saved: [],
    toggleSave: () => {},
})


export const useSaved = () => useContext(SavedContext)

const EMPTY_SAVED = []
let cachedSavedRaw = null
let cachedSavedParsed = EMPTY_SAVED

function loadSavedFromStorage() {
    if (typeof window === "undefined") return EMPTY_SAVED

    try {
        const oldBookmarks = localStorage.getItem("saved_posts")
        const bookmarks = localStorage.getItem("bookmarks")

        if (oldBookmarks && (!bookmarks || bookmarks === "[]")) {
            localStorage.setItem("bookmarks", oldBookmarks)
            localStorage.removeItem("saved_posts")
            cachedSavedRaw = oldBookmarks
            cachedSavedParsed = JSON.parse(oldBookmarks)
            return cachedSavedParsed
        }

        const raw = bookmarks || "[]"
        if (raw !== cachedSavedRaw) {
            cachedSavedRaw = raw
            cachedSavedParsed = JSON.parse(raw)
        }
        return cachedSavedParsed
    } catch (error) {
        console.error("Failed to load bookmarks:", error)
        return EMPTY_SAVED
    }
}

function subscribeSaved(callback) {
    if (typeof window === "undefined") return () => {}
    const onStorage = (e) => {
        if (!e.key || e.key === "bookmarks" || e.key === "saved_posts") callback()
    }
    window.addEventListener("storage", onStorage)
    window.addEventListener("bookmarks-change", callback)
    return () => {
        window.removeEventListener("storage", onStorage)
        window.removeEventListener("bookmarks-change", callback)
    }
}

// ─────────────────────────────────────────────
// Scroll To Top
// ─────────────────────────────────────────────

function ScrollToTop() {
    const { pathname, search } = useLocation()
    const isFirstView = useRef(true)

    useEffect(() => {
        const html = document.documentElement
        const prevBehavior = html.style.scrollBehavior
        html.style.scrollBehavior = "auto"
        window.scrollTo(0, 0)
        html.style.scrollBehavior = prevBehavior
    }, [pathname])

    // Track SPA route changes in GA4 without double-counting the initial page load from index.html.
    useEffect(() => {
        if (isFirstView.current) {
            isFirstView.current = false
            return
        }
        if (typeof window !== "undefined" && typeof window.gtag === "function") {
            window.gtag("event", "page_view", {
                page_path: `${pathname}${search}`,
                page_location: window.location.href,
                page_title: document.title,
            })
        }
    }, [pathname, search])

    return null
}

// ─────────────────────────────────────────────
// Navigation Loading Bar
// ─────────────────────────────────────────────

function NavigationProgress() {
    const navigation = useNavigation()
    const isLoading = navigation.state === "loading"

    if (!isLoading) return null

    return (
        <div
            className="fixed top-0 left-0 right-0 h-[3px] z-[200] bg-gradient-to-r from-red-500 to-pink-500 animate-pulse"
            aria-hidden="true"
        />
    )
}

// ─────────────────────────────────────────────
// App
// ─────────────────────────────────────────────

function App() {
    const saved = useSyncExternalStore(
        subscribeSaved,
        loadSavedFromStorage,
        () => EMPTY_SAVED
    )

    // Prevent the browser from restoring old scroll positions on client-side
    // navigation — this was fighting with our own scroll-to-top logic and
    // causing pages to load already scrolled down.
    useEffect(() => {
        if (typeof window !== "undefined" && "scrollRestoration" in window.history) {
            window.history.scrollRestoration = "manual"
        }
    }, [])

    const toggleSave = useCallback((slug) => {
        const current = loadSavedFromStorage()
        const next = current.includes(slug)
            ? current.filter((item) => item !== slug)
            : [...current, slug]

        if (typeof window !== "undefined") {
            const raw = JSON.stringify(next)
            cachedSavedRaw = raw
            cachedSavedParsed = next
            localStorage.setItem("bookmarks", raw)
            window.dispatchEvent(new Event("bookmarks-change"))
        }
    }, [])

    const contextValue = useMemo(() => ({ saved, toggleSave }), [saved, toggleSave])

    return (
        <HelmetProvider>
            <SavedContext.Provider value={contextValue}>
                <CookieBanner />
                <ScrollToTop />
                <NavigationProgress />
                <Outlet />
                {typeof window !== "undefined" && <Analytics />}
            </SavedContext.Provider>
        </HelmetProvider>
    )
}

export default App