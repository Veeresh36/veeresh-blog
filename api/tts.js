const ALLOWED_VOICES = new Set([
  "Kore",
  "Puck",
  "Charon",
  "Fenrir",
  "Aoede",
  "Zephyr",
  "Sulafat",
  "Achird",
  "Orus",
  "Leda",
]);

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(501).json({
      error: "GEMINI_API_KEY is not configured on the server",
      fallback: true,
    });
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
    const rawText = typeof body.text === "string" ? body.text.trim() : "";
    if (!rawText) {
      return res.status(400).json({ error: "Missing text" });
    }

    // Keep each TTS request concise for fast latency & serverless timeouts
    const text = rawText.slice(0, 3500);
    const voice = ALLOWED_VOICES.has(body.voiceName) ? body.voiceName : "Charon";
    const style =
      body.accent === "indian"
        ? "deep, smooth, calm, authoritative Indian English male narrator speaking with measured pauses, warm baritone resonance, and clear Indian English diction"
        : "warm, relaxed, natural human narrator reading a blog post aloud with conversational pacing and natural inflection";

    const upstream = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/interactions",
      {
        method: "POST",
        headers: {
          "x-goog-api-key": apiKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "gemini-3.8-flash-tts",
          input: [
            {
              type: "user_input",
              content: [
                {
                  type: "text",
                  text,
                  annotations: [
                    {
                      type: "speech_metadata",
                      style,
                    },
                  ],
                },
              ],
            },
          ],
          response_format: { type: "audio" },
          generation_config: {
            speech_config: [{ voice }],
          },
        }),
      }
    );

    if (!upstream.ok) {
      const errText = await upstream.text();
      return res.status(502).json({
        error: `Gemini TTS request failed (${upstream.status})`,
        details: errText.slice(0, 400),
        fallback: true,
      });
    }

    const data = await upstream.json();
    const steps = Array.isArray(data.steps) ? data.steps : [];
    let audioBase64 = null;
    for (let i = steps.length - 1; i >= 0; i -= 1) {
      const step = steps[i];
      if (step?.type === "model_output" && Array.isArray(step.content)) {
        for (let j = step.content.length - 1; j >= 0; j -= 1) {
          const item = step.content[j];
          if (item?.type === "audio" && item.data) {
            audioBase64 = item.data;
            break;
          }
        }
      }
      if (audioBase64) break;
    }

    if (!audioBase64) {
      return res.status(502).json({
        error: "No audio returned by Gemini TTS",
        fallback: true,
      });
    }

    const audioBuffer = Buffer.from(audioBase64, "base64");
    res.setHeader("Content-Type", "audio/wav");
    res.setHeader("Cache-Control", "private, max-age=3600");
    return res.status(200).send(audioBuffer);
  } catch (err) {
    return res.status(500).json({
      error: err?.message || "Unexpected TTS error",
      fallback: true,
    });
  }
}
