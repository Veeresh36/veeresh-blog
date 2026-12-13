---
title: "Model Context Protocol (MCP) in 2026: Build Your First TypeScript Server (SDK v2)"
slug: "mcp-model-context-protocol-typescript-server-guide"
description: "Learn how to build an MCP server in TypeScript using SDK v2 (@modelcontextprotocol/server): tools, resources, prompts, stdio vs Streamable HTTP, MCP Inspector testing, and VS Code, Cursor & Claude Code setup."
excerpt: "Every major AI coding tool now speaks Model Context Protocol, and TypeScript SDK v2 changed how servers are built. This step-by-step guide walks through building a real MCP server with @modelcontextprotocol/server, testing it with MCP Inspector, and plugging it into your editor."
author: "Veeresh Bashetti"
date: "2026-12-13"
lastModified: "2026-12-13"
category: "tech"
tag: "ai"
emoji: "🔌"
gradient: "from-[#070D14] to-[#0B2E2B]"
readingTime: "15 min read"
meta: "15 min read · 13 December 2026 · Verified on MCP TypeScript SDK v2, sources linked"
featured: true
image: "https://www.veereshbashetti.com/images/mcp-model-context-protocol-typescript-server-guide.gif"
imageAlt: "Build an MCP Server with TypeScript SDK v2 in 2026, thumbnail with AI node, protocol plug, and TypeScript badge"
authorUrl: "https://www.veereshbashetti.com/about"
canonicalUrl: "https://www.veereshbashetti.com/blog/mcp-model-context-protocol-typescript-server-guide"

tags:
  - MCP
  - Model Context Protocol
  - TypeScript
  - AI Agents
  - Node.js
  - Web Development
  - LLM Tools
  - 2026

seo:
  title: "Build an MCP Server in TypeScript (2026 SDK v2 Guide)"
  description: "Step-by-step guide to Model Context Protocol (MCP) in 2026: build a TypeScript MCP server with @modelcontextprotocol/server, test with MCP Inspector, and deploy over stdio or Streamable HTTP."
  focusKeyword: "build mcp server typescript"
  keywords:
    - build mcp server typescript
    - model context protocol tutorial 2026
    - mcp typescript sdk v2
    - "@modelcontextprotocol/server"
    - mcp server stdio vs streamable http
    - registerTool mcp example
    - mcp inspector tutorial
    - mcp.json cursor vs code claude code
    - ai coding agent tools
    - model context protocol resources prompts
  robots: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"
  canonical: "https://www.veereshbashetti.com/blog/mcp-model-context-protocol-typescript-server-guide"
  locale: "en_IN"
  inLanguage: "en_IN"
  articleSection: "Technology"
  publishedTime: "2026-12-13T00:00:00+05:30"
  modifiedTime: "2026-12-13T00:00:00+05:30"
  og:
    type: "article"
    siteName: "Veeresh Bashetti"
    title: "Build an MCP Server in TypeScript (2026 SDK v2 Guide)"
    description: "Build a working Model Context Protocol server with TypeScript SDK v2, test it with MCP Inspector, and connect it to VS Code, Cursor, and Claude Code."
    image: "https://www.veereshbashetti.com/images/mcp-model-context-protocol-typescript-server-guide.webp"
    imageAlt: "Build an MCP Server with TypeScript SDK v2 in 2026"
    url: "https://www.veereshbashetti.com/blog/mcp-model-context-protocol-typescript-server-guide"
  twitter:
    card: "summary_large_image"
    title: "Build an MCP Server in TypeScript (2026 SDK v2 Guide)"
    description: "Learn MCP TypeScript SDK v2 from scratch: tools, resources, stdio, Streamable HTTP, and common traps."
    image: "https://www.veereshbashetti.com/images/mcp-model-context-protocol-typescript-server-guide.webp"
    imageAlt: "Build an MCP Server with TypeScript SDK v2 in 2026"
  schema:
    types:
      - Article
      - FAQPage
      - BreadcrumbList
    articleType: "TechArticle"
    about:
      - "Model Context Protocol"
      - "TypeScript"
      - "AI Development"

takeaways:
  - "MCP TypeScript SDK v2 (implementing the 2026-07-28 spec) splits the old @modelcontextprotocol/sdk monolith into focused ESM-only packages like @modelcontextprotocol/server and @modelcontextprotocol/client."
  - "Use registerTool() with Zod schemas instead of the deprecated .tool() API; the SDK generates JSON Schema for the LLM and validates arguments before your handler runs."
  - "Never write to stdout (console.log) in a stdio MCP server because stdout carries the JSON-RPC protocol stream; always log to stderr (console.error)."
  - "The same createServer() factory works for both local stdio (serveStdio) and stateless remote Streamable HTTP (createMcpHandler)."
  - "Test locally with npx @modelcontextprotocol/inspector before wiring your server into .mcp.json or .cursor/mcp.json."

faqs:
  - q: "What is the difference between @modelcontextprotocol/sdk (v1) and @modelcontextprotocol/server (v2)?"
    a: "@modelcontextprotocol/sdk is the v1 maintenance line implementing the older 2025-11-25 spec. In July 2026, TypeScript SDK v2 shipped as split ESM-only packages—@modelcontextprotocol/server for servers, @modelcontextprotocol/client for clients, and thin adapters like @modelcontextprotocol/node—implementing the stateless 2026-07-28 MCP specification."
  - q: "When should I use stdio vs Streamable HTTP for an MCP server?"
    a: "Use stdio when a local desktop client (VS Code, Cursor, Claude Code) spawns your server as a child process for a single user. Use Streamable HTTP when you deploy a remote, multi-user MCP server behind a URL or serverless worker."
  - q: "Why does console.log() break my local MCP server?"
    a: "On stdio transport, standard output (stdout) is reserved exclusively for JSON-RPC protocol messages. Any plain text printed with console.log() corrupts the stream and causes the host client to drop the connection. Use console.error() so logs go to stderr."
  - q: "How do I test an MCP server without connecting an AI editor first?"
    a: "Run npx @modelcontextprotocol/inspector followed by your server command, such as npx @modelcontextprotocol/inspector npx tsx src/index.ts. It opens a local web UI where you can list tools, pass test inputs, and inspect raw responses."
  - q: "Where do VS Code, Cursor, and Claude Code store MCP server configs?"
    a: "Claude Code and VS Code Copilot both support a portable .mcp.json at the project root using a top-level mcpServers key (VS Code's older .vscode/mcp.json with a servers key is deprecated). Cursor uses .cursor/mcp.json at the project root or ~/.cursor/mcp.json globally."
---

# Model Context Protocol (MCP) in 2026: Build Your First TypeScript Server (SDK v2)

**Published:** December 13, 2026 · **15 min read** · By [Veeresh Bashetti](https://www.veereshbashetti.com/about)

---

## Why MCP Matters (And Why 2025 Tutorials Are Already Outdated)

If you have ever pasted a database schema, an error log, or a Jira ticket into an AI chat window just to give the model context, you already understand the problem the **Model Context Protocol (MCP)** solves. Before MCP, every AI app had to write custom glue code for every data source. With MCP, you build **one** server that exposes your tools and data, and any compatible AI client—VS Code, Cursor, Claude Code, or your own custom agent—can plug straight into it.

I covered how I fit AI tools into my daily coding routine in [How I Use AI Every Day as a Developer](/blog/how-i-actually-use-ai-every-day-as-a-developer-2026), and MCP is the biggest upgrade to that workflow this year. Instead of you acting as the copy-paste bridge between your terminal and the LLM, the model calls structured tools directly.

Here is the catch: **most tutorials on the internet are still teaching MCP TypeScript SDK v1**. In July 2026, the MCP specification hit its `2026-07-28` milestone—making remote HTTP transport stateless by default—and the official [MCP TypeScript SDK](https://ts.sdk.modelcontextprotocol.io/v2/) moved to **v2**.

If you want to **build an MCP server in TypeScript** today, this guide gives you the current v2 setup from scratch, with working code, common traps, and exact editor configs.

---

## What Changed in MCP TypeScript SDK v2?

Understanding the v1-to-v2 shift saves you hours of fighting mismatched imports from old blog posts:

1. **Split packages instead of one monolith:** The old `@modelcontextprotocol/sdk` package is now in maintenance mode (v1.x). The stable v2 line splits servers and clients into `@modelcontextprotocol/server` and `@modelcontextprotocol/client`, plus thin runtime adapters like `@modelcontextprotocol/node` and `@modelcontextprotocol/express`.
2. **ESM-only on Node.js 20+:** Your `package.json` needs `"type": "module"`. CommonJS `require()` is gone.
3. **`registerTool()` replaces `.tool()`:** `server.registerTool(name, config, handler)` is the standard API, paired with Standard Schema support (including `zod/v4`).
4. **Stateless Streamable HTTP:** The `2026-07-28` spec removes mandatory session state for HTTP servers. Using `createMcpHandler()`, a factory builds a fresh `McpServer` per request, so you can deploy to serverless or edge runtimes without sticky sessions.

If you are already comfortable with how [REST and GraphQL APIs](/blog/types-of-apis-and-their-use-cases-explained) work, think of MCP as an API protocol designed specifically so an LLM—not a frontend UI—can discover and call your endpoints safely.

---

## The 3 Core Primitives of an MCP Server

Before writing code, keep these three building blocks straight. Beginners often cram everything into Tools, which wastes context tokens and makes servers harder to maintain.

| Primitive | Who Triggers It | Best Used For | SDK v2 Method |
| :--- | :--- | :--- | :--- |
| **Tools** | The AI model (autonomous) | Actions, API calls, database queries, calculations | `server.registerTool()` |
| **Resources** | The host app / user selects as context | Read-only docs, DB schemas, config files, logs | `server.registerResource()` |
| **Prompts** | The user picks from a menu/slash command | Reusable workflow templates (e.g. PR review) | `server.registerPrompt()` |

Most first projects only need **Tools** and **Resources**. Let's build a real server that uses both.

---

## Step 1: Project Setup (Node 20+ & TypeScript)

Let's build a practical **GitHub Repo Inspector** MCP server (`repo-pulse`) that lets an AI assistant look up live repository stats (stars, open issues, default branch, and recent release) from the GitHub REST API, plus expose a read-only resource explaining our team's PR checklist.

Open your terminal (if you need a quick refresher on navigating and managing files here, check [20 Linux Commands Every Developer Should Know](/blog/20-linux-commands-every-developer-should-know)) and run:

```bash
mkdir repo-pulse-mcp
cd repo-pulse-mcp
npm init -y
npm pkg set type=module
npm install @modelcontextprotocol/server zod
npm install -D typescript @types/node tsx
mkdir src
```

Notice `tsx` in `devDependencies`. It runs TypeScript files directly without a manual `tsc` compile step during development. Let's also add a minimal `tsconfig.json` so your editor gives strict type checking:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "outDir": "dist"
  },
  "include": ["src/**/*"]
}
```

---

## Step 2: Build the MCP Server with `registerTool` and `registerResource`

Create `src/index.ts`. Pay close attention to the **factory pattern** (`createServer()`): returning a fresh `McpServer` instance from a function is the recommended v2 pattern because the exact same factory works for both local `stdio` and stateless HTTP.

```typescript
import { McpServer } from "@modelcontextprotocol/server";
import { serveStdio } from "@modelcontextprotocol/server/stdio";
import * as z from "zod/v4";

interface GitHubRepoResponse {
  full_name: string;
  description: string | null;
  stargazers_count: number;
  open_issues_count: number;
  default_branch: string;
  language: string | null;
  pushed_at: string;
}

function createServer(): McpServer {
  const server = new McpServer({
    name: "repo-pulse",
    version: "1.0.0",
  });

  // 1. Register a Tool: the model decides when to call this
  server.registerTool(
    "get_repo_summary",
    {
      title: "Get GitHub Repo Summary",
      description:
        "Fetch live stars, open issues, primary language, and last push date for a public GitHub repository.",
      inputSchema: z.object({
        owner: z
          .string()
          .min(1)
          .describe("GitHub username or organization, e.g. vercel"),
        repo: z
          .string()
          .min(1)
          .describe("Repository name, e.g. next.js"),
      }),
      annotations: {
        readOnlyHint: true,
      },
    },
    async ({ owner, repo }) => {
      const url = `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`;

      const res = await fetch(url, {
        headers: {
          Accept: "application/vnd.github+json",
          "User-Agent": "repo-pulse-mcp/1.0",
        },
      });

      if (!res.ok) {
        return {
          content: [
            {
              type: "text",
              text: `GitHub API returned HTTP ${res.status} for ${owner}/${repo}. Verify the repository exists and is public.`,
            },
          ],
          isError: true,
        };
      }

      const data = (await res.json()) as GitHubRepoResponse;

      const summary = [
        `Repository: ${data.full_name}`,
        `Description: ${data.description ?? "No description"}`,
        `Language: ${data.language ?? "Unknown"}`,
        `Stars: ${data.stargazers_count.toLocaleString()}`,
        `Open Issues: ${data.open_issues_count.toLocaleString()}`,
        `Default Branch: ${data.default_branch}`,
        `Last Pushed: ${data.pushed_at}`,
      ].join("\n");

      return {
        content: [{ type: "text", text: summary }],
      };
    }
  );

  // 2. Register a Resource: read-only context the user/host can attach
  server.registerResource(
    "pr-checklist",
    "docs://repo-pulse/pr-checklist",
    {
      title: "Engineering PR Review Checklist",
      description: "Standard checklist to apply before approving a pull request.",
      mimeType: "text/markdown",
    },
    async (uri) => ({
      contents: [
        {
          uri: uri.href,
          text: [
            "# PR Review Checklist",
            "- Verify all new environment variables are documented.",
            "- Confirm input validation exists on every external boundary.",
            "- Check that no secrets or API tokens are hardcoded.",
          ].join("\n"),
        },
      ],
    })
  );

  return server;
}

// 3. Serve over stdio for local AI clients
void serveStdio(createServer);
console.error("repo-pulse MCP server running on stdio");
```

### Why This Code Works Cleanly

- **Single source of truth for validation:** The `z.object({ ... })` schema generates the JSON Schema sent to the LLM, validates arguments before your handler executes, and gives TypeScript full type inference for `{ owner, repo }`. If the model passes an empty string, the SDK rejects it automatically with a structured validation error.
- **Actionable errors with `isError: true`:** When the GitHub API returns a `404` or `429`, we don't crash the process. Returning `isError: true` lets the AI model read the error message and recover (for example, by asking the user to check the repo spelling).
- **`console.error`, never `console.log`:** Standard output (`stdout`) is the JSON-RPC wire. Logging to `stderr` keeps the protocol stream clean.

---

## Step 3: Test Locally with MCP Inspector (Before Touching Your Editor)

Never debug a new MCP server by restarting your IDE ten times. Use the official **MCP Inspector** CLI, which launches your server in a local web UI so you can test every tool and resource directly:

```bash
npx @modelcontextprotocol/inspector npx tsx src/index.ts
```

When the browser UI opens:
1. Click **Connect** (it spawns `npx tsx src/index.ts` over `stdio`).
2. Open the **Tools** tab and select `get_repo_summary`.
3. Enter `owner: "modelcontextprotocol"` and `repo: "typescript-sdk"`, then click **Run Tool**.
4. You should see the live repository stats come back in the `content` block. Try passing an invalid repo name to confirm your `isError: true` branch behaves cleanly.

---

## Step 4: Serving Over Streamable HTTP (For Remote & Serverless Apps)

Local `stdio` is great for personal dev tools, because the editor spawns the process on your machine. But what if you want to deploy your MCP server to Cloudflare Workers, Vercel, Node.js, or a Docker container so your whole team can use it?

That is where **Streamable HTTP** comes in. With SDK v2's `createMcpHandler()`, you keep the exact same `createServer()` factory and wrap it in an HTTP handler. In Node.js, pair it with `@modelcontextprotocol/node`:

```bash
npm install @modelcontextprotocol/node
```

Then create `src/http.ts`:

```typescript
import http from "node:http";
import {
  createMcpHandler,
  hostHeaderValidationResponse,
  originValidationResponse,
  localhostAllowedHostnames,
  localhostAllowedOrigins,
} from "@modelcontextprotocol/server";
import { toNodeHandler } from "@modelcontextprotocol/node";
// Reuse the same createServer() factory you wrote above!
import { createServer } from "./server.js";

const mcpHandler = createMcpHandler(createServer, {
  // 'stateless' (default) serves 2026-07-28 clients AND stateless 2025 clients
  legacy: "stateless",
});

const nodeHandler = toNodeHandler(mcpHandler);

const server = http.createServer(async (req, res) => {
  if (req.url !== "/mcp") {
    res.writeHead(404).end("Not Found");
    return;
  }

  // Convert Node req to Web Request to validate Host & Origin (prevents DNS rebinding)
  const url = `http://${req.headers.host ?? "localhost"}${req.url}`;
  const webReq = new Request(url, {
    method: req.method,
    headers: req.headers as HeadersInit,
  });

  const rejected =
    hostHeaderValidationResponse(webReq, localhostAllowedHostnames()) ??
    originValidationResponse(webReq, localhostAllowedOrigins());

  if (rejected) {
    res.writeHead(rejected.status).end(await rejected.text());
    return;
  }

  await nodeHandler(req, res);
});

server.listen(3001, "127.0.0.1", () => {
  console.error("MCP HTTP server listening on http://127.0.0.1:3001/mcp");
});
```

Notice two crucial details here:
- **No sticky sessions needed:** Every request gets a fresh `McpServer` instance from `createServer()`. If you want to understand why HTTP status codes like `403`, `405`, and `202` behave the way they do on `/mcp`, see [HTTP Status Codes Explained with Real Code Examples](/blog/every-http-status-code-explained-with-real-examples).
- **DNS rebinding protection:** Binding to `127.0.0.1` and checking `Host` + `Origin` headers prevents malicious websites in your browser from calling your local MCP endpoint.

---

## Step 5: Plug Your Server Into VS Code, Cursor, and Claude Code

Once your server passes in MCP Inspector, wire it into your AI coding assistant. Config paths changed in late 2026, so make sure you use the current format for your editor:

### 1. Portable Project Config (`.mcp.json` — VS Code & Claude Code)

At your project root, create `.mcp.json` using the top-level `mcpServers` key:

```json
{
  "mcpServers": {
    "repo-pulse": {
      "command": "npx",
      "args": ["tsx", "/absolute/path/to/repo-pulse-mcp/src/index.ts"]
    }
  }
}
```

- **VS Code:** Run `MCP: Add Server` from the Command Palette or drop `.mcp.json` in the workspace root. (Note: VS Code's older `.vscode/mcp.json` using a `servers` key is now marked deprecated in favor of `.mcp.json` and `~/.copilot/mcp-config.json`.)
- **Claude Code:** Reads `.mcp.json` automatically (and prompts you to approve project servers on first run), or you can register it from the CLI:

```bash
claude mcp add repo-pulse -- npx tsx /absolute/path/to/repo-pulse-mcp/src/index.ts
```

### 2. Cursor (`.cursor/mcp.json`)

Cursor uses the same `mcpServers` schema inside `.cursor/mcp.json` (project) or `~/.cursor/mcp.json` (global):

```json
{
  "mcpServers": {
    "repo-pulse": {
      "command": "npx",
      "args": ["tsx", "/absolute/path/to/repo-pulse-mcp/src/index.ts"]
    }
  }
}
```

If you are looking for more free AI coding tools and clients that support MCP out of the box, check out [9 Truly Free AI Tools for Developers in 2026](/blog/9-totally-free-ai-tools-for-developers-2026).

---

## 5 Common Traps When Building MCP Servers (And How to Avoid Them)

1. **Printing with `console.log()` in stdio mode:** Even a single `console.log("loaded")` breaks the JSON-RPC stream and causes `-32000: Connection closed` errors. Always use `console.error()`.
2. **Mixing v1 and v2 imports:** Do not import `McpServer` from `@modelcontextprotocol/sdk/server/mcp.js` if you installed `@modelcontextprotocol/server`. Stick to v2 imports (`@modelcontextprotocol/server` and `@modelcontextprotocol/server/stdio`).
3. **Relative paths in `mcp.json`:** Editors often spawn your server from a different working directory than your project root. Always use an absolute path to `src/index.ts` (or publish the package and run it via `npx`).
4. **Trusting `readOnlyHint` for security:** Setting `annotations: { readOnlyHint: true }` only hints to the client UI that it can auto-approve the tool. It does not stop your handler from mutating data—enforce read-only behavior in your actual code and API tokens.
5. **Returning 50,000-token blobs:** Dumping raw API JSON into a tool response fills the model's context window fast and slows down every turn. Format and trim the output (like our 7-line `summary` above) before returning it.

---

## Recommended Learning Order

If you are just getting started with MCP and AI engineering in 2026, follow this order instead of jumping straight into multi-agent frameworks:

1. **Week 1 — Build 1 local `stdio` server:** Wrap one REST API you already use (GitHub, weather, Jira, or a local SQLite database) using `registerTool()` and test it with `npx @modelcontextprotocol/inspector`.
2. **Week 2 — Add Resources & Zod validation:** Expose read-only docs or database schemas with `registerResource()`, and tighten your Zod `.describe()` hints so the model passes accurate arguments on the first try.
3. **Week 3 — Connect to your daily editor:** Wire the server into `.mcp.json` or `.cursor/mcp.json` and use it on real tasks for a week to spot noisy outputs or missing edge cases.
4. **Week 4 — Move to Streamable HTTP:** Switch from `serveStdio` to `createMcpHandler` with Host/Origin checks and deploy a stateless endpoint to Node.js or a serverless worker.

---

## Official Sources & References

- [Model Context Protocol Official Docs (2026-07-28 Spec)](https://modelcontextprotocol.io/docs/2026-07-28/develop/build-server)
- [MCP TypeScript SDK v2 Documentation](https://ts.sdk.modelcontextprotocol.io/v2/get-started/first-server.html)
- [modelcontextprotocol/typescript-sdk on GitHub](https://github.com/modelcontextprotocol/typescript-sdk)
- [VS Code MCP Configuration Reference](https://code.visualstudio.com/docs/agents/reference/mcp-configuration)
- [Claude Code MCP Documentation](https://code.claude.com/docs/en/mcp)
