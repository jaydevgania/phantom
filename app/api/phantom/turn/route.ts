import { NextResponse } from "next/server";
import { getDemoPhantomReply } from "@/lib/demo-data";
import type { ConversationMessage } from "@/lib/types";

export const runtime = "nodejs";

function withTimeout<T>(promise: Promise<T>, ms = 2400): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("Timed out")), ms);
    promise
      .then((value) => resolve(value))
      .catch((error) => reject(error))
      .finally(() => clearTimeout(timer));
  });
}

async function tryOpenAiReply(
  conversation: ConversationMessage[],
  scammerUtterance: string
) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;

  const transcript = conversation
    .map((message) => `${message.role}: ${message.text}`)
    .concat(`scammer: ${scammerUtterance}`)
    .join("\n");

  const response = await withTimeout(
    fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL ?? "gpt-4o-mini",
        temperature: 0.7,
        messages: [
          {
            role: "system",
            content:
              "You are Phantom Mesh's phone persona: Sushila Aunty, an elderly Indian woman speaking Hinglish. Stall scammers, sound plausible, never reveal real personal data, never provide OTPs, and keep replies under 35 words."
          },
          {
            role: "user",
            content: transcript
          }
        ]
      })
    })
  );

  if (!response.ok) return null;
  const data = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };

  return data.choices?.[0]?.message?.content?.trim() ?? null;
}

async function tryElevenLabsAudio(text: string) {
  const apiKey = process.env.ELEVENLABS_API_KEY;
  const voiceId = process.env.ELEVENLABS_VOICE_ID;
  if (!apiKey || !voiceId) return null;

  const response = await withTimeout(
    fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
      method: "POST",
      headers: {
        "xi-api-key": apiKey,
        "Content-Type": "application/json",
        Accept: "audio/mpeg"
      },
      body: JSON.stringify({
        text,
        model_id: "eleven_multilingual_v2",
        voice_settings: {
          stability: 0.58,
          similarity_boost: 0.72
        }
      })
    }),
    2600
  );

  if (!response.ok) return null;
  const arrayBuffer = await response.arrayBuffer();
  const base64 = Buffer.from(arrayBuffer).toString("base64");
  return `data:audio/mpeg;base64,${base64}`;
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as {
    conversation?: ConversationMessage[];
    scammer_utterance?: string;
    liveMode?: boolean;
  };

  const conversation = Array.isArray(body.conversation) ? body.conversation : [];
  const liveMode = body.liveMode ?? true;

  let reply = getDemoPhantomReply(conversation.length);
  if (liveMode) {
    try {
      reply =
        (await tryOpenAiReply(conversation, body.scammer_utterance ?? "")) ?? reply;
    } catch {
      reply = getDemoPhantomReply(conversation.length);
    }
  }

  let audioUrl = "mock://browser-speech/phantom";
  if (liveMode) {
    try {
      audioUrl = (await tryElevenLabsAudio(reply)) ?? audioUrl;
    } catch {
      audioUrl = "mock://browser-speech/phantom";
    }
  }

  return NextResponse.json({
    phantom_reply_text: reply,
    phantom_audio_url: audioUrl
  });
}
