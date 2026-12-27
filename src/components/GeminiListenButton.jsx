import { useState, useEffect, useRef, useCallback } from "react";
import {
  getReadableBlocks,
  getWordSpans,
  setActiveBlock,
  highlightWordAt,
  mapNormalizedOffsetToRaw,
  clearAllHighlights,
} from "../utils/ttsHighlighter.js";

const VOICE_PROFILE = {
  id: "Charon",
  label: "Indian Male",
  tag: "Smooth, deep Indian English narrator",
  gender: "male",
  pitch: 0.92,
};

const WELCOME_LINE = "Welcome to Veeresh's blog. Let's begin.";

const SPEEDS = [0.9, 1.0, 1.25, 1.5];

const INDIAN_MALE_RE = /prabhat|ravi|rishi|en-in.*male|india.*male/i;
const INDIAN_VOICE_RE = /en-in|india|prabhat|ravi|rishi|heera|neerja/i;
const MALE_NAME_RE = /prabhat|ravi|rishi|guy|andrew|brian|ryan|daniel|alex|george|david|mark|male/i;

// Warm ambient pad chord progression (Hz): Cmaj9 -> Am9 -> Fmaj9 -> G6
const AMBIENT_CHORDS = [
  [130.81, 196.0, 246.94, 293.66],
  [110.0, 164.81, 246.94, 261.63],
  [87.31, 174.61, 220.0, 261.63],
  [98.0, 196.0, 246.94, 329.63],
];

function createAmbientMusicPlayer() {
  if (typeof window === "undefined") return null;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;

  const ctx = new AudioCtx();
  if (ctx.state === "suspended") {
    ctx.resume().catch(() => {});
  }

  const master = ctx.createGain();
  master.gain.setValueAtTime(0.0001, ctx.currentTime);
  master.gain.exponentialRampToValueAtTime(0.16, ctx.currentTime + 1.4);

  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(480, ctx.currentTime);
  filter.Q.setValueAtTime(0.7, ctx.currentTime);

  filter.connect(master);
  master.connect(ctx.destination);

  let stopped = false;
  let chordIdx = 0;
  let activeOscs = [];

  const playChord = () => {
    if (stopped) return;
    const now = ctx.currentTime;
    const freqs = AMBIENT_CHORDS[chordIdx % AMBIENT_CHORDS.length];
    chordIdx += 1;

    activeOscs = [];
    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const noteGain = ctx.createGain();
      osc.type = idx === 0 ? "sine" : "triangle";
      osc.frequency.setValueAtTime(freq, now);
      osc.detune.setValueAtTime((idx - 1.5) * 4, now);

      noteGain.gain.setValueAtTime(0.0001, now);
      noteGain.gain.linearRampToValueAtTime(idx === 0 ? 0.35 : 0.16, now + 1.2);
      noteGain.gain.linearRampToValueAtTime(0.0001, now + 4.4);

      osc.connect(noteGain);
      noteGain.connect(filter);
      osc.start(now);
      osc.stop(now + 4.5);
      activeOscs.push(osc);
    });
  };

  playChord();
  const intervalId = setInterval(playChord, 4000);

  return {
    setVoiceActive(isSpeaking) {
      if (stopped) return;
      try {
        const now = ctx.currentTime;
        const target = isSpeaking ? 0.045 : 0.15;
        master.gain.cancelScheduledValues(now);
        master.gain.setValueAtTime(Math.max(master.gain.value, 0.0001), now);
        master.gain.exponentialRampToValueAtTime(target, now + (isSpeaking ? 0.6 : 0.9));
      } catch { /* ignore */ }
    },
    stop() {
      if (stopped) return;
      stopped = true;
      clearInterval(intervalId);
      try {
        const now = ctx.currentTime;
        master.gain.cancelScheduledValues(now);
        master.gain.setValueAtTime(Math.max(master.gain.value, 0.0001), now);
        master.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
        setTimeout(() => {
          activeOscs.forEach((o) => {
            try { o.stop(); } catch { /* ignore */ }
          });
          ctx.close().catch(() => {});
        }, 400);
      } catch {
        ctx.close().catch(() => {});
      }
    },
  };
}

function cleanMarkdownForSpeech(content) {
  if (!content) return "";
  return content
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`[^`]*`/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[#>*_~]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function splitIntoChunks(text, maxLen = 1200, firstMaxLen = maxLen) {
  if (text.length <= firstMaxLen) return [text];
  const chunks = [];
  let remaining = text;
  while (remaining.length > 0) {
    const limit = chunks.length === 0 ? firstMaxLen : maxLen;
    if (remaining.length <= limit) {
      chunks.push(remaining);
      break;
    }
    let splitAt = remaining.lastIndexOf(". ", limit);
    if (splitAt < limit * 0.4) splitAt = remaining.lastIndexOf(" ", limit);
    if (splitAt <= 0) splitAt = limit;
    chunks.push(remaining.slice(0, splitAt + 1).trim());
    remaining = remaining.slice(splitAt + 1).trim();
  }
  return chunks.filter(Boolean);
}

/**
 * Groups DOM readable blocks into TTS chunks separated by natural
 * paragraph breaks (\n\n) so the speaker pauses naturally like a human.
 */
function buildBlockChunks(blocks, firstMaxLen = 140, maxLen = 850, startBlockOffset = 0) {
  const chunks = [];
  let currentText = "";
  let currentSegments = [];

  const flush = () => {
    if (currentText.trim()) {
      chunks.push({ text: currentText.trim(), segments: currentSegments });
    }
    currentText = "";
    currentSegments = [];
  };

  for (let i = 0; i < blocks.length; i += 1) {
    const blockIdx = startBlockOffset + i;
    const block = blocks[i];
    let text = block.text;
    // Ensure headings/sentences end with punctuation so TTS takes a natural breath
    if (text && !/[.!?…:]$/.test(text)) {
      text = `${text}.`;
    }
    const limit = chunks.length === 0 ? firstMaxLen : maxLen;

    if (currentText && currentText.length + text.length + 3 > limit) {
      flush();
    }

    const sep = currentText ? "\n\n" : "";
    const actualStart = currentText.length + sep.length;
    currentText += sep + text;
    const actualEnd = actualStart + block.text.length;

    currentSegments.push({
      blockIdx,
      el: block.el,
      text: block.text,
      rawText: block.el.textContent || block.text,
      spans: getWordSpans(block.text),
      startInChunk: actualStart,
      endInChunk: actualEnd,
    });
  }

  flush();
  return chunks;
}

/**
 * Aligns TTS WordBoundary timings [{ text, startMs, endMs }] with DOM word spans
 * across the chunk's segments so every spoken word highlights at its exact timestamp.
 */
function alignTimingsToSegments(wordTimings, segments) {
  if (!Array.isArray(wordTimings) || !wordTimings.length || !segments.length) return [];

  const norm = (s) => (s || "").toLowerCase().replace(/[^a-z0-9]/g, "");
  const flat = [];
  for (const seg of segments) {
    for (const span of seg.spans) {
      flat.push({
        seg,
        span,
        key: norm(seg.text.slice(span.start, span.end)),
      });
    }
  }
  if (!flat.length) return [];

  const mapped = [];
  let cursor = 0;

  for (let i = 0; i < wordTimings.length; i += 1) {
    const t = wordTimings[i];
    const tKey = norm(t.text);

    // Search a small forward window for an exact/prefix word match
    let matchedIdx = -1;
    if (tKey) {
      const limit = Math.min(flat.length, cursor + 6);
      for (let j = cursor; j < limit; j += 1) {
        if (
          flat[j].key === tKey ||
          (tKey.length >= 3 && flat[j].key.startsWith(tKey)) ||
          (flat[j].key.length >= 3 && tKey.startsWith(flat[j].key))
        ) {
          matchedIdx = j;
          break;
        }
      }
    }

    if (matchedIdx !== -1) {
      cursor = matchedIdx;
      mapped.push({ startMs: t.startMs, endMs: t.endMs, target: flat[matchedIdx] });
      if (cursor + 1 < flat.length) cursor += 1;
    } else {
      // Proportional fallback for numbers/symbols spoken as multiple words (e.g. "2026")
      const ratioIdx = Math.min(
        flat.length - 1,
        Math.max(0, Math.round((i / wordTimings.length) * (flat.length - 1)))
      );
      mapped.push({ startMs: t.startMs, endMs: t.endMs, target: flat[ratioIdx] });
    }
  }

  return mapped;
}

function scoreIndianMaleVoice(voice) {
  const name = voice.name || "";
  const lang = voice.lang || "";
  let score = 0;

  if (INDIAN_MALE_RE.test(name)) score += 300;
  else if (INDIAN_VOICE_RE.test(name) || /en-in/i.test(lang)) score += 200;

  if (/online.*natural|natural.*online|neural/i.test(name)) score += 100;
  else if (/natural|enhanced|premium|wavenet/i.test(name)) score += 75;
  else if (/^google /i.test(name)) score += 55;

  if (MALE_NAME_RE.test(name)) score += 60;
  if (/en-(IN|GB|US|AU)/i.test(lang)) score += 20;
  else if (/^en/i.test(lang)) score += 10;

  if (/zira|hazel|heera|neerja|female/i.test(name)) score -= 40;
  return score;
}

function pickIndianMaleSystemVoice() {
  if (typeof window === "undefined" || !window.speechSynthesis) return null;
  const voices = window.speechSynthesis.getVoices() || [];
  const english = voices.filter((v) => /^en/i.test(v.lang));
  const pool = english.length ? english : voices;
  if (!pool.length) return null;

  return [...pool].sort((a, b) => scoreIndianMaleVoice(b) - scoreIndianMaleVoice(a))[0];
}

export default function GeminiListenButton({ content, dark }) {
  const [speed, setSpeed] = useState(1.0);
  const [bgMusic, setBgMusic] = useState(true);
  const [open, setOpen] = useState(false);
  const [resumePromptOpen, setResumePromptOpen] = useState(false);
  const [hasSavedPos, setHasSavedPos] = useState(false);
  const [status, setStatus] = useState("idle"); // idle | loading | playing
  const [engine, setEngine] = useState("gemini"); // gemini | browser
  const [activeVoiceLabel, setActiveVoiceLabel] = useState("");
  const [notice, setNotice] = useState("");

  const wrapRef = useRef(null);
  const audioRef = useRef(null);
  const audioUrlRef = useRef(null);
  const controllersRef = useRef(new Set());
  const playbackIdRef = useRef(0);
  const utterRef = useRef(null);
  const timerRef = useRef(null);
  const rafRef = useRef(null);
  const ttsEndpointAvailableRef = useRef(true);
  const bgPlayerRef = useRef(null);
  const speedRef = useRef(speed);
  const bgMusicRef = useRef(bgMusic);
  const audioCacheRef = useRef(new Map());

  useEffect(() => {
    bgMusicRef.current = bgMusic;
  }, [bgMusic]);

  useEffect(() => {
    speedRef.current = speed;
    if (audioRef.current) {
      audioRef.current.playbackRate = speed;
    }
  }, [speed]);

  // Saved position when user pauses mid-article
  const savedPosRef = useRef(null); // { chunkIndex, audioTime, sentenceIndex }
  const currentPosRef = useRef({ chunkIndex: 0, audioTime: 0, sentenceIndex: 0 });

  useEffect(() => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;
    window.speechSynthesis.getVoices();
    const onVoices = () => window.speechSynthesis.getVoices();
    window.speechSynthesis.addEventListener?.("voiceschanged", onVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.("voiceschanged", onVoices);
    };
  }, []);

  const stopBgMusic = useCallback(() => {
    if (bgPlayerRef.current) {
      bgPlayerRef.current.stop();
      bgPlayerRef.current = null;
    }
  }, []);

  const startBgMusic = useCallback(() => {
    stopBgMusic();
    bgPlayerRef.current = createAmbientMusicPlayer();
  }, [stopBgMusic]);

  const setBgDucking = useCallback((isSpeaking) => {
    bgPlayerRef.current?.setVoiceActive?.(isSpeaking);
  }, []);

  const stopPlayback = useCallback(
    (preserveResume = false) => {
      playbackIdRef.current += 1;
      if (preserveResume) {
        savedPosRef.current = { ...currentPosRef.current };
        setHasSavedPos(true);
      }
      stopBgMusic();
      clearAllHighlights();
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      for (const ctrl of controllersRef.current) {
        try { ctrl.abort(); } catch { /* ignore */ }
      }
      controllersRef.current.clear();
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = "";
        audioRef.current = null;
      }
      if (audioUrlRef.current) {
        URL.revokeObjectURL(audioUrlRef.current);
        audioUrlRef.current = null;
      }
      utterRef.current = null;
      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
      setStatus("idle");
    },
    [stopBgMusic]
  );

  useEffect(() => () => stopPlayback(false), [stopPlayback]);

  useEffect(() => {
    if (!open && !resumePromptOpen) return;
    const onDown = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
        setResumePromptOpen(false);
      }
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open, resumePromptOpen]);

  // Replaced by combined speedRef effect above

  const speakWithBrowserFallback = useCallback(
    (blocks, plainText, playbackSpeed, startSentenceIdx = 0, runId = playbackIdRef.current) => {
      if (typeof window === "undefined" || !window.speechSynthesis) {
        stopBgMusic();
        clearAllHighlights();
        setNotice("Speech playback is not supported in this browser.");
        setStatus("idle");
        return;
      }
      if (playbackIdRef.current !== runId) return;

      const synth = window.speechSynthesis;
      setEngine("browser");
      setNotice("");

      const sysVoice = pickIndianMaleSystemVoice();
      setActiveVoiceLabel(
        sysVoice ? sysVoice.name.replace(/Microsoft |Google /g, "") : "System Default"
      );

      const queue = [];
      if (startSentenceIdx === 0) {
        queue.push({
          text: WELCOME_LINE,
          blockIdx: -1,
          el: null,
          rawText: WELCOME_LINE,
          offsetInBlock: 0,
          spans: [],
          isBlockEnd: true,
        });
      }
      if (blocks.length > 0) {
        for (let bIdx = 0; bIdx < blocks.length; bIdx += 1) {
          const block = blocks[bIdx];
          const rawText = block.el.textContent || block.text;
          const sentences = splitIntoChunks(block.text, 220, 220);
          let searchFrom = 0;
          for (let sIdx = 0; sIdx < sentences.length; sIdx += 1) {
            const sentence = sentences[sIdx];
            const offsetInBlock = Math.max(0, block.text.indexOf(sentence, searchFrom));
            searchFrom = offsetInBlock + sentence.length;
            queue.push({
              text: sentence,
              blockIdx: bIdx,
              el: block.el,
              rawText,
              offsetInBlock,
              spans: getWordSpans(sentence),
              isBlockEnd: sIdx === sentences.length - 1,
            });
          }
        }
      } else {
        for (const sentence of splitIntoChunks(plainText, 220, 220)) {
          queue.push({ text: sentence, blockIdx: -1, el: null, rawText: sentence, offsetInBlock: 0, spans: [], isBlockEnd: true });
        }
      }

      if (!queue.length) {
        stopBgMusic();
        clearAllHighlights();
        setStatus("idle");
        return;
      }

      let lastActiveEl = null;

      const speakQueue = (idx) => {
        if (playbackIdRef.current !== runId || idx >= queue.length) {
          if (playbackIdRef.current === runId) {
            utterRef.current = null;
            savedPosRef.current = null;
            setHasSavedPos(false);
            stopBgMusic();
            clearAllHighlights();
            setStatus("idle");
          }
          return;
        }

        currentPosRef.current.sentenceIndex = idx;
        const item = queue[idx];
        if (item.blockIdx >= 0 && (!item.el || !item.el.isConnected)) {
          const live = getReadableBlocks()[item.blockIdx];
          if (live) {
            item.el = live.el;
            item.rawText = live.el.textContent || item.rawText;
          }
        }
        if (item.el && item.el !== lastActiveEl) {
          lastActiveEl = item.el;
          setActiveBlock(item.el);
        }

        const utter = new SpeechSynthesisUtterance(item.text);
        utterRef.current = utter;
        if (sysVoice) utter.voice = sysVoice;
        utter.lang = sysVoice?.lang || "en-IN";
        utter.pitch = VOICE_PROFILE.pitch;
        utter.volume = 1.0;
        utter.rate = Math.min(2.0, Math.max(0.6, speedRef.current || playbackSpeed));

        utter.onboundary = (e) => {
          if (playbackIdRef.current !== runId || e.name !== "word") return;
          if (item.blockIdx >= 0 && (!item.el || !item.el.isConnected)) {
            const live = getReadableBlocks()[item.blockIdx];
            if (live) {
              item.el = live.el;
              item.rawText = live.el.textContent || item.rawText;
              setActiveBlock(live.el);
              lastActiveEl = live.el;
            }
          }
          if (!item.el) return;
          const normStart = item.offsetInBlock + e.charIndex;
          const span = item.spans.find((s) => e.charIndex >= s.start && e.charIndex <= s.end);
          const normEnd = span ? item.offsetInBlock + span.end : normStart + (e.charLength || 4);
          const rawStart = mapNormalizedOffsetToRaw(item.rawText, normStart);
          const rawEnd = mapNormalizedOffsetToRaw(item.rawText, normEnd);
          highlightWordAt(item.el, rawStart, rawEnd);
        };

        utter.onend = () => {
          if (playbackIdRef.current !== runId) return;
          // Give natural human silence between paragraphs/sentences
          const pauseMs = item.isBlockEnd ? 320 : 120;
          timerRef.current = setTimeout(() => {
            if (playbackIdRef.current === runId) speakQueue(idx + 1);
          }, pauseMs);
        };
        utter.onerror = (e) => {
          if (e?.error === "interrupted" || e?.error === "canceled") return;
          if (playbackIdRef.current === runId) {
            setNotice("Audio output blocked or no system voice found.");
            utterRef.current = null;
            stopBgMusic();
            clearAllHighlights();
            setStatus("idle");
          }
        };

        try {
          synth.resume();
          synth.speak(utter);
        } catch {
          setNotice("Could not start browser speech.");
          stopBgMusic();
          clearAllHighlights();
          setStatus("idle");
        }
      };

      setStatus("playing");
      setBgDucking(true);

      const safeIdx = Math.min(Math.max(0, startSentenceIdx), queue.length - 1);
      if (synth.speaking || synth.pending) {
        synth.cancel();
        timerRef.current = setTimeout(() => {
          if (playbackIdRef.current === runId) speakQueue(safeIdx);
        }, 80);
      } else {
        speakQueue(safeIdx);
      }
    },
    [stopBgMusic, setBgDucking]
  );

  const startPlayback = useCallback(
    async (targetSpeed = speed, withBgMusic = bgMusic, resumeFrom = null, jumpTarget = null) => {
      const blocks = getReadableBlocks();
      const plain = cleanMarkdownForSpeech(content);
      if (!blocks.length && !plain) return;

      stopPlayback(false);
      const runId = playbackIdRef.current;
      setNotice("");
      setResumePromptOpen(false);
      setOpen(false);

      if (!resumeFrom) {
        savedPosRef.current = null;
        setHasSavedPos(false);
        currentPosRef.current = { chunkIndex: 0, audioTime: 0, sentenceIndex: 0 };
      } else {
        currentPosRef.current = { ...resumeFrom };
      }

      if (withBgMusic) {
        startBgMusic();
      }

      const jumpBlockIdx =
        jumpTarget && typeof jumpTarget.blockIdx === "number"
          ? Math.min(Math.max(0, jumpTarget.blockIdx), Math.max(0, blocks.length - 1))
          : null;

      if (!ttsEndpointAvailableRef.current) {
        let fallbackIdx = resumeFrom?.sentenceIndex || 0;
        if (jumpBlockIdx !== null) {
          // Estimate sentence index starting from jumpBlockIdx
          let count = 1; // +1 for welcome line
          for (let b = 0; b < jumpBlockIdx; b += 1) {
            count += splitIntoChunks(blocks[b].text, 220, 220).length;
          }
          fallbackIdx = count;
        }
        speakWithBrowserFallback(blocks, plain, targetSpeed, fallbackIdx, runId);
        return;
      }

      setStatus("loading");
      const activeBlocks = jumpBlockIdx !== null ? blocks.slice(jumpBlockIdx) : blocks;
      const baseChunks =
        activeBlocks.length > 0
          ? buildBlockChunks(activeBlocks, 140, 850, jumpBlockIdx || 0)
          : splitIntoChunks(plain, 850, 140).map((t) => ({ text: t, segments: [] }));

      const chunkObjs =
        jumpBlockIdx !== null
          ? baseChunks
          : [{ text: WELCOME_LINE, segments: [], isWelcome: true }, ...baseChunks];

      const startChunk =
        jumpBlockIdx !== null
          ? 0
          : resumeFrom
          ? Math.min(Math.max(1, resumeFrom.chunkIndex || 1), Math.max(0, chunkObjs.length - 1))
          : 0;

      const fetchChunkData = async (chunkText, attempt = 0) => {
        const cached = audioCacheRef.current.get(chunkText);
        if (cached) return cached;

        const chunkController = new AbortController();
        controllersRef.current.add(chunkController);
        const timeoutId = setTimeout(() => chunkController.abort(), 30000);
        try {
          const res = await fetch("/api/tts", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              text: chunkText,
              voiceName: VOICE_PROFILE.id,
              accent: "indian",
            }),
            signal: chunkController.signal,
          });
          if (!res.ok) {
            if (res.status === 404 || res.status === 501) {
              ttsEndpointAvailableRef.current = false;
            }
            return null;
          }
          const contentType = res.headers.get("content-type") || "";
          let result = null;
          if (contentType.includes("application/json")) {
            const payload = await res.json();
            if (!payload?.audioBase64) return null;
            const bin = atob(payload.audioBase64);
            const bytes = new Uint8Array(bin.length);
            for (let k = 0; k < bin.length; k += 1) bytes[k] = bin.charCodeAt(k);
            result = {
              blob: new Blob([bytes], { type: payload.mimeType || "audio/mpeg" }),
              wordTimings: Array.isArray(payload.wordTimings) ? payload.wordTimings : [],
            };
          } else if (contentType.includes("audio")) {
            result = { blob: await res.blob(), wordTimings: [] };
          }
          if (result) {
            if (audioCacheRef.current.size > 40) {
              const oldestKey = audioCacheRef.current.keys().next().value;
              audioCacheRef.current.delete(oldestKey);
            }
            audioCacheRef.current.set(chunkText, result);
          }
          return result;
        } catch (err) {
          if (playbackIdRef.current === runId && attempt < 2) {
            await new Promise((r) => setTimeout(r, 250));
            return fetchChunkData(chunkText, attempt + 1);
          }
          throw err;
        } finally {
          clearTimeout(timeoutId);
          controllersRef.current.delete(chunkController);
        }
      };

      try {
        // Keep a map of prefetched chunk promises (always 2 chunks ahead)
        const inflight = new Map();
        const getOrFetch = (idx) => {
          if (idx >= chunkObjs.length) return null;
          if (!inflight.has(idx)) {
            inflight.set(idx, fetchChunkData(chunkObjs[idx].text));
          }
          return inflight.get(idx);
        };

        // Start fetching current chunk and next chunk right away
        getOrFetch(startChunk);
        getOrFetch(startChunk + 1);
        let lastEl = null;

        for (let i = startChunk; i < chunkObjs.length; i += 1) {
          if (playbackIdRef.current !== runId) return;

          currentPosRef.current.chunkIndex = i;
          const chunk = chunkObjs[i];
          const data = await getOrFetch(i);
          inflight.delete(i);
          if (playbackIdRef.current !== runId) return;
          if (!data?.blob) {
            speakWithBrowserFallback(blocks, plain, targetSpeed, resumeFrom?.sentenceIndex || 0, runId);
            return;
          }

          // Prefetch 2 chunks ahead while current chunk plays
          getOrFetch(i + 1);
          getOrFetch(i + 2);

          if (playbackIdRef.current !== runId) return;

          const url = URL.createObjectURL(data.blob);
          if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current);
          audioUrlRef.current = url;

          const alignedTimings = alignTimingsToSegments(data.wordTimings, chunk.segments);

          let seekTime = i === startChunk ? resumeFrom?.audioTime || 0 : 0;
          if (i === startChunk && jumpTarget?.charOffset > 0 && alignedTimings.length > 0) {
            const firstSeg = chunk.segments[0];
            if (firstSeg) {
              const targetEntry = alignedTimings.find(
                (t) => t.target?.seg === firstSeg && t.target.span.end >= jumpTarget.charOffset
              );
              if (targetEntry) {
                seekTime = Math.max(0, targetEntry.startMs / 1000 - 0.05);
              }
            }
          }

          setEngine("gemini");
          setActiveVoiceLabel("Indian Male");
          setStatus("playing");
          setBgDucking(true);

          await new Promise((resolve, reject) => {
            const audio = new Audio(url);
            audioRef.current = audio;
            audio.playbackRate = speedRef.current || targetSpeed;

            const applySeek = () => {
              if (seekTime > 0 && audio.duration > seekTime + 0.5) {
                audio.currentTime = seekTime;
              }
            };
            if (audio.readyState >= 1) applySeek();
            else audio.onloadedmetadata = applySeek;

            let timingCursor = 0;

            const resolveLiveSeg = (seg) => {
              if (!seg) return null;
              if (!seg.el || !seg.el.isConnected) {
                const live = getReadableBlocks()[seg.blockIdx];
                if (live) {
                  seg.el = live.el;
                  seg.rawText = live.el.textContent || seg.text;
                  lastEl = null; // force re-applying active block highlight on new DOM node
                }
              }
              return seg;
            };

            const syncHighlight = () => {
              if (playbackIdRef.current !== runId || audioRef.current !== audio) return;
              const currentSec = audio.currentTime || 0;
              currentPosRef.current.audioTime = currentSec;

              if (alignedTimings.length > 0) {
                const ms = currentSec * 1000;
                while (
                  timingCursor + 1 < alignedTimings.length &&
                  ms >= alignedTimings[timingCursor + 1].startMs
                ) {
                  timingCursor += 1;
                }
                while (
                  timingCursor > 0 &&
                  ms < alignedTimings[timingCursor].startMs
                ) {
                  timingCursor -= 1;
                }
                const entry = alignedTimings[timingCursor];
                if (entry?.target) {
                  const seg = resolveLiveSeg(entry.target.seg);
                  const { span } = entry.target;
                  if (seg?.el) {
                    if (seg.el !== lastEl || !seg.el.hasAttribute("data-tts-active")) {
                      lastEl = seg.el;
                      setActiveBlock(seg.el);
                    }
                    const rawStart = mapNormalizedOffsetToRaw(seg.rawText, span.start);
                    const rawEnd = mapNormalizedOffsetToRaw(seg.rawText, span.end);
                    highlightWordAt(seg.el, rawStart, rawEnd);
                  }
                }
              } else if (audio.duration > 0 && chunk.segments.length > 0) {
                const progress = Math.min(0.999, Math.max(0, currentSec / audio.duration));
                const charPos = Math.floor(progress * chunk.text.length);
                const rawSeg =
                  chunk.segments.find((s) => charPos >= s.startInChunk && charPos <= s.endInChunk) ||
                  chunk.segments[chunk.segments.length - 1];
                const seg = resolveLiveSeg(rawSeg);

                if (seg?.el) {
                  if (seg.el !== lastEl || !seg.el.hasAttribute("data-tts-active")) {
                    lastEl = seg.el;
                    setActiveBlock(seg.el);
                  }
                  const localPos = Math.max(0, charPos - seg.startInChunk);
                  const span =
                    seg.spans.find((w) => localPos >= w.start && localPos <= w.end) ||
                    seg.spans.find((w) => w.start >= localPos) ||
                    seg.spans[seg.spans.length - 1];

                  if (span) {
                    const rawStart = mapNormalizedOffsetToRaw(seg.rawText, span.start);
                    const rawEnd = mapNormalizedOffsetToRaw(seg.rawText, span.end);
                    highlightWordAt(seg.el, rawStart, rawEnd);
                  }
                }
              }
              if (!audio.paused && !audio.ended) {
                rafRef.current = requestAnimationFrame(syncHighlight);
              }
            };

            audio.onplay = () => {
              rafRef.current = requestAnimationFrame(syncHighlight);
            };
            audio.onended = () => {
              if (rafRef.current) cancelAnimationFrame(rafRef.current);
              currentPosRef.current.audioTime = 0;
              resolve();
            };
            audio.onerror = () => {
              if (rafRef.current) cancelAnimationFrame(rafRef.current);
              reject(new Error("Audio playback failed"));
            };
            audio.play().catch(reject);
          });

          // Natural silence breath between chunks
          if (playbackIdRef.current === runId && i + 1 < chunkObjs.length) {
            setBgDucking(false);
            await new Promise((r) => {
              timerRef.current = setTimeout(r, 380);
            });
          }
        }
        if (playbackIdRef.current === runId) {
          savedPosRef.current = null;
          setHasSavedPos(false);
          stopBgMusic();
          clearAllHighlights();
          setStatus("idle");
        }
      } catch {
        if (playbackIdRef.current !== runId) return;
        if (currentPosRef.current.chunkIndex === 0) {
          speakWithBrowserFallback(blocks, plain, targetSpeed, resumeFrom?.sentenceIndex || 0, runId);
        } else {
          setNotice("Audio connection interrupted. Click Listen to resume.");
          stopBgMusic();
          clearAllHighlights();
          setStatus("idle");
        }
      }
    },
    [content, speed, bgMusic, stopPlayback, startBgMusic, stopBgMusic, setBgDucking, speakWithBrowserFallback]
  );

  const handleTogglePlay = () => {
    if (status === "playing" || status === "loading") {
      // Save where they stopped and show inline resume/restart popup below the icon
      stopPlayback(status === "playing");
      setOpen(false);
      if (status === "playing") {
        setResumePromptOpen(true);
      }
      return;
    }

    if (hasSavedPos && savedPosRef.current) {
      setOpen(false);
      setResumePromptOpen((v) => !v);
    } else {
      startPlayback(speed, bgMusic, null);
    }
  };

  const handleToggleBgMusic = () => {
    const next = !bgMusic;
    setBgMusic(next);
    if (status === "playing" || status === "loading") {
      if (next) startBgMusic();
      else stopBgMusic();
    }
  };

  // Double-click / double-tap any word in the article to start listening from there
  useEffect(() => {
    if (typeof document === "undefined") return;
    const onDblClick = (e) => {
      const target = e.target;
      if (!target || !(target instanceof Element)) return;
      if (!target.closest("#main-content article.prose")) return;
      if (target.closest("pre, code, button, a, input, textarea, select, .not-prose, [data-ad-slot]")) return;

      const blockEl = target.closest("h1, h2, h3, h4, p, li, blockquote");
      if (!blockEl) return;

      const blocks = getReadableBlocks();
      const blockIdx = blocks.findIndex((b) => b.el === blockEl);
      if (blockIdx === -1) return;

      // Determine clicked character offset inside the paragraph
      let charOffset = 0;
      try {
        let range = null;
        if (document.caretRangeFromPoint) {
          range = document.caretRangeFromPoint(e.clientX, e.clientY);
        } else if (document.caretPositionFromPoint) {
          const pos = document.caretPositionFromPoint(e.clientX, e.clientY);
          if (pos) {
            range = document.createRange();
            range.setStart(pos.offsetNode, pos.offset);
          }
        }
        if (range && blockEl.contains(range.startContainer)) {
          const pre = document.createRange();
          pre.selectNodeContents(blockEl);
          pre.setEnd(range.startContainer, range.startOffset);
          charOffset = pre.toString().replace(/\s+/g, " ").trim().length;
        }
      } catch { /* ignore */ }

      // Clear double-click text selection so word highlight stays clean
      try { window.getSelection()?.removeAllRanges(); } catch { /* ignore */ }

      startPlayback(speedRef.current, bgMusicRef.current, null, {
        blockIdx,
        charOffset,
      });
    };

    document.addEventListener("dblclick", onDblClick);
    return () => document.removeEventListener("dblclick", onDblClick);
  }, [startPlayback]);

  const borderCol = status !== "idle"
    ? "#E60023"
    : dark
    ? "rgba(255,255,255,0.1)"
    : "rgba(26,22,18,0.12)";
  const textCol = status !== "idle" ? "#E60023" : dark ? "#FAF8F4" : "#3D3530";
  const bgCol =
    status !== "idle"
      ? dark
        ? "rgba(230,0,35,0.1)"
        : "#FFF5F6"
      : "transparent";

  return (
    <div ref={wrapRef} className="relative hidden lg:flex items-center">
      <div
        className="flex items-center rounded-lg border overflow-hidden transition-all duration-200"
        style={{ borderColor: borderCol, background: bgCol }}
      >
        <button
          type="button"
          onClick={handleTogglePlay}
          className="flex items-center gap-1.5 text-[0.74rem] font-semibold px-2.5 py-2 transition-opacity hover:opacity-75"
          style={{ color: textCol }}
          aria-label={status === "idle" ? "Listen in Indian Male voice" : "Pause listening"}
          title={VOICE_PROFILE.tag}
        >
          <span>
            {status === "loading" ? "⏳" : status === "playing" ? "⏸" : "🔊"}
          </span>
          <span>
            {status === "loading"
              ? "Loading"
              : status === "playing"
              ? "Pause"
              : "Listen"}
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            setResumePromptOpen(false);
            setOpen((v) => !v);
          }}
          className="flex items-center gap-1 text-[0.7rem] font-semibold px-2 py-2 border-l transition-opacity hover:opacity-75"
          style={{
            borderColor: borderCol,
            color: dark ? "#D6CFC4" : "#5A5048",
          }}
          aria-label="Audio settings"
          aria-expanded={open}
          title="Playback speed & ambient music"
        >
          <span>{speed}x</span>
          <span className="text-[0.6rem] opacity-75">▾</span>
        </button>
      </div>

      {/* Inline popup right below the Listen icon when paused / resuming */}
      {resumePromptOpen && (
        <div
          className="absolute right-0 top-full mt-2 w-64 rounded-xl border shadow-2xl p-3 z-50"
          style={{
            background: dark ? "#1A1715" : "#FFFFFF",
            borderColor: dark ? "rgba(255,255,255,0.12)" : "rgba(26,22,18,0.12)",
            color: dark ? "#FAF8F4" : "#1A1612",
          }}
        >
          <p className="text-[0.74rem] font-bold tracking-tight mb-1">
            Paused listening
          </p>
          <p className="text-[0.64rem] opacity-65 mb-2.5">
            Where would you like to continue?
          </p>
          <div className="flex flex-col gap-1.5">
            <button
              type="button"
              onClick={() => startPlayback(speed, bgMusic, savedPosRef.current)}
              className="w-full px-2.5 py-2 rounded-lg text-[0.72rem] font-bold text-white flex items-center justify-center gap-1.5 transition-opacity hover:opacity-90"
              style={{ background: "#E60023" }}
            >
              <span>▶</span> Resume where stopped
            </button>
            <button
              type="button"
              onClick={() => startPlayback(speed, bgMusic, null)}
              className="w-full px-2.5 py-1.5 rounded-lg border text-[0.72rem] font-semibold flex items-center justify-center gap-1.5 transition-colors hover:opacity-80"
              style={{
                borderColor: dark ? "rgba(255,255,255,0.12)" : "rgba(26,22,18,0.12)",
                background: dark ? "rgba(255,255,255,0.04)" : "#FAF8F4",
                color: dark ? "#FAF8F4" : "#1A1612",
              }}
            >
              <span>↺</span> Play from start
            </button>
          </div>
        </div>
      )}

      {open && (
        <div
          className="absolute right-0 top-full mt-2 w-72 rounded-xl border shadow-2xl p-3 z-50"
          style={{
            background: dark ? "#1A1715" : "#FFFFFF",
            borderColor: dark ? "rgba(255,255,255,0.12)" : "rgba(26,22,18,0.12)",
            color: dark ? "#FAF8F4" : "#1A1612",
          }}
        >
          <p className="text-[0.74rem] font-bold tracking-tight flex items-center gap-1.5">
            <span>🇮🇳</span> {VOICE_PROFILE.label} Narrator
          </p>
          <p className="text-[0.64rem] opacity-65 mt-0.5 mb-2.5">
            {notice
              ? notice
              : status === "playing" && activeVoiceLabel
              ? `${engine === "browser" ? "Local" : "Voice"}: ${activeVoiceLabel}`
              : VOICE_PROFILE.tag}
          </p>

          <button
            type="button"
            onClick={handleToggleBgMusic}
            className="w-full mb-2.5 px-2.5 py-1.5 rounded-lg border flex items-center justify-between text-[0.7rem] font-semibold transition-all"
            style={{
              borderColor: bgMusic
                ? "#E60023"
                : dark
                ? "rgba(255,255,255,0.08)"
                : "rgba(26,22,18,0.08)",
              background: bgMusic
                ? dark
                  ? "rgba(230,0,35,0.12)"
                  : "#FFF5F6"
                : dark
                ? "rgba(255,255,255,0.03)"
                : "#FAF8F4",
              color: bgMusic ? "#E60023" : dark ? "#D6CFC4" : "#5A5048",
            }}
          >
            <span>🎵 Soft Ambient Music</span>
            <span>{bgMusic ? "ON" : "OFF"}</span>
          </button>

          <div className="flex items-center justify-between pt-2 border-t" style={{ borderColor: dark ? "rgba(255,255,255,0.08)" : "rgba(26,22,18,0.08)" }}>
            <span className="text-[0.68rem] font-semibold opacity-75">Speed</span>
            <div className="flex items-center gap-1">
              {SPEEDS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSpeed(s)}
                  className="text-[0.66rem] font-bold px-2 py-0.5 rounded transition-colors"
                  style={{
                    background:
                      speed === s
                        ? "#E60023"
                        : dark
                        ? "rgba(255,255,255,0.07)"
                        : "rgba(26,22,18,0.06)",
                    color: speed === s ? "#FFFFFF" : dark ? "#D6CFC4" : "#5A5048",
                  }}
                >
                  {s}x
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
