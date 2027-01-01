import { tutorPrompt, summaryPrompt } from "../../../lib/prompt";
import { limited } from "../../../lib/limit";

const PROVIDERS = {
    xai: { url: "https://api.x.ai/v1", key: "XAI_API_KEY", model: "grok-4.7" },
    groq: {
        url: "https://api.groq.com/openai/v1",
        key: "GROQ_API_KEY",
        model: "openai/gpt-oss-120b",
    },
};

const clip = (v, n) => String(v ?? "").slice(0, n);
const fail = (error, status) => Response.json({ error }, { status });

export async function POST(req) {
    const blocked = limited(req);
    if (blocked) return blocked;
    
    const p = PROVIDERS[process.env.AI_PROVIDER || "xai"];
    if (!p) return fail('AI_PROVIDER must be "xai" or "groq".', 500);
    const apiKey = process.env[p.key];
    if (!apiKey) return fail(`Add ${p.key} to .env.local and restart.`, 500);

    let body;
    try {
        body = await req.json();
    } catch {
        return fail("Bad request.", 400);
    }
    const { profile = {}, history = [], action } = body || {};
    if (!Array.isArray(history) || !Array.isArray(profile.notes ?? []))
        return fail("Bad request.", 400);

    const messages = [
        {
            role: "system",
            content: tutorPrompt({
                name: clip(profile.name, 40),
                level: clip(profile.level, 40),
                native: clip(profile.native, 30),
                topic: clip(profile.topic, 100),
                notes: (profile.notes ?? [])
                    .slice(-12)
                    .map((n) => clip(n, 150)),
            }),
        },
        ...history.slice(-20).map((m) => ({
            role: m?.role === "assistant" ? "assistant" : "user",
            content:
                m?.role === "assistant"
                    ? clip(m.text, 600)
                    : `(${m?.typed ? "typed" : "spoken"}) ${clip(m?.text, 600)}`,
        })),
    ];
    if (action === "summary")
        messages.push({ role: "system", content: summaryPrompt });
    else if (!history.length)
        messages.push({
            role: "user",
            content: "Start the lesson. Greet me and ask your first question.",
        });

    // Retry once: models occasionally return broken JSON.
    for (let attempt = 0; attempt < 2; attempt++) {
        try {
            const res = await fetch(
                `${process.env.AI_BASE_URL || p.url}/chat/completions`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${apiKey}`,
                    },
                    body: JSON.stringify({
                        model: process.env.AI_MODEL || p.model,
                        messages,
                        response_format: { type: "json_object" },
                        reasoning_effort: "low",
                        max_completion_tokens: 2000,
                    }),
                    signal: AbortSignal.timeout(45000),
                },
            );
            if (!res.ok) {
                console.error("AI error", res.status, await res.text());
                if (res.status === 429)
                    return fail(
                        "Too many requests. Wait a minute and try again.",
                        429,
                    );
                return fail(
                    `The AI service returned ${res.status}. Check your key, credits and model.`,
                    502,
                );
            }
            const data = JSON.parse(
                (await res.json()).choices[0].message.content,
            );
            if (action === "summary" ? data.praise : data.reply)
                return Response.json(data);
        } catch (e) {
            console.error(e);
        }
    }
    return fail("The tutor could not answer. Please try again.", 502);
}
