import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { visualizer } from "rollup-plugin-visualizer";
import fs from "fs";
import path from "path";
import { spawn } from "child_process";

function localTtsApiPlugin() {
    let worker = null;
    let nextId = 1;
    const pending = new Map();
    let stdoutBuf = "";

    function ensureWorker() {
        if (worker && !worker.killed) return worker;
        const scriptPath = path.resolve(__dirname, "scripts/edge_tts_json.py");
        worker = spawn("python", [scriptPath, "--worker"]);
        stdoutBuf = "";

        worker.stdout.on("data", (chunk) => {
            stdoutBuf += chunk.toString("utf-8");
            let nlIdx;
            while ((nlIdx = stdoutBuf.indexOf("\n")) !== -1) {
                const line = stdoutBuf.slice(0, nlIdx).trim();
                stdoutBuf = stdoutBuf.slice(nlIdx + 1);
                if (!line) continue;
                try {
                    const msg = JSON.parse(line);
                    const entry = pending.get(msg.id);
                    if (entry) {
                        pending.delete(msg.id);
                        clearTimeout(entry.timer);
                        if (msg.error) entry.reject(new Error(msg.error));
                        else entry.resolve(JSON.stringify(msg));
                    }
                } catch { /* ignore malformed line */ }
            }
        });

        worker.on("exit", () => {
            for (const [, entry] of pending) {
                clearTimeout(entry.timer);
                entry.reject(new Error("TTS worker exited"));
            }
            pending.clear();
            worker = null;
        });

        return worker;
    }

    function runPersistentTts(text) {
        return new Promise((resolve, reject) => {
            const proc = ensureWorker();
            const id = nextId++;
            const timer = setTimeout(() => {
                pending.delete(id);
                reject(new Error("TTS worker timeout"));
            }, 30000);
            pending.set(id, { resolve, reject, timer });
            proc.stdin.write(JSON.stringify({ id, text }) + "\n");
        });
    }

    return {
        name: "local-tts-api",
        configureServer(server) {
            ensureWorker();
            server.middlewares.use("/api/tts", async (req, res, next) => {
                if (req.method !== "POST") return next();
                try {
                    const chunks = [];
                    for await (const chunk of req) chunks.push(chunk);
                    const body = JSON.parse(Buffer.concat(chunks).toString("utf-8") || "{}");
                    const text = typeof body.text === "string" ? body.text.trim().slice(0, 3500) : "";
                    if (!text) {
                        res.statusCode = 400;
                        res.setHeader("Content-Type", "application/json");
                        res.end(JSON.stringify({ error: "Missing text" }));
                        return;
                    }

                    const apiKey = process.env.GEMINI_API_KEY;
                    if (apiKey) {
                        const mod = await import("./api/tts.js");
                        const mockRes = {
                            statusCode: 200,
                            headers: {},
                            setHeader(k, v) { this.headers[k] = v; },
                            status(code) { this.statusCode = code; return this; },
                            json(obj) {
                                res.statusCode = this.statusCode;
                                res.setHeader("Content-Type", "application/json");
                                res.end(JSON.stringify(obj));
                            },
                            send(buf) {
                                res.statusCode = this.statusCode;
                                Object.entries(this.headers).forEach(([k, v]) => res.setHeader(k, v));
                                res.end(buf);
                            },
                        };
                        await mod.default({ method: "POST", body }, mockRes);
                        return;
                    }

                    // Local neural human voice + exact word timings via persistent edge-tts worker
                    const stdout = await runPersistentTts(text);

                    res.statusCode = 200;
                    res.setHeader("Content-Type", "application/json");
                    res.setHeader("Cache-Control", "private, max-age=3600");
                    res.end(stdout);
                } catch (err) {
                    res.statusCode = 502;
                    res.setHeader("Content-Type", "application/json");
                    res.end(JSON.stringify({ error: err?.message || "Local TTS failed", fallback: true }));
                }
            });
        },
    };
}

export default defineConfig({
    plugins: [
        react(),
        tailwindcss(),
        localTtsApiPlugin(),

        visualizer({
            filename: "stats.html",
            open: false,
            gzipSize: true,
            brotliSize: true,
        }),
    ],

    build: {
        target: "es2020",
        cssCodeSplit: true,
        chunkSizeWarningLimit: 1000,
    },

    server: {
        proxy: {
            "/api/claude": {
                target: "https://api.anthropic.com",
                changeOrigin: true,
                rewrite: () => "/v1/messages",
            },
        },
    },

    ssgOptions: {
        includedRoutes(paths) {
            const manifestPath = path.resolve(__dirname, "public/blogs/manifest.json");
            const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf-8"));

            // noindex posts are still built so their URLs keep working, but they carry <meta robots noindex>.
            const blogPaths = manifest.posts.map((post) => `/blog/${post.slug}`);

            // Category slugs actually linked to across the site (footer, About, Sitemap,
            // and the /category/:slug links generated from each post's category field).
            // Keep this in sync with the CATEGORY_SLUGS list in generate-sitemap.js and
            // with any new categories introduced in post frontmatter.
            const staticCategorySlugs = ["tech", "career"];

            const postCategorySlugs = manifest.posts
                .filter((post) => !post.noindex)
                .map((post) => post.category)
                .filter(Boolean)
                .map((category) => category.toLowerCase().replace(/\s+/g, "-"));

            const categorySlugs = [...new Set([...staticCategorySlugs, ...postCategorySlugs])];
            const categoryPaths = categorySlugs.map((slug) => `/category/${slug}`);

            const seriesSlugs = [...new Set(
                manifest.posts
                    .filter((post) => !post.noindex && post.series?.slug)
                    .map((post) => String(post.series.slug).trim())
                    .filter(Boolean)
            )];
            const seriesPaths = ["/series", ...seriesSlugs.map((slug) => `/series/${slug}`)];

            return [...new Set([...paths, "/contact", "/newsletter", ...blogPaths, ...categoryPaths, ...seriesPaths])];
        },
    },
});