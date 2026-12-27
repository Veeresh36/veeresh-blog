const STYLE_ID = "veeresh-tts-highlight-style";

function ensureHighlightStyles() {
  if (typeof document === "undefined") return;
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    ::highlight(tts-word) {
      background-color: #E60023;
      color: #FFFFFF;
    }
    [data-tts-active="true"] {
      background: rgba(230, 0, 35, 0.06);
      box-shadow: -4px 0 0 0 #E60023;
      border-radius: 6px;
      transition: background 0.2s ease, box-shadow 0.2s ease;
    }
  `;
  document.head.appendChild(style);
}

/**
 * Collects readable text blocks in #main-content article.prose
 * in reading order, skipping code blocks and ad containers.
 */
export function getReadableBlocks() {
  if (typeof document === "undefined") return [];
  const root = document.querySelector("#main-content article.prose");
  if (!root) return [];

  const candidates = root.querySelectorAll("h1, h2, h3, h4, p, li, blockquote");
  const blocks = [];
  for (const el of candidates) {
    // Skip nested blocks inside blockquote/li or code/ads
    if (el.closest("pre, .not-prose, [data-ad-slot]")) continue;
    if (el.tagName === "P" && el.closest("li, blockquote")) continue;
    const text = (el.textContent || "").replace(/\s+/g, " ").trim();
    if (text.length < 2) continue;
    blocks.push({ el, text });
  }
  return blocks;
}

/**
 * Computes word boundaries [{ start, end }] within a string.
 */
export function getWordSpans(text) {
  const spans = [];
  const re = /\S+/g;
  let m;
  while ((m = re.exec(text)) !== null) {
    spans.push({ start: m.index, end: m.index + m[0].length });
  }
  return spans;
}

function findRangeInElement(el, startOffset, endOffset) {
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  let node;
  let cursor = 0;
  let startNode = null;
  let startLocal = 0;
  let endNode = null;
  let endLocal = 0;

  // Map normalized offsets onto raw text nodes
  const fullRaw = el.textContent || "";
  // Fast path: find the word substring around normalized offset if whitespace collapsed
  while ((node = walker.nextNode())) {
    const len = node.nodeValue ? node.nodeValue.length : 0;
    if (!startNode && cursor + len >= startOffset) {
      startNode = node;
      startLocal = Math.max(0, startOffset - cursor);
    }
    if (startNode && cursor + len >= endOffset) {
      endNode = node;
      endLocal = Math.min(len, Math.max(0, endOffset - cursor));
      break;
    }
    cursor += len;
  }

  if (!startNode || !endNode || fullRaw.length === 0) return null;
  try {
    const range = document.createRange();
    range.setStart(startNode, startLocal);
    range.setEnd(endNode, endLocal);
    return range;
  } catch {
    return null;
  }
}

export function setActiveBlock(el) {
  ensureHighlightStyles();
  clearAllHighlights(false);
  if (!el) return;
  el.setAttribute("data-tts-active", "true");
  try {
    const rect = el.getBoundingClientRect();
    const inView = rect.top >= 90 && rect.bottom <= window.innerHeight - 60;
    if (!inView) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  } catch { /* ignore */ }
}

export function highlightWordAt(el, charStart, charEnd) {
  if (!el || typeof window === "undefined" || !("CSS" in window) || !CSS.highlights || !window.Highlight) {
    return;
  }
  ensureHighlightStyles();
  const range = findRangeInElement(el, charStart, charEnd);
  if (range) {
    CSS.highlights.set("tts-word", new window.Highlight(range));
  }
}

/**
 * Maps a normalized-text character index back to the element's raw textContent offset
 * so DOM Range highlighting aligns even when HTML has extra whitespace/newlines.
 */
export function mapNormalizedOffsetToRaw(rawText, normIndex) {
  let norm = 0;
  let inSpace = true;
  for (let i = 0; i < rawText.length; i += 1) {
    const isWs = /\s/.test(rawText[i]);
    if (isWs) {
      if (!inSpace) {
        if (norm === normIndex) return i;
        norm += 1;
        inSpace = true;
      }
    } else {
      if (norm === normIndex) return i;
      norm += 1;
      inSpace = false;
    }
  }
  return rawText.length;
}

export function clearAllHighlights(removeStyle = false) {
  if (typeof document !== "undefined") {
    document.querySelectorAll('[data-tts-active="true"]').forEach((node) => {
      node.removeAttribute("data-tts-active");
    });
    if (removeStyle) {
      document.getElementById(STYLE_ID)?.remove();
    }
  }
  if (typeof window !== "undefined" && "CSS" in window && CSS.highlights) {
    CSS.highlights.delete("tts-word");
  }
}
