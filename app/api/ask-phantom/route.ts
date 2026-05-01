import { NextResponse } from "next/server";

export const runtime = "nodejs";

type AskPhantomResponse = {
  ok: boolean;
  answer: string;
  risk_level: "low" | "medium" | "high" | "unknown";
  scam_type: string;
  key_signals: string[];
  actions: string[];
  refusal?: boolean;
  error?: string;
};

function withTimeout<T>(promise: Promise<T>, ms = 3500): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("Timed out")), ms);
    promise
      .then((value) => resolve(value))
      .catch((error) => reject(error))
      .finally(() => clearTimeout(timer));
  });
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as { text?: string };
  const text = body.text?.trim() ?? "";

  if (!text) {
    return NextResponse.json(
      { ok: false, error: "Describe the call or message first." },
      { status: 400 }
    );
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { ok: false, error: "OPENAI_API_KEY is not configured." },
      { status: 500 }
    );
  }

  try {
    const response = await withTimeout(
      fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: process.env.OPENAI_MODEL ?? "gpt-4o-mini",
          temperature: 0.2,
          max_tokens: 240,
          response_format: { type: "json_object" },
          messages: [
            {
              role: "system",
              content:
                "You are Phantom Mesh: a scam-identification assistant. Only help identify scam signals in calls/messages. If the user asks about unrelated schemes or benefits, refuse and set refusal=true. Return JSON with keys: answer (short, 1-3 sentences), risk_level (low|medium|high|unknown), scam_type, key_signals (array), actions (array), refusal (boolean)."
            },
            {
              role: "user",
              content: text
            }
          ]
        })
      })
    );

    if (!response.ok) {
      const errorText = await response.text().catch(() => "");
      return NextResponse.json(
        {
          ok: false,
          error: errorText || "OpenAI request failed."
        },
        { status: 502 }
      );
    }

    const data = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };

    const content = data.choices?.[0]?.message?.content ?? "";
    const parsed = JSON.parse(content || "{}") as Omit<AskPhantomResponse, "ok">;

    return NextResponse.json({
      ok: true,
      answer: parsed.answer ?? "I need more details about the call or message.",
      risk_level: parsed.risk_level ?? "unknown",
      scam_type: parsed.scam_type ?? "Unknown",
      key_signals: Array.isArray(parsed.key_signals) ? parsed.key_signals : [],
      actions: Array.isArray(parsed.actions) ? parsed.actions : [],
      refusal: Boolean(parsed.refusal)
    } satisfies AskPhantomResponse);
  } catch {
    return NextResponse.json(
      { ok: false, error: "Ask Phantom is temporarily unavailable." },
      { status: 503 }
    );
  }
}
