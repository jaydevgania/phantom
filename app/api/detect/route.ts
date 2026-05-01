import { NextResponse } from "next/server";
import { DEMO_DETECTION } from "@/lib/demo-data";
import { saveSwarmIntel } from "@/lib/supabase";
import type { DetectionResult } from "@/lib/types";

export const runtime = "nodejs";

const SCAM_KEYWORDS = [
  "otp",
  "upi",
  "account freeze",
  "account block",
  "rbi",
  "police",
  "verification",
  "urgent",
  "transfer",
  "kyc",
  "suspicious transaction",
  "suspicious activity",
  "blocked",
  "debit",
  "credit",
  "charge",
  "unauthorized",
  "fraud alert",
  "security check",
  "customs",
  "parcel",
  "courier",
  "refund",
  "chargeback",
  "cashback",
  "processing fee",
  "activation fee",
  "fine",
  "loan",
  "prize",
  "lottery",
  "reward",
  "gift card",
  "voucher",
  "amazon",
  "flipkart",
  "olx",
  "quikr",
  "upi pin",
  "pin",
  "cvv",
  "netbanking",
  "banking",
  "aadhar",
  "aadhaar",
  "pan",
  "account update",
  "account upgrade",
  "re-kyc",
  "know your customer",
  "sim block",
  "sim swap",
  "number port",
  "port out",
  "kyc update",
  "video kyc",
  "link",
  "click",
  "download",
  "install",
  "apk",
  "app install",
  "anydesk",
  "teamviewer",
  "quick support",
  "screen share",
  "remote access",
  "bank officer",
  "income tax",
  "gst",
  "passport",
  "emi",
  "overdue",
  "late fee",
  "payment due",
  "immediately",
  "within 2 hours",
  "last warning",
  "screen share",
  "remote access",
  "case number"
];

function withTimeout<T>(promise: Promise<T>, ms = 2400): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("Timed out")), ms);
    promise
      .then((value) => resolve(value))
      .catch((error) => reject(error))
      .finally(() => clearTimeout(timer));
  });
}

function scoreTranscript(transcript: string): DetectionResult {
  const lower = transcript.toLowerCase();
  const found = SCAM_KEYWORDS.filter((keyword) => lower.includes(keyword));
  const score = Math.min(96, found.length ? 32 + found.length * 9 : 12);
  const scamType =
    /rbi|bank|kyc|account/i.test(transcript)
      ? "Bank KYC / RBI impersonation"
      : /courier|parcel|customs/i.test(transcript)
        ? "Courier / customs threat"
      : /electricity|power|bill/i.test(transcript)
          ? "Utility disconnection scam"
          : /refund|cashback|insurance/i.test(transcript)
            ? "Refund / processing fee scam"
            : /prize|lottery|reward/i.test(transcript)
              ? "Prize bait scam"
          : "Social engineering scam";

  return {
    transcript,
    score,
    scam_type: scamType,
    key_phrases: found.length ? found : DEMO_DETECTION.key_phrases,
    should_engage: score >= 75
  };
}

async function trySarvamTranscription(file: File | null) {
  const endpoint = process.env.SARVAM_STT_ENDPOINT;
  const key = process.env.SARVAM_API_KEY;

  if (!endpoint || !key || !file) return null;

  const form = new FormData();
  form.append("file", file);
  form.append("language_code", process.env.SARVAM_LANGUAGE_CODE ?? "hi-IN");

  const response = await withTimeout(
    fetch(endpoint, {
      method: "POST",
      headers: {
        "api-subscription-key": key
      },
      body: form
    })
  );

  if (!response.ok) return null;

  const data = (await response.json()) as {
    transcript?: string;
    text?: string;
    data?: { transcript?: string; text?: string };
  };

  return (
    data.transcript ??
    data.text ??
    data.data?.transcript ??
    data.data?.text ??
    null
  );
}

async function tryOpenAiDetection(transcript: string) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;

  const response = await withTimeout(
    fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL ?? "gpt-4o-mini",
        temperature: 0.1,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content:
              "Classify scam-call transcripts. Return JSON with score number 0-100, scam_type string, key_phrases string array, should_engage boolean."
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

  const content = data.choices?.[0]?.message?.content;
  if (!content) return null;

  const parsed = JSON.parse(content) as Omit<DetectionResult, "transcript">;
  return {
    transcript,
    score: Math.max(0, Math.min(100, Number(parsed.score) || 0)),
    scam_type: parsed.scam_type || "Social engineering scam",
    key_phrases: Array.isArray(parsed.key_phrases)
      ? parsed.key_phrases
      : DEMO_DETECTION.key_phrases,
    should_engage: Boolean(parsed.should_engage ?? Number(parsed.score) >= 75)
  } satisfies DetectionResult;
}

export async function POST(request: Request) {
  const contentType = request.headers.get("content-type") ?? "";
  let textInput = "";
  let liveMode = true;
  let uploadedFile: File | null = null;

  if (contentType.includes("application/json")) {
    const body = (await request.json().catch(() => ({}))) as {
      text?: string;
      liveMode?: boolean;
    };
    textInput = body.text?.trim() ?? "";
    liveMode = body.liveMode ?? true;
  } else {
    const formData = await request.formData();
    const file = formData.get("audio");
    liveMode = formData.get("liveMode") !== "false";
    uploadedFile = file instanceof File ? file : null;
  }

  let result = DEMO_DETECTION;

  if (textInput) {
    try {
      result =
        liveMode
          ? (await tryOpenAiDetection(textInput)) ?? scoreTranscript(textInput)
          : scoreTranscript(textInput);
    } catch {
      result = scoreTranscript(textInput);
    }
  } else if (liveMode) {
    try {
      const transcript =
        (await trySarvamTranscription(uploadedFile)) ?? DEMO_DETECTION.transcript;
      result = (await tryOpenAiDetection(transcript)) ?? scoreTranscript(transcript);
    } catch {
      result = DEMO_DETECTION;
    }
  }

  void saveSwarmIntel({
    scam_type: result.scam_type,
    key_phrases: result.key_phrases,
    payment_ask: "10,500 to secure-kvc@okaxis",
    tactics: ["authority impersonation", "urgency", "fear"]
  });

  return NextResponse.json(result);
}
