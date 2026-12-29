/* eslint-disable react-refresh/only-export-components */
import App from "../App.jsx"
import SEO from "../components/SEO.jsx"
import { loadPost, loadManifest } from "../utils/blogData.js"

import Blog from "../pages/blog"
import AllBlogs from "../pages/AllBlogs"
import ReadBlog from "../pages/Readblog"
import CategoryPage from "../pages/CategoryPage"
import SeriesIndex from "../pages/SeriesIndex"
import SeriesDetail from "../pages/SeriesDetail"
import SavedPins from "../pages/SavedPins"
import NotFound from "../pages/NotFound"
import PrivacyPolicy from "../pages/PrivacyPolicy"
import TermsOfUse from "../pages/TermsOfUse"
import Sitemap from "../pages/Sitemap"
import About from "../pages/About"
import Contact from "../pages/Contact"
import Newsletter from "../pages/Newsletter"
import CategoriesPage from "../pages/Categoriespage"

const withSuspense = (Component, seo) => (
    <>
        {seo ? <SEO {...seo} /> : null}
        <Component />
    </>
)

export const routes = [
    {
        path: "/",
        element: <App />,
        children: [
            { index: true, element: withSuspense(Blog) },
            {
                path: "blog",
                element: withSuspense(AllBlogs, { title: "All Guides | Veeresh Bashetti", description: "Every Python, Django, React, SQL and developer career guide on the site, with tested code and linked sources.", path: "/blog" }),
                loader: async () => {
                    return await loadManifest();
                },
            },
            {
                path: "blog/:slug",
                element: withSuspense(ReadBlog),
                loader: async ({ params }) => {
                    const [post, manifest] = await Promise.all([
                        loadPost(params.slug),
                        loadManifest(),
                    ]);
                    const entry = manifest?.posts?.find(p => p.slug === params.slug);
                    if (!post || !entry) return { post, manifest };

                    const fm = post.frontmatter || {};
                    const published = fm.date || entry.date;
                    const modified = fm.updated || (entry.lastModified && entry.lastModified !== published ? entry.lastModified : undefined);

                    return {
                        manifest,
                        post: {
                            ...post,
                            frontmatter: {
                                ...fm,
                                title: fm.title || entry.title,
                                description: fm.description || entry.description,
                                excerpt: fm.excerpt || entry.excerpt,
                                image: fm.image || entry.image,
                                imageAlt: fm.imageAlt || entry.imageAlt,
                                category: fm.category || entry.category,
                                author: fm.author || entry.author,
                                tags: fm.tags?.length ? fm.tags : entry.tags,
                                date: published,
                                updated: modified,
                                seo: {
                                    title: entry.seo?.title || entry.title,
                                    description: entry.seo?.description || entry.description,
                                    ...fm.seo,
                                    ...(entry.seo?.title ? { title: entry.seo.title } : {}),
                                    ...(entry.seo?.description ? { description: entry.seo.description } : {}),
                                    ...(entry.noindex ? { robots: "noindex, nofollow" } : {}),
                                },
                            },
                        },
                    };
                },
            },
            {
                path: "series",
                element: withSuspense(SeriesIndex),
                loader: async () => await loadManifest(),
            },
            {
                path: "series/:seriesSlug",
                element: withSuspense(SeriesDetail),
                loader: async () => await loadManifest(),
            },
            {
                path: "category/:categorySlug",
                element: withSuspense(CategoryPage),
                loader: async () => await loadManifest(),
            },
            { path: "categories", element: withSuspense(CategoriesPage, { title: "Topics | Veeresh Bashetti", description: "Browse developer guides by topic: Python, Django, React, SQL, APIs, tools and career advice.", path: "/categories" }) },
            { path: "saved", element: withSuspense(SavedPins, { title: "Saved Posts | Veeresh Bashetti", description: "Posts you have saved on this device.", path: "/saved", noindex: true }) },
            { path: "privacy-policy", element: withSuspense(PrivacyPolicy, { title: "Privacy Policy | Veeresh Bashetti", description: "How veereshbashetti.com handles analytics, cookies, advertising and your data.", path: "/privacy-policy" }) },
            { path: "terms", element: withSuspense(TermsOfUse, { title: "Terms of Use | Veeresh Bashetti", description: "Terms of use for veereshbashetti.com.", path: "/terms" }) },
            {
                path: "sitemap",
                element: withSuspense(Sitemap, { title: "Sitemap | Veeresh Bashetti", description: "A complete list of pages and guides on veereshbashetti.com.", path: "/sitemap" }),
                loader: async () => await loadManifest(),
            },
            { path: "about", element: withSuspense(About, { title: "About Veeresh Bashetti | Python Full Stack Developer", description: "About Veeresh Bashetti, a Python full-stack developer from Hubballi, India who writes practical Python, Django and React guides for beginners.", path: "/about" }) },
            { path: "contact", element: withSuspense(Contact) },
            { path: "newsletter", element: withSuspense(Newsletter) },
            { path: "404", element: withSuspense(NotFound) },
            { path: "*", element: withSuspense(NotFound) },
        ],
    },
]