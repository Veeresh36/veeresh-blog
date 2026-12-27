import { useState, useEffect, useMemo } from "react";

const RUNNABLE_LANGS = new Set(["html", "htm", "svg", "js", "javascript", "css", "json"]);

function extractText(node) {
  if (node === null || node === undefined) return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(extractText).join("");
  if (node?.props?.children !== undefined) return extractText(node.props.children);
  return "";
}

function buildHtmlPreview(code, lang, dark) {
  const bg = dark ? "#161513" : "#FFFFFF";
  const fg = dark ? "#FAF8F4" : "#1A1612";
  if (lang === "css") {
    return `<!doctype html><html><head><style>
      body{margin:0;padding:18px;font-family:system-ui,sans-serif;background:${bg};color:${fg};}
      .demo-card{padding:16px;border-radius:12px;border:1px solid rgba(128,128,128,0.25);}
      button{padding:8px 16px;border-radius:8px;border:none;background:#E60023;color:#fff;font-weight:600;cursor:pointer;}
      ${code}
    </style></head><body><div class="demo-card"><h3>Live CSS Preview</h3><p>Sample paragraph styled with your CSS rules.</p><button>Action Button</button></div></body></html>`;
  }
  return `<!doctype html><html><head><style>
    body{margin:0;padding:16px;font-family:system-ui,sans-serif;background:${bg};color:${fg};}
  </style></head><body>${code}</body></html>`;
}

function buildJsRunner(code, runId) {
  if (/^\s*(import|export)\s+/m.test(code)) {
    return `<!doctype html><html><body><script>
      parent.postMessage({
        source: 'veeresh-code-runner',
        runId: '${runId}',
        logs: [{ type: 'warn', text: 'ES module snippet with external imports — copy into your app to run.' }]
      }, '*');
    </script></body></html>`;
  }
  const safeCode = code.replace(/<\/script>/gi, "<\\/script>");
  return `<!doctype html><html><body><script>
    (function(){
      const logs = [];
      const send = (type, args) => {
        const text = args.map(a => {
          try { return typeof a === 'object' ? JSON.stringify(a, null, 2) : String(a); }
          catch { return String(a); }
        }).join(' ');
        logs.push({ type, text });
      };
      console.log = (...a) => send('log', a);
      console.warn = (...a) => send('warn', a);
      console.error = (...a) => send('error', a);
      try {
        const res = (function(){ ${safeCode} })();
        if (res !== undefined) send('result', [res]);
      } catch (err) {
        send('error', [err && err.message ? err.message : String(err)]);
      }
      parent.postMessage({ source: 'veeresh-code-runner', runId: '${runId}', logs }, '*');
    })();
  </script></body></html>`;
}

export default function InteractiveCodeBlock({ children, dark }) {
  const codeChild = Array.isArray(children) ? children[0] : children;
  const className = codeChild?.props?.className || "";
  const langMatch = className.match(/language-([\w-]+)/);
  const lang = (langMatch ? langMatch[1] : "code").toLowerCase();
  const rawCode = useMemo(() => extractText(children).replace(/\n$/, ""), [children]);
  const isRunnable = RUNNABLE_LANGS.has(lang);

  const [view, setView] = useState("code"); // "code" | "split" | "output"
  const [wrap, setWrap] = useState(false);
  const [copied, setCopied] = useState(false);
  const [runNonce, setRunNonce] = useState(0);
  const [jsLogs, setJsLogs] = useState([]);

  const runId = useMemo(() => `${lang}-${rawCode.length}-${runNonce}`, [lang, rawCode.length, runNonce]);

  useEffect(() => {
    if (view === "code" || (lang !== "js" && lang !== "javascript")) return;
    const onMsg = (e) => {
      if (e.data?.source === "veeresh-code-runner" && e.data?.runId === runId) {
        setJsLogs(e.data.logs || []);
      }
    };
    window.addEventListener("message", onMsg);
    return () => window.removeEventListener("message", onMsg);
  }, [view, lang, runId]);

  const jsonFormatted = useMemo(() => {
    if (lang !== "json") return null;
    try {
      const parsed = JSON.parse(rawCode);
      const keys = Array.isArray(parsed) ? `${parsed.length} items` : `${Object.keys(parsed).length} keys`;
      return { ok: true, pretty: JSON.stringify(parsed, null, 2), meta: keys };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  }, [lang, rawCode]);

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(rawCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch { /* ignore */ }
  };

  const border = dark ? "rgba(255,255,255,0.10)" : "#2D2722";
  const headerBg = "#14110F";
  const codeBg = "#1A1612";
  const outBg = dark ? "#161513" : "#FFFFFF";
  const outFg = dark ? "#FAF8F4" : "#1A1612";

  const renderOutput = () => {
    if (lang === "html" || lang === "htm" || lang === "svg" || lang === "css") {
      return (
        <div className="p-3" style={{ background: outBg }}>
          <div className="text-[0.68rem] font-bold uppercase tracking-wider mb-2 opacity-60" style={{ color: outFg }}>
            Live {lang.toUpperCase()} Output
          </div>
          <iframe
            key={runId}
            title={`Output ${lang}`}
            sandbox="allow-scripts"
            srcDoc={buildHtmlPreview(rawCode, lang, dark)}
            style={{ width: "100%", minHeight: "170px", border: `1px solid ${dark ? "rgba(255,255,255,0.1)" : "#E4DDD4"}`, borderRadius: "10px", background: outBg }}
          />
        </div>
      );
    }
    if (lang === "js" || lang === "javascript") {
      return (
        <div className="p-4" style={{ background: "#12100E", color: "#FAF8F4", fontFamily: "'Fira Code', monospace", fontSize: "0.82rem" }}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-[0.68rem] font-bold uppercase tracking-wider" style={{ color: "#7BD8A0" }}>● Console Output</span>
            <button
              onClick={() => { setJsLogs([]); setRunNonce(n => n + 1); }}
              className="text-[0.7rem] px-2 py-0.5 rounded border hover:opacity-80"
              style={{ borderColor: "rgba(255,255,255,0.16)", color: "#FAF8F4" }}>
              ↻ Re-run
            </button>
          </div>
          <iframe
            key={runId}
            title="JS Sandbox"
            sandbox="allow-scripts"
            srcDoc={buildJsRunner(rawCode, runId)}
            style={{ display: "none" }}
          />
          {jsLogs.length === 0 ? (
            <div className="opacity-55 italic">No console output (add console.log(...) to inspect values).</div>
          ) : (
            <div className="space-y-1">
              {jsLogs.map((entry, idx) => (
                <div key={idx} style={{
                  color: entry.type === "error" ? "#FF7B7B" : entry.type === "warn" ? "#FFD166" : entry.type === "result" ? "#7BD8A0" : "#FAF8F4",
                  whiteSpace: "pre-wrap",
                }}>
                  <span className="opacity-45 mr-2">&gt;</span>{entry.text}
                </div>
              ))}
            </div>
          )}
        </div>
      );
    }
    if (lang === "json" && jsonFormatted) {
      return (
        <div className="p-4" style={{ background: outBg, color: outFg }}>
          <div className="text-[0.68rem] font-bold uppercase tracking-wider mb-2 opacity-70">
            {jsonFormatted.ok ? `Formatted JSON (${jsonFormatted.meta})` : "Invalid JSON"}
          </div>
          <pre style={{ margin: 0, padding: "0.85rem", borderRadius: "0.65rem", fontSize: "0.8rem", background: "#14110F", color: "#A9E8B8", overflowX: "auto" }}>
            {jsonFormatted.ok ? jsonFormatted.pretty : jsonFormatted.error}
          </pre>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="my-7 rounded-2xl overflow-hidden shadow-sm" style={{ border: `1px solid ${border}`, background: codeBg }}>
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5" style={{ background: headerBg, borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-[0.68rem] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-md"
            style={{ background: "rgba(255,255,255,0.08)", color: "#FFD596" }}>
            {lang}
          </span>
          {isRunnable && (
            <div className="inline-flex rounded-lg p-0.5" style={{ background: "rgba(255,255,255,0.06)" }}>
              {[
                { id: "code", label: "Code" },
                { id: "split", label: "Split" },
                { id: "output", label: "▶ Output" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => { setView(tab.id); if (tab.id !== "code") setRunNonce(n => n + 1); }}
                  className="text-[0.72rem] font-semibold px-2.5 py-1 rounded-md transition-all"
                  style={{
                    background: view === tab.id ? "#E60023" : "transparent",
                    color: view === tab.id ? "#FFFFFF" : "rgba(250,248,244,0.72)",
                  }}>
                  {tab.label}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setWrap(w => !w)}
            className="text-[0.72rem] font-semibold px-2.5 py-1 rounded-md border transition-opacity hover:opacity-80"
            style={{
              borderColor: wrap ? "#E60023" : "rgba(255,255,255,0.14)",
              color: wrap ? "#FFB3BE" : "rgba(250,248,244,0.75)",
            }}>
            ↩ {wrap ? "Wrapped" : "Wrap"}
          </button>
          <button
            onClick={copyCode}
            className="text-[0.72rem] font-semibold px-2.5 py-1 rounded-md border transition-opacity hover:opacity-80"
            style={{
              borderColor: copied ? "#48BB78" : "rgba(255,255,255,0.14)",
              color: copied ? "#7BD8A0" : "#FAF8F4",
            }}>
            {copied ? "✓ Copied" : "Copy"}
          </button>
        </div>
      </div>

      {/* Code / Split / Output Body */}
      <div className={view === "split" && isRunnable ? "grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-white/10" : ""}>
        {view !== "output" && (
          <pre style={{
            margin: 0,
            padding: "1.25rem",
            background: codeBg,
            borderRadius: 0,
            whiteSpace: wrap ? "pre-wrap" : "pre",
            wordBreak: wrap ? "break-word" : "normal",
            overflowX: "auto",
          }}>
            {children}
          </pre>
        )}
        {isRunnable && view !== "code" && renderOutput()}
      </div>
    </div>
  );
}
