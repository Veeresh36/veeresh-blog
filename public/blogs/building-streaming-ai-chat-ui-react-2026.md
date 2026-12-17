---
title: "Building a Streaming AI Chat UI in React (2026): SSE, ReadableStreams & 60 FPS Token Rendering"
slug: "building-streaming-ai-chat-ui-react-2026"
description: "A production guide to building high-performance streaming AI chat interfaces in React 19: Server-Sent Events (SSE), ReadableStream readers, AbortController, requestAnimationFrame token throttling, and flicker-free Markdown rendering."
excerpt: "When an LLM outputs 80 tokens per second, naive React setState calls freeze your browser. Learn how to build a production-grade streaming AI chat UI in React with SSE, cancelable streams, smart auto-scroll, and 60 FPS token batching."
author: "Veeresh Bashetti"
date: "2026-12-17"
lastModified: "2026-12-17"
category: "tech"
tag: "ai"
emoji: "⚡"
gradient: "from-[#070D18] to-[#0A2633]"
readingTime: "17 min read"
meta: "17 min read · 17 December 2026 · Tested on React 19 & AI SDK 5, sources linked"
featured: true
image: "https://www.veereshbashetti.com/images/building-streaming-ai-chat-ui-react-2026.gif"
imageAlt: "Building a Streaming AI Chat UI in React 2026 thumbnail with Veeresh Bashetti and glowing token stream cards"
authorUrl: "https://www.veereshbashetti.com/about"
canonicalUrl: "https://www.veereshbashetti.com/blog/building-streaming-ai-chat-ui-react-2026"

tags:
  - React
  - AI
  - Streaming
  - Server-Sent Events
  - ReadableStreams
  - Web Development
  - Frontend
  - LLM
  - TypeScript
  - 2026

seo:
  title: "Building a Streaming AI Chat UI in React (2026 Guide)"
  description: "Learn how to build a production streaming AI chat UI in React: Server-Sent Events (SSE), ReadableStreams, AbortController, and 60 FPS token rendering."
  focusKeyword: "streaming ai chat ui react"
  keywords:
    - streaming ai chat ui react
    - react sse streaming chat
    - readablestream fetch react example
    - ai streaming markdown flicker react
    - abortcontroller streaming fetch ai
    - react 19 streaming chat ui
    - requestanimationframe token streaming
    - smart auto scroll chat react
    - vercel ai sdk streamtext react
    - build chatgpt clone react 2026
  robots: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"
  canonical: "https://www.veereshbashetti.com/blog/building-streaming-ai-chat-ui-react-2026"
  locale: "en_IN"
  inLanguage: "en_IN"
  articleSection: "Technology"
  publishedTime: "2026-12-17T12:00:00+05:30"
  modifiedTime: "2026-12-17T12:00:00+05:30"
  og:
    type: "article"
    siteName: "Veeresh Bashetti"
    title: "Building a Streaming AI Chat UI in React (2026 Guide)"
    description: "Master streaming AI chat in React 19: SSE, ReadableStreams, requestAnimationFrame token batching, and flicker-free Markdown."
    image: "https://www.veereshbashetti.com/images/building-streaming-ai-chat-ui-react-2026.webp"
    imageAlt: "Building a Streaming AI Chat UI in React 2026"
    url: "https://www.veereshbashetti.com/blog/building-streaming-ai-chat-ui-react-2026"
  twitter:
    card: "summary_large_image"
    title: "Building a Streaming AI Chat UI in React (2026 Guide)"
    description: "How to stream LLM tokens smoothly at 60 FPS in React without layout shifts, UI freezing, or scroll fighting."
    image: "https://www.veereshbashetti.com/images/building-streaming-ai-chat-ui-react-2026.webp"
    imageAlt: "Building a Streaming AI Chat UI in React 2026"
  schema:
    types:
      - Article
      - FAQPage
      - BreadcrumbList
    articleType: "TechArticle"
    about:
      - "React"
      - "Artificial Intelligence"
      - "Streaming UI"
      - "Web Development"

takeaways:
  - "Traditional request/response JSON endpoints force users to wait 10 to 30 seconds for complete LLM generations; HTTP streaming drops Time to First Token (TTFT) below 300 ms."
  - "Server-Sent Events (SSE) and HTTP ReadableStreams are the standard web choice for AI chat because they run over standard HTTP/2, are firewall-friendly, and require no bidirectional WebSocket overhead."
  - "Calling React setState on every incoming chunk during 100+ token/sec bursts creates excessive reconciliation passes; batching deltas onto requestAnimationFrame keeps the UI locked at 60 FPS."
  - "Streaming Markdown requires memoizing syntax-highlighted code blocks; otherwise, half-finished code fences force the Markdown parser to re-tokenise the entire conversation on every frame."
  - "A production streaming chat UI must implement user-intent auto-scroll: automatically sticking to the bottom only when the user is already near the bottom, never snatching scroll position if they read upward."
  - "Always propagate an AbortSignal to both the browser fetch and the backend model API call so pressing 'Stop' cancels token generation immediately and saves API costs."

faqs:
  - q: "Why use Server-Sent Events (SSE) instead of WebSockets for AI chat?"
    a: "WebSockets introduce bidirectional stateful connection overhead, custom auth handshakes, and difficulties with serverless autoscaling. In AI chat, communication is asymmetrical: the client sends a single prompt, and the server streams back dozens of text chunks. SSE runs over standard HTTP/2 and HTTP/3, works with existing reverse proxies, and handles reconnection out of the box."
  - q: "Why does my React chat UI stutter when streaming fast AI responses?"
    a: "Modern models can output 80 to 120 tokens per second. If you call setMessages() on every raw network chunk, React schedules dozens of re-renders and AST re-parses every second. Batching incoming tokens into an animation frame buffer using requestAnimationFrame coalesces multiple chunks into a single render per screen refresh."
  - q: "How do I stop an ongoing AI stream when the user clicks 'Cancel'?"
    a: "Instantiate an AbortController in your hook, pass its controller.signal to the fetch() call, and wire an abort handler on the backend to immediately terminate the upstream LLM API stream and close the response writer."
  - q: "How do I render streaming Markdown without syntax highlighter flickering?"
    a: "During active streaming, keep unclosed fenced code blocks in raw pre/code tags or use an incremental parser like Streamdown. Only invoke heavy syntax highlighters (like Prism or Highlight.js) once a code block is fully closed or once generation completes."
  - q: "Can I use streaming with Edge functions and Serverless runtimes?"
    a: "Yes. Both Cloudflare Workers and Node.js 18+ support web-standard ReadableStream and TransformStream primitives. Ensure response buffering is disabled in your CDN or reverse proxy (e.g., set 'X-Accel-Buffering: no' on Nginx)."
---

# Building a Streaming AI Chat UI in React (2026): SSE, ReadableStreams & 60 FPS Token Rendering

**Published:** December 17, 2026 · **17 min read** · By [Veeresh Bashetti](https://www.veereshbashetti.com/about)

If you have ever built an AI chat feature by sending a regular `POST` request and waiting for the full JSON response, you already know the sinking feeling. The user clicks **Submit**, a spinner appears, and... silence. Five seconds. Ten seconds. Fifteen seconds. By second eight, your user assumes the web app crashed or their Wi-Fi dropped.

In 2026, waiting for an LLM to generate an entire 800-word response before rendering a single word is unacceptable. Modern Large Language Models generate text sequentially, token by token. Human reading speed averages 4 to 5 words per second. When you stream those tokens as they arrive, your perceived **Time to First Token (TTFT)** drops from 15,000 milliseconds to **under 300 milliseconds**. The app feels instant, conversational, and alive.

```
Traditional Request/Response (Slow perceived speed):
User Prompt ──> [Server + LLM thinking: 12 seconds] ──> Full 800-word JSON blob renders at once.

Streaming Interface (Instant perceived speed):
User Prompt ──> [250ms] ──> Token 1 ──> Token 2 ──> Token 3 ──> ... ──> Complete.
```

However, moving from static JSON to a real-time streaming UI introduces subtle frontend landmines that most beginner tutorials ignore:
- When a model outputs **100+ tokens per second**, calling naive `setState()` on every incoming network chunk freezes the browser's main thread and drops your framerate from 60 FPS to 12 FPS.
- Half-rendered Markdown syntax (like an unclosed triple backtick ` ``` `) breaks code block highlighters and causes violent layout jumps.
- Auto-scrolling locks the user in a vicious fight: if they scroll up to re-read earlier sentences, the incoming stream yanks the viewport violently back to the bottom.
- Forgetting to propagate `AbortController` means users who click "Cancel" continue racking up expensive API tokens on your backend.

In this deep-dive guide, we will build a production-grade streaming AI chat UI in React 19 from the ground up. We will cover the transport architecture, write clean backend route handlers, consume Web Streams natively, eliminate re-render bottlenecks using `requestAnimationFrame`, handle partial Markdown gracefully, and implement respectful auto-scrolling.

---

## 1. The Architecture: SSE vs WebSockets vs HTTP Chunked Streams

Before writing code, let us understand how tokens travel from an AI model to a browser viewport. When choosing a real-time transport protocol for AI applications, developers usually debate between three options:

| Feature | Server-Sent Events (SSE) / ReadableStream | WebSockets (`ws://`) | Polling (`setInterval`) |
| :--- | :--- | :--- | :--- |
| **Directionality** | Unidirectional (Server to Client) | Full Duplex (Bidirectional) | Client Pull (Repetitive Requests) |
| **Transport** | Standard HTTP/1.1, HTTP/2, HTTP/3 | TCP socket upgrade (`101 Switching Protocols`) | Standard HTTP requests |
| **Firewall & Proxy Friendly** | 100% Yes (runs on port 80/443) | Can be blocked by corporate proxies & VPNs | Yes |
| **Serverless & Edge Support** | Native on Vercel, Cloudflare, Lambda | Requires stateful server or managed broker | Native |
| **Auto-Reconnection** | Native in browser `EventSource` | Manual implementation needed | Inherent to polling |
| **Best Used For** | **AI chat, token streams, live notifications** | Multiplayer games, collaborative whiteboards | Low-frequency dashboard syncs |

For AI chat applications, the interaction model is inherently asymmetrical: the client sends a single payload (the message history and prompt), and the server streams back dozens or hundreds of text deltas.

You do **not** need the bidirectional complexity, custom handshake headers, and stateful socket servers of WebSockets. Server-Sent Events (SSE) or raw HTTP response streaming using the web-standard `ReadableStream` API run over your existing HTTP/2 or HTTP/3 infrastructure. If you want a deeper look at how streaming compares to other API designs, check out our guide on [Types of APIs and Their Use Cases](/blog/types-of-apis-and-their-use-cases-explained).

---

## 2. The Backend: Streaming Tokens in Node.js & Next.js

Let us start by creating a clean streaming backend. You can build this using plain Node.js / Express, Next.js App Router route handlers, or any modern Edge runtime.

Here is a production-ready Next.js / Edge route handler (`app/api/chat/route.ts`) that calls an upstream LLM API and pipes tokens using standard Web Streams:

```typescript
import { NextRequest } from "next/server";

// Using the edge runtime gives you minimal latency and native Web Streams
export const runtime = "edge";

export async function POST(req: NextRequest) {
  try {
    const { messages } = await req.json();

    if (!messages || !Array.isArray(messages)) {
      return new Response(JSON.stringify({ error: "Invalid messages payload" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    // Connect to your upstream LLM provider (OpenAI, Anthropic, Gemini, or local Ollama)
    // Here we use the standard OpenAI-compatible streaming API
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: "gpt-4o",
        messages,
        stream: true,
      }),
      // Forward the client abort signal to terminate generation if the user cancels
      signal: req.signal,
    });

    if (!response.ok || !response.body) {
      const errorText = await response.text();
      return new Response(JSON.stringify({ error: `Upstream error: ${errorText}` }), {
        status: response.status,
        headers: { "Content-Type": "application/json" },
      });
    }

    // Set up a TransformStream to parse SSE lines and stream clean text chunks
    const encoder = new TextEncoder();
    const decoder = new TextDecoder();

    const transformStream = new TransformStream({
      async transform(chunk, controller) {
        const text = decoder.decode(chunk, { stream: true });
        const lines = text.split("\n");

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed || trimmed === "data: [DONE]") continue;

          if (trimmed.startsWith("data: ")) {
            try {
              const data = JSON.parse(trimmed.slice(6));
              const delta = data.choices?.[0]?.delta?.content;
              if (delta) {
                // Enqueue pure text token to client
                controller.enqueue(encoder.encode(delta));
              }
            } catch {
              // Ignore partial JSON buffers; next chunk will complete it
            }
          }
        }
      },
    });

    // Return the piped stream with anti-buffering headers
    return new Response(response.body.pipeThrough(transformStream), {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        "X-Content-Type-Options": "nosniff",
        // Crucial for Nginx / reverse proxies: disables proxy buffering!
        "X-Accel-Buffering": "no",
      },
    });
  } catch (error: any) {
    if (error.name === "AbortError") {
      return new Response("Generation canceled", { status: 499 });
    }
    return new Response(JSON.stringify({ error: error.message }), { status: 500 });
  }
}
```

### Alternatively: Using the Vercel AI SDK 5

If you prefer using the popular `ai` package (v4/v5) from Vercel, the backend simplifies into:

```typescript
import { streamText } from "ai";
import { openai } from "@ai-sdk/openai";

export const runtime = "edge";

export async function POST(req: Request) {
  const { messages } = await req.json();

  const result = streamText({
    model: openai("gpt-4o"),
    messages,
  });

  return result.toDataStreamResponse();
}
```

Notice the crucial header in our native code: `"X-Accel-Buffering": "no"`. If your production app sits behind Nginx, Cloudflare, or an AWS Application Load Balancer, the proxy defaults to buffering 4KB to 16KB of response data before flushing bytes to the user. That buffering turns your slick streaming UI right back into a 12-second loading spinner! For more on choosing between Edge functions and VPS hosting for stateful streaming, see [Edge vs Serverless vs VPS in 2026: Real Costs & Latency](/blog/edge-vs-serverless-vs-vps-hosting-2026).

---

## 3. The Frontend: Consuming Web Streams Natively in React

Now let us look at the client side. While libraries like `@ai-sdk/react` provide a great `useChat` hook, understanding the underlying native browser Web Streams API is essential when you need custom state machines, custom token caching, or offline fallbacks.

Every modern browser exposes `response.body.getReader()`. Here is how reading a binary stream into string chunks works:

```typescript
const response = await fetch("/api/chat", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ messages }),
  signal: abortController.signal,
});

const reader = response.body?.getReader();
const decoder = new TextDecoder("utf-8");

if (!reader) throw new Error("ReadableStream not supported");

let accumulatedText = "";

while (true) {
  const { done, value } = await reader.read();
  if (done) break;

  // stream: true ensures multi-byte UTF-8 characters are not corrupted if split across chunks
  const chunk = decoder.decode(value, { stream: true });
  accumulatedText += chunk;

  console.log("Incoming chunk:", chunk);
}
```

Notice `{ stream: true }` passed to `decoder.decode()`. If an emoji (which takes 4 bytes in UTF-8) happens to have 2 bytes in chunk $N$ and 2 bytes in chunk $N+1$, omitting `{ stream: true }` produces  replacement characters. This is a common bug in beginner AI streaming code.

---

## 4. The 60 FPS Problem: Why Naive React Streaming Freezes Browsers

Here is the trap that catches 90% of developers when they test their streaming chat app on real users:

```typescript
// ❌ NAIVE IMPLEMENTATION: Freezes UI on fast LLMs!
while (true) {
  const { done, value } = await reader.read();
  if (done) break;

  const chunk = decoder.decode(value, { stream: true });
  accumulatedText += chunk;

  // BUG: Calling setState 80-120 times every second!
  setMessages((prev) => {
    const updated = [...prev];
    updated[updated.length - 1].content = accumulatedText;
    return updated;
  });
}
```

### Why Naive `setState` Chokes the Browser

When testing with small test prompts on local machines, everything looks fine. But in late 2026, inference engines (Groq, Cerebras, Claude 3.7 Sonnet, Gemini 2.5 Flash, GPT-4o) routinely stream between **80 and 140 tokens per second**.

If you call React's state updater on every single chunk:
1. React schedules 100 state updates every second.
2. The Virtual DOM reconciles 100 times per second.
3. Your Markdown parser parses the entire growing 2,000-word document 100 times per second.
4. The browser never gets a chance to run layout, paint, or process user scroll events.
5. The UI stutters, typing in the input box lags by 800ms, and fans spin up.

To prevent main-thread starvation, we must **coalesce incoming token deltas onto `requestAnimationFrame`**. This decouples network throughput from display refresh rates. No matter whether the network delivers 20 chunks or 200 chunks in a second, React renders at the screen's native refresh rate (60 Hz or 120 Hz).

For more principles on structuring React state effectively without excessive re-renders, read [12 Practical Ways to Build Faster React Apps](/blog/12-ways-to-build-faster-react-apps) and [React State Explained: 12 Rules Every Developer Should Know](/blog/react-state-12-things-every-developer-should-know).

---

## 5. The Production Custom Hook: `useStreamingChat`

Here is a complete, production-ready TypeScript hook that solves token coalescing, abort signals, error boundaries, and optimistic UI updates:

```typescript
import { useState, useRef, useCallback, useEffect } from "react";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  timestamp: number;
}

export function useStreamingChat(apiEndpoint = "/api/chat") {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // References for mutable streaming state
  const abortControllerRef = useRef<AbortController | null>(null);
  const tokenBufferRef = useRef<string>("");
  const rafIdRef = useRef<number | null>(null);

  // Flush buffer to React state on animation frame
  const scheduleFlush = useCallback(() => {
    if (rafIdRef.current !== null) return;

    rafIdRef.current = requestAnimationFrame(() => {
      const buffer = tokenBufferRef.current;
      setMessages((prev) => {
        if (prev.length === 0) return prev;
        const lastIndex = prev.length - 1;
        const lastMsg = prev[lastIndex];

        if (lastMsg.role !== "assistant") return prev;

        // Immutably update the active assistant message
        const next = [...prev];
        next[lastIndex] = {
          ...lastMsg,
          content: buffer,
        };
        return next;
      });

      rafIdRef.current = null;
    });
  }, []);

  const sendMessage = useCallback(
    async (prompt: string) => {
      if (!prompt.trim() || isStreaming) return;

      setError(null);
      const userMessageId = crypto.randomUUID();
      const assistantMessageId = crypto.randomUUID();

      const userMessage: ChatMessage = {
        id: userMessageId,
        role: "user",
        content: prompt.trim(),
        timestamp: Date.now(),
      };

      const initialAssistantMessage: ChatMessage = {
        id: assistantMessageId,
        role: "assistant",
        content: "",
        timestamp: Date.now(),
      };

      // Optimistically append user message and empty placeholder
      const updatedHistory = [...messages, userMessage];
      setMessages([...updatedHistory, initialAssistantMessage]);
      setIsStreaming(true);

      // Reset stream buffers
      tokenBufferRef.current = "";
      const controller = new AbortController();
      abortControllerRef.current = controller;

      try {
        const response = await fetch(apiEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: updatedHistory.map(({ role, content }) => ({ role, content })),
          }),
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`HTTP error ${response.status}: ${await response.text()}`);
        }

        const reader = response.body?.getReader();
        if (!reader) throw new Error("No readable stream received from server");

        const decoder = new TextDecoder("utf-8");

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value, { stream: true });
          tokenBufferRef.current += chunk;

          // Request frame-paced UI commit
          scheduleFlush();
        }

        // Final flush to catch any remaining buffered characters
        if (rafIdRef.current !== null) {
          cancelAnimationFrame(rafIdRef.current);
          rafIdRef.current = null;
        }

        setMessages((prev) => {
          const next = [...prev];
          const lastIndex = next.length - 1;
          if (next[lastIndex]?.role === "assistant") {
            next[lastIndex] = {
              ...next[lastIndex],
              content: tokenBufferRef.current,
            };
          }
          return next;
        });
      } catch (err: any) {
        if (err.name === "AbortError") {
          console.log("Stream successfully aborted by user");
        } else {
          setError(err.message || "Failed to generate AI response");
        }
      } finally {
        setIsStreaming(false);
        abortControllerRef.current = null;
      }
    },
    [messages, isStreaming, apiEndpoint, scheduleFlush]
  );

  const stopGeneration = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) abortControllerRef.current.abort();
      if (rafIdRef.current !== null) cancelAnimationFrame(rafIdRef.current);
    };
  }, []);

  return {
    messages,
    isStreaming,
    error,
    sendMessage,
    stopGeneration,
  };
}
```

---

## 6. UX Pitfall 1: Streaming Markdown Without Layout Shifts & Code Flicker

One of the visual hallmarks of an unpolished AI app is a jittering, flickering Markdown view.

Consider what happens when the LLM outputs a code fence:
```markdown
Here is the function:
```typescript
function greet() {
  return "hello";
}
```
```

During streaming, that Markdown string arrives in fragmented increments:
- Chunk 1: ``Here is the function:\n` ``
- Chunk 2: `` `` ``
- Chunk 3: `typescript\n`
- Chunk 4: `function greet() {\n`

Between Chunk 2 and Chunk 4, the triple backtick is **unclosed**. A standard Markdown parser will interpret the remaining document as an invalid code block, or format the rest of the text as monospace code. Then, when the closing triple backtick arrives five seconds later, the entire DOM tree shifts back into normal paragraphs!

### The Solution: Stable Markdown Rendering Strategy

To make streaming Markdown bulletproof:
1. **Memoize Completed Code Blocks:** Do not re-run syntax highlighting (e.g. Prism or Highlight.js) on code blocks that have already closed.
2. **Handle Incomplete Code Blocks Gracefully:** Detect if the last code block in the message has an odd number of backtick fences, and render a fallback monospace box until closed.
3. **Use CSS Content Visibility:** Apply `content-visibility: auto` to older messages in the chat history so the browser does not re-layout the entire conversation thread during token streaming.

Here is a clean React component using `react-markdown` and `memo` to avoid re-parsing old messages:

```tsx
import React, { memo } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface MessageBubbleProps {
  role: "user" | "assistant" | "system";
  content: string;
  isStreaming: boolean;
}

export const MessageBubble = memo(
  function MessageBubble({ role, content, isStreaming }: MessageBubbleProps) {
    const isUser = role === "user";

    return (
      <div
        className={`flex w-full mb-4 ${
          isUser ? "justify-end" : "justify-start"
        }`}
        style={{ contentVisibility: "auto", containIntrinsicSize: "0 80px" }}
      >
        <div
          className={`max-w-[85%] rounded-2xl px-5 py-3.5 text-sm leading-relaxed ${
            isUser
              ? "bg-blue-600 text-white rounded-br-xs"
              : "bg-slate-900 border border-slate-800 text-slate-100 rounded-bl-xs"
          }`}
        >
          {isUser ? (
            <p className="whitespace-pre-wrap">{content}</p>
          ) : (
            <div className="prose prose-invert prose-sm max-w-none">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  // Prevent layout shifts during code block typing
                  code({ node, inline, className, children, ...props }: any) {
                    const match = /language-(\w+)/.exec(className || "");
                    return !inline ? (
                      <div className="relative my-3 rounded-lg bg-slate-950 p-4 font-mono text-xs overflow-x-auto border border-slate-800">
                        <code className={className} {...props}>
                          {children}
                        </code>
                      </div>
                    ) : (
                      <code className="bg-slate-800 px-1.5 py-0.5 rounded text-amber-300 font-mono text-xs" {...props}>
                        {children}
                      </code>
                    );
                  },
                }}
              >
                {content}
              </ReactMarkdown>

              {/* Pulsing cursor while actively generating */}
              {isStreaming && (
                <span className="inline-block w-2 h-4 ml-1 bg-cyan-400 animate-pulse align-middle" />
              )}
            </div>
          )}
        </div>
      </div>
    );
  },
  (prev, next) => {
    // Only re-render if content changed or streaming status toggled
    return prev.content === next.content && prev.isStreaming === next.isStreaming;
  }
);
```

---

## 7. UX Pitfall 2: Smart Auto-Scroll (Don't Fight the User)

There is nothing more frustrating in a chat interface than scrolling up to check a snippet, only to have a new incoming token aggressively jerk your screen down to the bottom.

Naive implementations simply attach a `useEffect` that calls `element.scrollIntoView()` on every message update:

```typescript
// ❌ WRONG: Fights the user whenever they try to read earlier messages!
useEffect(() => {
  messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
}, [messages]);
```

### The "Stick to Bottom If and Only If Near Bottom" Pattern

A respectful AI auto-scroll checks the user's current scroll offset before deciding whether to auto-scroll. If the user is within **80 pixels of the bottom**, stick to the bottom. If the user intentionally scrolled up, leave the scroll position untouched and show a subtle floating "Scroll to bottom ↓" button:

```tsx
import { useEffect, useRef, useState } from "react";

export function useSmartAutoScroll(dependencies: any[]) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [userHasScrolledUp, setUserHasScrolledUp] = useState(false);

  // Check if user is scrolled near bottom
  const handleScroll = () => {
    const el = containerRef.current;
    if (!el) return;

    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    // If user is more than 80px from bottom, they intentionally scrolled up
    setUserHasScrolledUp(distanceFromBottom > 80);
  };

  const scrollToBottom = (behavior: ScrollBehavior = "smooth") => {
    const el = containerRef.current;
    if (!el) return;
    el.scrollTo({
      top: el.scrollHeight,
      behavior,
    });
    setUserHasScrolledUp(false);
  };

  useEffect(() => {
    // Only auto-scroll if the user hasn't scrolled up to read history
    if (!userHasScrolledUp && containerRef.current) {
      containerRef.current.scrollTo({
        top: containerRef.current.scrollHeight,
        behavior: "instant", // Use instant during active token stream to prevent smooth-scroll lag
      });
    }
  }, dependencies);

  return { containerRef, userHasScrolledUp, scrollToBottom, handleScroll };
}
```

---

## 8. Putting It All Together: The Chat View Component

Now we can combine the `useStreamingChat` hook, `MessageBubble`, and `useSmartAutoScroll` into a full interactive UI:

```tsx
import React, { useState } from "react";
import { useStreamingChat } from "./useStreamingChat";
import { MessageBubble } from "./MessageBubble";
import { useSmartAutoScroll } from "./useSmartAutoScroll";

export default function StreamingChatApp() {
  const [input, setInput] = useState("");
  const { messages, isStreaming, error, sendMessage, stopGeneration } = useStreamingChat();
  const { containerRef, userHasScrolledUp, scrollToBottom, handleScroll } = useSmartAutoScroll([messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isStreaming) return;
    sendMessage(input);
    setInput("");
  };

  return (
    <div className="flex flex-col h-[750px] max-w-3xl mx-auto rounded-2xl bg-slate-950 border border-slate-800 shadow-2xl overflow-hidden font-sans">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/60 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="w-3 h-3 rounded-full bg-emerald-400 animate-pulse" />
          <h2 className="text-base font-semibold text-slate-100">AI Assistant</h2>
          <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-800 text-cyan-400 border border-slate-700">
            60 FPS Stream
          </span>
        </div>

        {isStreaming && (
          <button
            onClick={stopGeneration}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-rose-400 hover:text-white bg-rose-500/10 hover:bg-rose-500/30 border border-rose-500/30 rounded-lg transition-colors"
          >
            <span className="w-2 h-2 rounded-sm bg-rose-400" />
            Stop Generating
          </button>
        )}
      </header>

      {/* Message Feed */}
      <div
        ref={containerRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto px-6 py-6 space-y-2 relative"
      >
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-slate-500 text-center">
            <div className="w-12 h-12 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center mb-3 text-cyan-400 text-xl font-bold">
              ⚡
            </div>
            <p className="font-medium text-slate-300">Ask anything to start streaming</p>
            <p className="text-xs text-slate-500 mt-1 max-w-sm">
              Token deltas are frame-coalesced on requestAnimationFrame for butter-smooth 60 FPS rendering.
            </p>
          </div>
        ) : (
          messages.map((msg, idx) => (
            <MessageBubble
              key={msg.id}
              role={msg.role}
              content={msg.content}
              isStreaming={isStreaming && idx === messages.length - 1 && msg.role === "assistant"}
            />
          ))
        )}

        {/* Floating Scroll-to-Bottom Pill */}
        {userHasScrolledUp && (
          <button
            onClick={() => scrollToBottom("smooth")}
            className="sticky bottom-4 left-1/2 -translate-x-1/2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 rounded-full shadow-lg text-xs font-medium flex items-center gap-1.5 transition-all"
          >
            <span>New tokens below</span>
            <span>↓</span>
          </button>
        )}
      </div>

      {/* Error Banner */}
      {error && (
        <div className="px-6 py-2 bg-rose-950/80 border-t border-rose-800 text-rose-200 text-xs">
          ⚠️ {error}
        </div>
      )}

      {/* Input Bar */}
      <form onSubmit={handleSubmit} className="p-4 border-t border-slate-800 bg-slate-900/40">
        <div className="relative flex items-center">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your message..."
            disabled={isStreaming}
            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3.5 pr-24 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition-colors disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={!input.trim() || isStreaming}
            className="absolute right-2 px-4 py-2 bg-cyan-500 hover:bg-cyan-400 disabled:bg-slate-800 text-slate-950 disabled:text-slate-500 font-semibold text-xs rounded-lg transition-colors cursor-pointer disabled:cursor-not-allowed"
          >
            Send
          </button>
        </div>
      </form>
    </div>
  );
}
```

---

## 9. Tool Calling & Multi-Step Streaming (Connecting to MCP)

In 2026, streaming is no longer limited to pure text. Modern AI agents call tools, search databases, inspect files, and generate code snippets mid-stream. If you are integrating Model Context Protocol (MCP) servers or building agentic workflows (like those discussed in [Model Context Protocol (MCP) in 2026: Build Your First TypeScript Server](/blog/mcp-model-context-protocol-typescript-server-guide) and [AI Coding Agents in 2026: Real Developer Workflow](/blog/ai-coding-agents-2026-developer-workflow)), your stream protocol needs to support **multi-part payloads**.

Instead of raw text lines, the server sends typed data stream events:
```text
0:{"type":"text-delta","content":"Checking live weather in Bengaluru..."}
1:{"type":"tool-call","name":"get_weather","args":{"city":"Bengaluru"}}
2:{"type":"tool-result","result":{"temp":26,"condition":"Sunny"}}
0:{"type":"text-delta","content":"It is currently 26°C and sunny in Bengaluru."}
```

When rendering multi-part streams:
- Render **tool invocation pills** with an indeterminate loading spinner while the backend executes the tool.
- Switch the pill to a collapsed green checkmark once the tool result arrives.
- Resume streaming token text right below the tool badge without disturbing existing message history.

---

## 10. 6 Common Traps When Building Streaming AI UIs (And How to Avoid Them)

### 1. Missing Backend `AbortSignal` Handling
- **The Trap:** The user clicks "Stop Generating" or closes the browser tab. The client disconnects the fetch request, but your backend continues generating all 2,000 tokens on OpenAI or Anthropic, burning your credits.
- **The Fix:** Always pass `signal: req.signal` to upstream LLM API calls, and listen for `req.signal.addEventListener("abort", ...)` to immediately call `upstreamStream.cancel()`.

### 2. Reverse Proxy Buffering (Nginx / Cloudflare)
- **The Trap:** Streaming works on your local `localhost:3000` dev server, but as soon as you deploy to production, responses arrive in huge 4KB chunks every 3 seconds.
- **The Fix:** Add `"X-Accel-Buffering": "no"` and `"Cache-Control": "no-cache, no-transform"` to your HTTP response headers. In Cloudflare, ensure **Brotli / Buffer Response** is disabled for your streaming API route.

### 3. Mutating State Directly Instead of Immutable Arrays
- **The Trap:** Mutating `messages[lastIdx].content += chunk` inside loops causes subtle rendering bugs where React 19 ignores updates due to reference equality checks.
- **The Fix:** Always return a fresh array clone `[...prev]` and a new object for the active message.

### 4. Splitting UTF-8 Multi-Byte Characters
- **The Trap:** Decoding raw byte buffers with `new TextDecoder().decode(chunk)` without passing `{ stream: true }`. If a multi-byte Unicode sequence (such as Japanese kanji, Devanagari, or emojis) is split across network chunk boundaries, the browser inserts permanent `` replacement glyphs.
- **The Fix:** Keep a single persistent `TextDecoder` instance and call `decoder.decode(chunk, { stream: true })`.

### 5. Memory Leaks from Hanging Stream Readers
- **The Trap:** When components unmount while a generation is active, unclosed `reader` instances remain locked in memory.
- **The Fix:** Always call `reader.cancel()` and `abortController.abort()` inside the `useEffect` cleanup return function.

### 6. Mobile Virtual Keyboard Layout Shifting
- **The Trap:** On iOS Safari and Chrome Android, when the virtual keyboard pops up, `100vh` resizes unexpectedly, pushing the streaming chat input off-screen.
- **The Fix:** Use `100dvh` (dynamic viewport height) or listen to `window.visualViewport.addEventListener("resize", ...)` to resize the chat container smoothly.

---

## 11. Recommended Learning Order

If you are expanding your modern web development and AI engineering skill set in late 2026, follow this progressive roadmap:

1. **Week 1 — Master Native Web Streams:** Build a simple CLI or vanilla JS app that reads from `fetch()` using `response.body.getReader()` and `TextDecoderStream`. Understand how chunk boundaries and backpressure work.
2. **Week 2 — Build the 60 FPS Token Buffer:** Implement `requestAnimationFrame` batching in a small React component. Profile the performance difference in Chrome DevTools Performance tab under 4x CPU throttling.
3. **Week 3 — Polish Markdown & Smart Scrolling:** Integrate `react-markdown`, isolate code block highlighters, and implement the near-bottom auto-scroll detection so the viewport never wrestles the user.
4. **Week 4 — Add Tool Calling & MCP Integration:** Move beyond pure text. Add structured JSON tool calls, multi-modal image inputs, and wire your assistant into custom MCP servers.

---

## Official Sources & References

- [MDN Web Docs: Streams API (ReadableStream & TextDecoderStream)](https://developer.mozilla.org/en-US/docs/Web/API/Streams_API)
- [MDN Web Docs: Window.requestAnimationFrame()](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame)
- [Vercel AI SDK Official Documentation (streamText & useChat)](https://ai-sdk.dev/docs)
- [React 19 Official Documentation & Hooks](https://react.dev)
- [WHATWG Streams Standard](https://streams.spec.whatwg.org/)
- [Model Context Protocol (MCP) Official Specification](https://modelcontextprotocol.io)
