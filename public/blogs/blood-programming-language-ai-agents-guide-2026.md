---
title: "Blood Programming Language Explained (2026): What It Is, How It Works, Installation Guide, Benefits & Technical Differences"
slug: "blood-programming-language-ai-agents-guide-2026"
description: "A balanced 50/50 guide to Anomaly's Blood programming language: plain-English explanation of what it is and how it works, step-by-step installation guide, real benefits, and technical differences vs Rust, Go, and TypeScript."
excerpt: "Everything you need to know about Blood—the viral open-source language from the creators of OpenCode. Covers what it is, how it works under the hood, how to install it step by step, key benefits, and technical differences against Rust, Go, and TypeScript."
author: "Veeresh Bashetti"
date: "2026-12-31"
lastModified: "2026-12-31"
category: "tech"
tag: "ai"
emoji: "🩸"
gradient: "from-[#2A0808] to-[#4D0D14]"
readingTime: "16 min read"
meta: "16 min read · 31 December 2026 · AI Engineering & Systems · Beginner-Friendly + Technical"
featured: true
image: "https://www.veereshbashetti.com/images/blood-programming-language-ai-agents-guide-2026.webp"
imageAlt: "Blood Programming Language Explained featuring Veeresh Bashetti"
authorUrl: "https://www.veereshbashetti.com/about"
canonicalUrl: "https://www.veereshbashetti.com/blog/blood-programming-language-ai-agents-guide-2026"

tags:
  - Blood Language
  - AI Coding Agents
  - OpenCode
  - Anomaly
  - Systems Programming
  - Rust vs Blood
  - WebAssembly
  - Installation Guide
  - 2026

seo:
  title: "Blood Programming Language Explained (2026): Guide, Install & Differences"
  description: "Balanced 50/50 guide to Blood by Anomaly (OpenCode): what it is, how it works, step-by-step installation guide, benefits, and technical differences vs Rust, Go & TypeScript."
  focusKeyword: "blood programming language guide install differences"
  keywords:
    - blood programming language
    - how to install blood programming language
    - anomaly blood language
    - opencode blood lang
    - kit langton blood language
    - blood vs rust vs go
    - ai coding agents language
    - blood check test map
    - webassembly systems language 2026
  robots: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"
  canonical: "https://www.veereshbashetti.com/blog/blood-programming-language-ai-agents-guide-2026"
  locale: "en_IN"
  inLanguage: "en_IN"
  articleSection: "Technology"
  publishedTime: "2026-12-31T12:00:00+05:30"
  modifiedTime: "2026-12-31T12:00:00+05:30"
  og:
    type: "article"
    siteName: "Veeresh Bashetti"
    title: "Blood Programming Language Explained (2026): What It Is, How to Install & Technical Differences"
    description: "What Blood is, how it works in plain English and under the hood, step-by-step installation guide, benefits, and Blood vs Rust/Go/TypeScript."
    image: "https://www.veereshbashetti.com/images/blood-programming-language-ai-agents-guide-2026.webp"
    imageAlt: "Blood Programming Language Explained featuring Veeresh Bashetti"
    url: "https://www.veereshbashetti.com/blog/blood-programming-language-ai-agents-guide-2026"
  twitter:
    card: "summary_large_image"
    site: "@veeresh_36"
    creator: "@veeresh_36"
    title: "Blood Programming Language Explained (2026): Guide, Install & Differences"
    description: "What Blood is, how it works, step-by-step install guide, benefits, and key technical differences vs Rust, Go, and TypeScript."
    image: "https://www.veereshbashetti.com/images/blood-programming-language-ai-agents-guide-2026.webp"

takeaways:
  - "What Blood is in plain English: a fast, memory-safe systems language built by Anomaly (creators of OpenCode) for both humans and AI coding agents."
  - "How Blood works: incremental caching (~0.2s checks), lifetime-free ownership, built-in effect swapping (needs/provide), and native WebAssembly."
  - "Complete step-by-step installation guide for macOS, Linux, and Windows, plus creating and running your first Blood project."
  - "Real-world benefits: zero garbage collection pauses, built-in batteries (SQL, HTTP, UI, JSON), and massive token savings for AI agents."
  - "Technical differences explained clearly: how Blood compares to Rust, Go, and TypeScript in memory management, error handling, and compile speed."
  - "Honest pre-alpha reality check (v0.0.28): why it is exciting for learning and experiments, and why you should wait for 1.0 before production."

faqs:
  - q: "What is the Blood programming language in simple terms?"
    a: "Blood is a fast, modern programming language created by Anomaly (the team behind OpenCode) in December 2026. It gives you the raw speed and memory safety of Rust or C++, but with cleaner syntax, no garbage collector pauses, no complex lifetime annotations, and near-instant (~0.2s) error checking designed for both humans and AI coding agents."
  - q: "How do I install the Blood programming language?"
    a: "On macOS (15+ Apple Silicon) or Linux (x86-64/ARM64 with Clang 16+ and glibc 2.27+), run `curl -fsSL https://blood-lang.org/install.sh | sh`, then add `$HOME/.blood/bin` to your `PATH`. After that, run `blood --version` to verify, and `blood new hello && cd hello && blood run` to run your first program."
  - q: "How does Blood work without a garbage collector or Rust lifetimes?"
    a: "Instead of pausing your program to clean up memory (like JavaScript or Go) or forcing you to write lifetime tags like `'a` (like Rust), Blood checks who owns each piece of data at compile time using three simple parameter modes: read-only borrow, exclusive `mut`, or ownership `move`. Small strings and buffers under 24 bytes live directly on the stack."
  - q: "What are the main benefits of Blood?"
    a: "Blood offers ~0.2-second incremental type-checks, smart test execution that skips unaffected tests, built-in libraries for SQL/HTTP/JSON/UI without third-party package bloat, tiny WebAssembly output (25–27% smaller than Rust after gzip), and CLI symbol tools (`blood map`, `blood show`) that save AI agents up to 80% of context tokens."
  - q: "What is the technical difference between Blood and Rust?"
    a: "Both compile to native machine code without a garbage collector. However, Blood removes Rust's explicit lifetime parameters (`'a`), forbids `unsafe` blocks and `.unwrap()` panics in favor of typed `fails { E }` error contracts, uses a cached incremental compiler (~0.2s vs several seconds in Cargo), and includes a built-in `needs`/`provide` effect system for testing."
  - q: "Is Blood ready for production use in 2026?"
    a: "No. Blood is currently in early pre-alpha (0.0.x, around v0.0.28). The creators explicitly warn that syntax and APIs change frequently with no backward compatibility before 1.0, and its cryptography/TLS libraries are unaudited. Use it for learning, side projects, and AI agent experiments—not production systems."
---

On December 22, 2026, Kit Langton and the team at **Anomaly**—the creators behind the popular open-source AI coding tool **OpenCode**—released a brand-new programming language on GitHub called **Blood** ([github.com/anomalyco/blood](https://github.com/anomalyco/blood)).

Within days, the project exploded past **29,000 GitHub stars**, sparking massive curiosity across the developer community.

If you have seen Blood trending on X, YouTube, or Hacker News and thought, *"Wait—what actually is Blood, why do we need another language, how do I install it, and what makes it technically different from Rust or Go?"*—this guide is for you.

Instead of drowning you in pure compiler theory, we are keeping this **50/50**:
- **50% clear, everyday developer explanation:** What Blood is, how it works mentally, how to install it step by step, and what benefits you actually get.
- **50% technical substance:** Real code, benchmarks, architecture, and exact technical differences compared to Rust, Go, and TypeScript.

---

## 1. What Is Blood? (The Plain-English Version)

In simple terms, **Blood is a fast, general-purpose compiled programming language** (MIT-licensed) that turns your code directly into native machine programs (for macOS, Linux, Windows) or **WebAssembly (WASM)** for browsers.

Think of it as trying to combine the best parts of four familiar languages into one:
- **The raw speed and safety of Rust** (no slow runtime or Garbage Collector).
- **The clean, readable feel of TypeScript or Swift** (no ugly syntax noise).
- **The "batteries-included" convenience of Go or Python** (built-in HTTP, SQL, JSON, UI, and testing tools).
- **Built-in superpowers for AI coding agents** (instant ~0.2s feedback and CLI symbol lookup).

### Why Did Anomaly Build a New Language?
Anomaly builds **OpenCode**, one of the most widely used [AI Coding Agents in 2026](/blog/ai-coding-agents-2026-developer-workflow). While watching AI agents write millions of lines of code every week, they noticed a frustrating bottleneck:

**Every popular language today was designed for humans, not AI feedback loops.**

When an AI agent writes code in Rust, TypeScript, or C++, it gets stuck waiting 10–40 seconds for compilers to re-check files, wastes thousands of tokens reading huge source files just to check one function signature, or trips over tricky memory rules like Rust's lifetime annotations (`'a`).

Blood was built from the ground up to fix those exact problems—making coding dramatically faster for **both human developers and AI agents**.

---

## 2. How Blood Works: 5 Core Ideas Explained Simply

You don't need a computer science degree to understand how Blood works. Here are the five core mechanisms, explained first in plain English and then technically.

### Idea 1: Smart Incremental Checking (`~0.2s`)
- **In plain English:** Imagine you fix a typo on page 42 of a 500-page book. A normal compiler re-reads most of the book to make sure nothing broke. Blood keeps a smart memory cache of what it already checked, so it only re-checks page 42 and the few pages that directly mention it.
- **Under the hood:** Starting in v0.0.23, Blood stores incremental compilation state in an external cache (`~/.cache/blood` on macOS/Linux, `%LOCALAPPDATA%\blood\cache` on Windows). If you edit a function's *body* without changing its *signature*, Blood reuses the cached type-checks for all callers and only re-runs the specific tests whose outputs could actually change. Even on Blood's own **3.6-million-line codebase**, checking a one-line edit takes **~0.2 seconds**.

### Idea 2: Memory Safety Without a Garbage Collector or Lifetimes
- **In plain English:** Languages like JavaScript, Python, and Go use a **Garbage Collector (GC)**—like a background cleanup crew that periodically pauses your app to sweep up unused memory. Rust avoids GC, but forces you to label how long data lives using lifetime tags (`'a`, `'b`). Blood gives you **no GC pauses AND no lifetime tags**.
- **Under the hood:** Blood checks memory ownership at compile time using three simple parameter modes:
  1. **Default Borrow (`x: T`):** Read-only access; the caller keeps ownership.
  2. **Exclusive Mutation (`mut x: T`):** Temporary write access; no other part of the code can touch `x` while it's being modified.
  3. **Ownership Transfer (`move x: T`):** Hands ownership permanently to the function; the caller can no longer use `x`.
  
  Plus, strings and vectors (`str`, `Vec<T>`) use a **24-byte stack layout**. Any string of **23 bytes or less** is stored directly inside those 24 bytes on the stack—meaning zero heap allocation and zero cleanup overhead.

### Idea 3: Built-In "Service Swapping" (`needs` & `provide`)
- **In plain English:** Normally, testing code that reads files or checks the current time is annoying—you have to install mocking libraries or spin up fake servers. In Blood, functions openly declare what tools they need (like "I need a file system and a clock"), and your tests can swap in fake in-memory versions in one line.
- **Under the hood:** Blood uses a compile-time **typed effect system**. A function declares `needs { std.sys.Fs, std.sys.Clock }`. In `main()`, the compiler wires in the real disk and system clock. Inside a `test` block, wrapping the call in `provide { std.sys.MemFs, std.sys.Clock.Fixed }` resolves everything statically at compile time with **zero runtime mocking overhead**.

### Idea 4: AI-Friendly Symbol Discovery (`blood map` & `blood show`)
- **In plain English:** Instead of forcing an AI agent (or a developer) to open and read a 2,000-line file just to find out how a JSON parser works, Blood lets you ask the terminal for just the function names and types—like looking at a book's index instead of reading every chapter.
- **Under the hood:** Blood bakes semantic inspection directly into the CLI:
  - `blood map --sig 'std.*json*'` prints matching function signatures without implementation bodies.
  - `blood show --callers UserStore.update` lists every caller of a function so an agent knows the blast radius before editing.
  This cuts token usage in AI workflows by up to **80%**, pairing naturally with context-efficiency patterns we covered in our [Model Context Protocol (MCP) Guide](/blog/mcp-model-context-protocol-typescript-server-guide).

### Idea 5: Native Apps & Tiny WebAssembly
- **In plain English:** You can use Blood to build terminal tools, backend APIs, GPU-accelerated desktop apps, and browser web apps—all from one language.
- **Under the hood:** Blood compiles natively to x86-64/ARM64 machine code and has first-class WebAssembly support (`--target=wasm32`). Because it doesn't bundle a heavy garbage collector runtime, Blood's benchmark WASM module is **25% to 27% smaller than Rust's** after gzip compression.

---

## 3. Step-by-Step Installation Guide (macOS, Linux & Windows)

Ready to try Blood on your own machine? Here is the exact, verified installation guide based on the official `v0.0.28` release.

### System Requirements & Prerequisites

Before installing, check that your system meets these requirements:

| Platform | Requirements |
| :--- | :--- |
| **macOS** | macOS 15+ on Apple Silicon (M1/M2/M3/M4) + Xcode Command Line Tools (`xcode-select --install`) |
| **Linux (x86-64)** | `glibc 2.27+`, `Clang 16+`, Intel Haswell / AMD Zen CPU or newer |
| **Linux (ARM64)** | `glibc 2.27+`, `Clang 16+`, AWS Graviton2 / Raspberry Pi 5 or newer |
| **Windows 10/11** | x86-64 (Experimental—uses the Windows installer/bootstrap) |
| **WebAssembly (Optional)** | `wasm-ld` (from LLVM/LLD) if you plan to compile `--target=wasm32` |

> **Note for older Linux/x86 CPUs:** If you get an illegal instruction error on an older CPU, set `export BLOOD_CPU=generic` before building.

### Step 1: Install Blood via the Official Script

Open your terminal (macOS or Linux) and run the official installer:

```bash
curl -fsSL https://blood-lang.org/install.sh | sh
```

This downloads the latest pre-built Blood compiler binary (`v0.0.28` as of late December 2026) and places it inside `~/.blood/bin`.

*(On Windows, follow the experimental Windows PowerShell installer instructions in the official `anomalyco/blood` repository under `docs/windows-bootstrap.md`.)*

### Step 2: Add Blood to Your `PATH`

Add Blood's `bin` folder to your current terminal session:

```bash
export PATH="$HOME/.blood/bin:$PATH"
```

To make this permanent so `blood` works every time you open a new terminal:

```bash
# For Zsh (default on macOS):
echo 'export PATH="$HOME/.blood/bin:$PATH"' >> ~/.zshrc && source ~/.zshrc

# For Bash (default on most Linux distros):
echo 'export PATH="$HOME/.blood/bin:$PATH"' >> ~/.bashrc && source ~/.bashrc
```

### Step 3: Verify the Installation

Run:

```bash
blood --version
```

You should see the installed version (e.g., `blood 0.0.28`).

### Step 4: Create, Check, Test, and Run Your First Project

Let's create a starter project called `hello` and run through the core daily commands:

```bash
# 1. Create a new project folder with starter files
blood new hello
cd hello

# 2. Run the super-fast type checker (~0.2s)
blood check

# 3. Run built-in tests
blood test

# 4. Run the program directly
blood run

# 5. Build an optimized native executable
blood build
```

When you run `blood new hello`, Blood generates a `package.blood` manifest and a `src/main.blood` source file—no `package.json`, no `node_modules`, and no multi-minute dependency downloads.

### Step 5: Useful Maintenance Commands

- **Update to the latest version:** `blood update` (on macOS/Linux; re-run the installer on Windows).
- **Migrate code after an update:** `blood rewrite --to X.Y.Z` (preview) and add `--apply` to update syntax automatically.
- **Check/clear the cache:** Blood keeps its build cache in `~/.cache/blood` (not inside your project folder).

---

## 4. Hands-On Code: What Blood Actually Looks Like

Here is a clean, readable example showing how Blood handles structs, safe errors, service swapping (`needs` / `provide`), and inline tests—all in one file:

```rust
// src/main.blood
pub struct Task {
    pub id: u64,
    pub title: str,
    pub completed: bool,
}

pub enum TaskError {
    EmptyTitle,
}

// Explicit error contract: this function can fail with TaskError
pub fn create_task(id: u64, title: str) -> Task fails { TaskError } {
    if (title.len() == 0) {
        fail .EmptyTitle
    }

    // Short titles (<= 23 bytes) live on the stack with zero heap allocation
    Task {
        id: id,
        title: title,
        completed: false,
    }
}

// Explicit effect contract: this function needs a File System
pub fn save_note(path: str, content: str) -> u64 needs { std.sys.Fs, std.sys.Clock } fails { std.sys.IoError } {
    let timestamp = std.sys.Clock.now()
    std.sys.Fs.write_text(path, content)?
    timestamp
}

// Built-in test: swaps real disk & clock for in-memory versions!
test "saves a note without touching the real hard drive" {
    provide { std.sys.MemFs, std.sys.Clock.Fixed } {
        let ts = save_note("/tmp/note.txt", "Learn Blood")?
        assert ts == 0
        assert std.sys.Fs.read_text("/tmp/note.txt")? == "Learn Blood"
    }
}
```

### 3 Things to Notice in This Code
1. **No `.unwrap()` panics:** If a function says `fails { TaskError }`, the compiler forces you to handle the error (using `?`, `??`, or `try`). You cannot accidentally crash your app by ignoring an error.
2. **No mocking frameworks needed:** Look at `provide { std.sys.MemFs, std.sys.Clock.Fixed }`. You didn't have to write interfaces, dependency injection containers, or Jest mocks—Blood swaps the file system in memory cleanly.
3. **Clean syntax:** No trailing semicolons required, built-in string interpolation (`"Hello ${name}"`), and `test` blocks live right next to your code.

---

## 5. Key Benefits of Blood (Why Developers Are Excited)

Beyond the hype, what practical benefits does Blood bring to the table?

1. **Instant Feedback Loops (~0.2s):** Whether you are a human typing in VS Code/Zed/Neovim or an AI agent iterating on a bug, waiting 0.2 seconds instead of 15 seconds completely changes how fast you ship.
2. **Batteries Included (Zero `node_modules` Bloat):** The official repository ships first-party packages (`pkg/`) for native GPU-accelerated **UI**, **SQL** (including `bsqlite`, a SQLite engine written in Blood, and PostgreSQL), **HTTP/gRPC**, **JSON/YAML/TOML/CSV**, **Regex**, and **Compression** (gzip, zstd, lz4).
3. **Built-In Property Testing & Model Checking:** Blood can automatically generate random test inputs, find edge-case bugs, and *shrink* a failing 500-line input down to the smallest 1-line example that triggers the bug.
4. **C/Rust-Level Performance:** According to Anomaly's reproducible `blood-benchmarks` suite, Blood's native output is **2.37× faster than `ripgrep`** on regex log search, **15× faster than `jq`** on JSON filtering, and **1.42× faster than `simdjson`**.
5. **Tiny WebAssembly Footprints:** For web developers building heavy client-side apps—like [Local-First SQLite apps with OPFS](/blog/local-first-web-development-sqlite-wasm-opfs-2026) or [WebGPU On-Device AI tools](/blog/webgpu-on-device-ai-browser-llm-transformers-2026)—Blood compiles to WASM bundles **25–27% smaller than Rust** without shipping a JS runtime, helping protect [Core Web Vitals (INP & LCP)](/blog/core-web-vitals-guide-2026-inp-lcp-cls).

---

## 6. Technical Differences: Blood vs Rust vs Go vs TypeScript

To understand where Blood actually fits in 2026, let's look at the concrete technical differences compared to the three languages developers reach for most often.

| Feature / Dimension | Blood (v0.0.28) | Rust (1.84+) | Go (1.25+) | TypeScript (Node/Bun) |
| :--- | :--- | :--- | :--- | :--- |
| **Execution Model** | Compiled native / WASM | Compiled native / WASM | Compiled native (with GC runtime) | Interpreted / JIT JS runtime |
| **Memory Management** | Compile-time ownership (**no GC, no lifetimes**) | Compile-time borrow checker (**explicit `'a` lifetimes**) | **Garbage Collector** (periodic pauses) | **Garbage Collector** (V8 / JSC) |
| **Incremental Check Speed** | **~0.2 s** (`blood check`, cached store) | 5 s – 45 s (`cargo check`) | ~1 s – 3 s (`go build`) | ~0.5 s – 4 s (`tsc --noEmit`) |
| **Unsafe Escape Hatch** | **Zero `unsafe`** in user code | `unsafe { ... }` blocks allowed | `unsafe` package available | Dynamic `any` / runtime coercion |
| **Error Handling** | Typed `fails { E }` + `?`/`??` (**no `.unwrap()`**) | `Result<T, E>` + `.unwrap()` panics | Multiple returns (`err != nil`) | `try/catch` exceptions + `undefined` |
| **Testing & Mocking** | Built-in `needs` / `provide` effects + property shrinking | External mock crates / traits | Interfaces + manual mocks | Jest/Vitest module mocking |
| **WebAssembly Size** | **25–27% smaller than Rust** (gzipped) | Small, requires `wasm-bindgen` glue | Large (~2 MB+ due to Go runtime) | N/A (runs as JS) |
| **AI Agent Tooling** | Native `blood map` & `blood show` CLI | Relies on LSP or full-file reads | Relies on `go doc` / full-file reads | Relies on `tsc` / full-file reads |

### The 5 Biggest Technical Differences Under the Hood

1. **Lifetimes vs. Escape Analysis (Blood vs. Rust):**
   In Rust, if a struct holds a reference, you must thread `<'a>` lifetime parameters through function signatures and trait bounds—one of the hardest things for both beginners and LLMs. Blood removes lifetime parameters entirely by restricting borrows to parameter modes (borrow, `mut`, `move`) and using compiler escape analysis + value semantics.
2. **No `unsafe` & No `.unwrap()` (Blood vs. Rust/C++):**
   Rust lets developers write `unsafe` blocks and `.unwrap()` calls that can panic in production. Blood enforces **zero `unsafe`** in standard user code and requires every declared failure (`fails { E }`) to be explicitly handled or propagated.
3. **Zero Garbage Collection (Blood vs. Go/TypeScript):**
   Go and TypeScript allocate objects on the heap and rely on a Garbage Collector to free them later, which introduces latency spikes and larger binary sizes. Blood frees memory deterministically at compile time and inlines strings/vectors `<= 23` bytes directly on the stack.
4. **Effect System vs. Dependency Injection (Blood vs. Go/TS):**
   Instead of passing interface structs around in Go or mocking modules in Vitest/Jest, Blood treats side effects (disk, network, clock, randomness) as first-class types (`needs { ... }`), resolved statically at compile time via `provide { ... }`.
5. **Store-Backed Compiler vs. File-Based Compilation (Blood vs. All Three):**
   Traditional compilers re-parse and type-check whole crates or modules when files change. Blood's cache tracks function-level signatures and call graphs, skipping both redundant type-checks and unaffected unit tests automatically.

---

## 7. Honest Reality Check: Should You Use Blood Today?

As exciting as Blood is, it's important to be realistic. Kit Langton and the Anomaly team put a clear warning right at the top of the GitHub README:

> *"Blood is early pre-alpha and will change a lot, with no backward compatibility before 1.0. The ownership checker has known gaps. The cryptography and TLS are unaudited. Do not use them in production."*

Here is the honest breakdown:
- **Syntax & APIs move fast:** Blood has shipped multiple `0.0.x` releases in a single week. Code you write today may need `blood rewrite` next week.
- **Small third-party ecosystem:** There is no giant `npm` or `crates.io` yet. You get great first-party libraries (`pkg/`), but if you need specialized SaaS SDKs, you'll have to build them yourself.
- **IDE extensions are young:** While Blood includes an LSP and editor setups for VS Code, Zed, Neovim, and Sublime Text, expect rough edges compared to mature Rust or TypeScript tooling.

**Verdict:**
- **Use Blood right now** if you want to experiment on weekends, benchmark AI coding agents (like OpenCode or Claude Code), or learn modern systems/WebAssembly concepts.
- **Wait for v1.0** before betting any production company service or sensitive security/crypto workload on it.

---

## Summary

Blood is one of the most interesting language experiments of late 2026 because it asks a fresh question: *What happens when you design a systems language from day one for 0.2-second feedback loops, zero-boilerplate testing, and AI-native symbol discovery?*

With a 30-second install command, zero garbage collection pauses, and Rust-beating WebAssembly sizes, it is well worth installing in a sandbox this week just to feel how fast `blood check` and `blood test` really are.

---

### Further Reading & Related Guides
- [AI Coding Agents in 2026: The Complete Developer Workflow](/blog/ai-coding-agents-2026-developer-workflow)
- [Model Context Protocol (MCP) in 2026: Build Your First TypeScript Server](/blog/mcp-model-context-protocol-typescript-server-guide)
- [Core Web Vitals in 2026: Complete Guide to INP, LCP & CLS](/blog/core-web-vitals-guide-2026-inp-lcp-cls)
- [WebGPU & On-Device AI in 2026: Running LLMs in the Browser](/blog/webgpu-on-device-ai-browser-llm-transformers-2026)
- [Local-First Web Development in 2026: SQLite in the Browser & OPFS](/blog/local-first-web-development-sqlite-wasm-opfs-2026)
- [Official Blood Website](https://blood-lang.org/) & [GitHub Repository](https://github.com/anomalyco/blood)
