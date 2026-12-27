import asyncio
import base64
import json
import sys
import edge_tts


async def synthesize(text: str) -> dict:
    communicate = edge_tts.Communicate(
        text,
        "en-IN-PrabhatNeural",
        rate="-6%",
        pitch="-2Hz",
        boundary="WordBoundary",
    )

    audio_chunks = []
    word_timings = []

    async for chunk in communicate.stream():
        ctype = chunk.get("type")
        if ctype == "audio":
            audio_chunks.append(chunk["data"])
        elif ctype == "WordBoundary":
            offset_ms = chunk.get("offset", 0) / 10000.0
            dur_ms = chunk.get("duration", 0) / 10000.0
            word_timings.append(
                {
                    "text": chunk.get("text", ""),
                    "startMs": round(offset_ms, 1),
                    "endMs": round(offset_ms + dur_ms, 1),
                }
            )

    audio_b64 = base64.b64encode(b"".join(audio_chunks)).decode("ascii")
    return {
        "audioBase64": audio_b64,
        "mimeType": "audio/mpeg",
        "wordTimings": word_timings,
    }


async def worker_loop():
    sys.stdin.reconfigure(encoding="utf-8", errors="replace")
    sys.stdout.reconfigure(encoding="utf-8")

    loop = asyncio.get_running_loop()
    while True:
        line = await loop.run_in_executor(None, sys.stdin.readline)
        if not line:
            break
        line = line.strip()
        if not line:
            continue
        req_id = None
        try:
            req = json.loads(line)
            req_id = req.get("id")
            text = (req.get("text") or "").strip()
            if not text:
                out = {"id": req_id, "error": "Empty text"}
            else:
                res = await synthesize(text)
                out = {"id": req_id, **res}
        except Exception as exc:
            out = {"id": req_id, "error": str(exc)}
        print(json.dumps(out), flush=True)


async def oneshot():
    sys.stdin.reconfigure(encoding="utf-8", errors="replace")
    sys.stdout.reconfigure(encoding="utf-8")
    text = sys.stdin.read().strip()
    if not text:
        print(json.dumps({"error": "Empty text"}))
        return
    print(json.dumps(await synthesize(text)))


if __name__ == "__main__":
    if "--worker" in sys.argv:
        asyncio.run(worker_loop())
    else:
        asyncio.run(oneshot())
