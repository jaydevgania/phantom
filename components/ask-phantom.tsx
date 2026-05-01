"use client";

import { FormEvent, useState } from "react";
import { Bot, MessageCircle, Send } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import type { AskPhantomMessage, DetectionResult } from "@/lib/types";
import { cn } from "@/lib/utils";

type AskPhantomProps = {
  compact?: boolean;
};

type AskPhantomMeta = {
  risk_level?: string;
  scam_type?: string;
  key_signals?: string[];
  actions?: string[];
};

type AskPhantomLocalMessage = AskPhantomMessage & {
  meta?: AskPhantomMeta;
};

type AskPhantomApiResponse = {
  ok: boolean;
  answer?: string;
  risk_level?: "low" | "medium" | "high" | "unknown";
  scam_type?: string;
  key_signals?: string[];
  actions?: string[];
  refusal?: boolean;
  error?: string;
};

function isOutOfScope(input: string) {
  const schemeIntent = /scheme|yojana|subsidy|pension|scholarship|benefit|apply/i;
  const scamContext = /call|otp|upi|payment|link|bank|courier|police|fraud|scam|message|number/i;
  return schemeIntent.test(input) && !scamContext.test(input);
}

function buildAnswer(result: DetectionResult) {
  if (result.score >= 75) {
    return `Very likely a scam. I see ${result.key_phrases
      .slice(0, 3)
      .join(", ")}. Type: ${result.scam_type}. Do not share OTPs, payment handles, or remote access.`;
  }
  if (result.score >= 50) {
    return `Suspicious. The strongest signals are ${result.key_phrases
      .slice(0, 3)
      .join(", ")}. Verify independently before responding.`;
  }
  return "Not enough scam signals yet. Tell me what the caller asked for: money, OTP, link click, app install, or urgency.";
}

export function AskPhantom({ compact = false }: AskPhantomProps) {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<AskPhantomLocalMessage[]>([
    {
      id: "seed",
      role: "phantom",
      text: "Describe a call or message. I will only identify scam signals."
    }
  ]);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = input.trim();
    if (!text || loading) return;

    const userMessage: AskPhantomLocalMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text
    };
    setMessages((current) => [...current, userMessage]);
    setInput("");
    setLoading(true);

    const pendingId = `p-${Date.now()}`;
    setMessages((current) => [
      ...current,
      { id: pendingId, role: "phantom", text: "Analyzing scam signals..." }
    ]);

    if (isOutOfScope(text)) {
      setMessages((current) =>
        current.map((message) =>
          message.id === pendingId
            ? {
                ...message,
                text:
                  "I can only help identify scam signals in calls or messages. Describe the caller claim, payment request, OTP, link, or pressure tactic."
              }
            : message
        )
      );
      setLoading(false);
      return;
    }

    try {
      const response = await fetch("/api/ask-phantom", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text })
      });
      const result = (await response.json()) as AskPhantomApiResponse;
      if (!response.ok || !result.ok) {
        throw new Error(result.error ?? "Ask Phantom could not respond.");
      }

      setMessages((current) =>
        current.map((message) =>
          message.id === pendingId
            ? {
                ...message,
                text:
                  result.refusal
                    ? "I can only help identify scam signals in calls or messages. Describe the caller claim, payment request, OTP, link, or pressure tactic."
                    : result.answer ?? "I need more details about the call.",
                meta: result.refusal
                  ? undefined
                  : {
                      risk_level: result.risk_level,
                      scam_type: result.scam_type,
                      key_signals: result.key_signals,
                      actions: result.actions
                    }
              }
            : message
        )
      );
    } catch {
      try {
        const fallback = await fetch("/api/detect", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text, liveMode: false })
        });
        const result = (await fallback.json()) as DetectionResult;
        setMessages((current) =>
          current.map((message) =>
            message.id === pendingId
              ? {
                  ...message,
                  text: buildAnswer(result),
                  meta: {
                    risk_level: result.score >= 75 ? "high" : result.score >= 50 ? "medium" : "low",
                    scam_type: result.scam_type,
                    key_signals: result.key_phrases,
                    actions: [
                      "Do not share OTPs or PINs",
                      "Verify via official numbers",
                      "Avoid payment or app installs"
                    ]
                  }
                }
              : message
          )
        );
      } catch {
        setMessages((current) =>
          current.map((message) =>
            message.id === pendingId
              ? {
                  ...message,
                  text:
                    "I could not analyze that right now. If the caller asks for OTP, payment, remote access, or secrecy, treat it as high risk."
                }
              : message
          )
        );
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className={cn("glass-panel overflow-hidden", compact && "min-h-[430px]")}>
      <CardHeader className="flex-row items-start justify-between gap-4">
        <div>
          <CardTitle className="text-teal-100">Ask Phantom</CardTitle>
          <CardDescription>Scam identification only</CardDescription>
        </div>
        <Badge variant="secondary">
          <MessageCircle className="mr-2 size-3.5" />
          Narrow scope
        </Badge>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="no-scrollbar flex max-h-72 flex-col gap-3 overflow-y-auto rounded-md border border-white/10 bg-slate-950/45 p-3">
          {messages.map((message) => {
            const phantom = message.role === "phantom";
            return (
              <div
                key={message.id}
                className={cn("flex", phantom ? "justify-start" : "justify-end")}
              >
                <div
                  className={cn(
                    "max-w-[86%] rounded-lg border px-3 py-2 text-sm leading-6",
                    phantom
                      ? "border-cyan-300/25 bg-cyan-300/12 text-cyan-50"
                      : "border-white/10 bg-white/8 text-slate-100"
                  )}
                >
                  {phantom ? (
                    <span className="mb-1 inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-[0.14em] opacity-75">
                      <Bot className="size-3" />
                      Phantom
                    </span>
                  ) : null}
                  <p>{message.text}</p>
                  {phantom && message.meta ? (
                    <div className="mt-2 rounded-md border border-white/10 bg-slate-950/50 px-2 py-2 text-xs text-slate-200">
                      <div className="flex flex-wrap gap-2">
                        <span className="rounded-full border border-cyan-300/30 px-2 py-0.5 text-cyan-100">
                          Risk: {message.meta.risk_level ?? "unknown"}
                        </span>
                        {message.meta.scam_type ? (
                          <span className="rounded-full border border-white/10 px-2 py-0.5 text-slate-200">
                            {message.meta.scam_type}
                          </span>
                        ) : null}
                      </div>
                      {message.meta.key_signals?.length ? (
                        <p className="mt-2 text-slate-300">
                          Signals: {message.meta.key_signals.slice(0, 4).join(", ")}
                        </p>
                      ) : null}
                      {message.meta.actions?.length ? (
                        <p className="mt-1 text-slate-300">
                          Actions: {message.meta.actions.slice(0, 3).join(" · ")}
                        </p>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>

        <form className="flex gap-2" onSubmit={handleSubmit}>
          <input
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Example: caller asked for OTP to unblock my bank account"
            className="min-h-10 flex-1 rounded-md border border-white/10 bg-slate-950/60 px-3 text-sm text-slate-100 outline-none ring-cyan-300/0 transition focus:ring-2"
          />
          <Button type="submit" disabled={loading}>
            <Send className="size-4" />
            Ask
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
