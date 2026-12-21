import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const SITE_URL = "https://www.veereshbashetti.com";
const API_BASE = "https://api.buttondown.com/v1";

function parseArgs(argv) {
    const args = { slug: "", mode: "send", dryRun: false, force: false };
    for (let i = 0; i < argv.length; i += 1) {
        const arg = argv[i];
        if (arg === "--slug" && argv[i + 1]) {
            args.slug = argv[++i].trim();
        } else if (arg === "--mode" && argv[i + 1]) {
            args.mode = argv[++i].trim();
        } else if (arg === "--dry-run") {
            args.dryRun = true;
        } else if (arg === "--force") {
            args.force = true;
        }
    }
    return args;
}

function getNewSlugsFromGit() {
    const before = process.env.GIT_BEFORE_SHA;
    const after = process.env.GIT_AFTER_SHA || "HEAD";
    if (!before || /^0+$/.test(before)) {
        return [];
    }
    const output = execFileSync(
        "git",
        ["diff", "--diff-filter=A", "--name-only", before, after, "--", "public/blogs/*.md"],
        { encoding: "utf8" }
    );
    return output
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter((line) => line.endsWith(".md"))
        .map((line) => path.basename(line, ".md"));
}

function loadManifestPosts() {
    const manifestPath = path.resolve("public/blogs/manifest.json");
    const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
    return Array.isArray(manifest.posts) ? manifest.posts : [];
}

async function fetchExistingEmails(apiKey) {
    const seen = new Set();
    let nextUrl = `${API_BASE}/emails`;
    while (nextUrl) {
        const res = await fetch(nextUrl, {
            headers: { Authorization: `Token ${apiKey}` },
        });
        if (!res.ok) {
            throw new Error(`Buttondown GET /emails failed (${res.status}): ${await res.text()}`);
        }
        const data = await res.json();
        for (const email of data.results || []) {
            if (email.subject) seen.add(email.subject.trim());
            if (email.body) seen.add(email.body);
        }
        nextUrl = data.next || null;
    }
    return seen;
}

function buildEmailBody(post) {
    const postUrl = `${SITE_URL}/blog/${post.slug}`;
    const lines = [];
    if (post.image) {
        lines.push(`![${post.imageAlt || post.title}](${post.image})`, "");
    }
    if (post.excerpt || post.description) {
        lines.push(post.excerpt || post.description, "");
    }
    lines.push(
        `[Read the full guide →](${postUrl})`,
        "",
        "---",
        `Published on [veereshbashetti.com](${SITE_URL}) · [Browse all guides](${SITE_URL}/blog)`
    );
    return lines.join("\n");
}

async function main() {
    const apiKey = (process.env.BUTTONDOWN_API_KEY || "").trim();
    const { slug: explicitSlug, mode, dryRun, force } = parseArgs(process.argv.slice(2));

    const targetSlugs = explicitSlug ? [explicitSlug] : getNewSlugsFromGit();
    if (targetSlugs.length === 0) {
        console.log("No newly added blog posts detected. Skipping newsletter send.");
        return;
    }

    const posts = loadManifestPosts();
    const postsToSend = targetSlugs
        .map((slug) => posts.find((p) => p.slug === slug))
        .filter((post) => post && !post.noindex);

    if (postsToSend.length === 0) {
        console.log("No eligible indexable posts found for:", targetSlugs.join(", "));
        return;
    }

    if (!apiKey) {
        console.error(
            "::error::BUTTONDOWN_API_KEY secret is not configured in GitHub repository secrets. Cannot send newsletter for: " +
                postsToSend.map((p) => p.slug).join(", ")
        );
        process.exit(1);
    }

    const existing = force ? new Set() : await fetchExistingEmails(apiKey);
    const desiredStatus = mode === "draft" ? "draft" : "about_to_send";

    for (const post of postsToSend) {
        const postUrl = `${SITE_URL}/blog/${post.slug}`;
        const alreadySent =
            !force &&
            (existing.has(post.title.trim()) ||
                Array.from(existing).some((text) => typeof text === "string" && text.includes(postUrl)));

        if (alreadySent) {
            console.log(`Skipping ${post.slug}: already exists in Buttondown.`);
            continue;
        }

        const payload = {
            subject: post.title,
            body: buildEmailBody(post),
            status: desiredStatus,
        };

        if (dryRun) {
            console.log("[dry-run] Would create Buttondown email:", payload.subject, payload.status);
            continue;
        }

        const headers = {
            Authorization: `Token ${apiKey}`,
            "Content-Type": "application/json",
        };
        if (desiredStatus === "about_to_send") {
            headers["X-Buttondown-Live-Dangerously"] = "true";
        }

        const res = await fetch(`${API_BASE}/emails`, {
            method: "POST",
            headers,
            body: JSON.stringify(payload),
        });

        if (!res.ok) {
            throw new Error(`Buttondown POST /emails failed (${res.status}): ${await res.text()}`);
        }
        const created = await res.json();
        console.log(`Created Buttondown email (${created.status}) for ${post.slug}: ${created.id}`);
    }
}

main().catch((err) => {
    console.error(err);
    process.exit(1);
});
