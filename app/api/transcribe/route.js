import { limited } from "../../../lib/limit";

const fail = (error, status) => Response.json({ error }, { status });

export async function POST(req) {
    const blocked = limited(req);
    if (blocked) return blocked;
    
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey)
        return fail("Add GROQ_API_KEY to .env.local and restart.", 500);

    let audio;
    try {
        audio = (await req.formData()).get("audio");
    } catch {
        return fail("Bad request.", 400);
    }
    if (!audio?.size)
        return fail("No sound was recorded. Check your microphone.", 400);
    if (audio.size > 4_000_000)
        return fail("That was too long. Say a shorter answer.", 413);

    const form = new FormData();
    form.append("file", audio, audio.name);
    form.append("model", "whisper-large-v3-turbo");
    form.append("language", "en");
    form.append("response_format", "verbose_json");

    try {
        const res = await fetch(
            `${process.env.AI_BASE_URL || "https://api.groq.com/openai/v1"}/audio/transcriptions`,
            {
                method: "POST",
                headers: { Authorization: `Bearer ${apiKey}` },
                body: form,
                signal: AbortSignal.timeout(30000),
            },
        );
        if (!res.ok) {
            console.error("Transcription error", res.status, await res.text());
            return fail(
                `Speech service returned ${res.status}. See the terminal for details.`,
                502,
            );
        }
        const data = await res.json();
        // Whisper can invent words from silence, so drop segments that are probably not speech.
        const text = data.segments
            ? data.segments
                  .filter((s) => !(s.no_speech_prob > 0.6))
                  .map((s) => s.text)
                  .join("")
                  .trim()
            : (data.text || "").trim();
        return Response.json({ text });
    } catch (e) {
        console.error(e);
        return fail("Could not reach the speech service. Try again.", 502);
    }
}
