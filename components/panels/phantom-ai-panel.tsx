"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { Bot, Clock, PhoneForwarded, Send, Volume2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import type { ConversationMessage, SimulationStage } from "@/lib/types";
import { cn } from "@/lib/utils";

type PhantomAIPanelProps = {
  conversation: ConversationMessage[];
  stage: SimulationStage;
  score: number;
  timeWasted: number;
  onPlayAudio: (text: string, audioUrl?: string) => void;
  onCallerTurn: (text: string) => Promise<void>;
};

function TypingDots() {
  return (
    <span className="inline-flex items-center gap-1">
      <span className="size-1.5 rounded-full bg-current animate-soft-blink" />
      <span className="size-1.5 rounded-full bg-current animate-soft-blink [animation-delay:140ms]" />
      <span className="size-1.5 rounded-full bg-current animate-soft-blink [animation-delay:280ms]" />
    </span>
  );
}

export function PhantomAIPanel({
  conversation,
  stage,
  score,
  timeWasted,
  onPlayAudio,
  onCallerTurn
}: PhantomAIPanelProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [callerText, setCallerText] = useState("");
  const [sending, setSending] = useState(false);
  const engaged = score >= 75 || stage === "conversation" || stage === "summary";
  const canTalk = engaged && stage !== "summary";

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth"
    });
  }, [conversation]);

  async function handleCallerTurn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = callerText.trim();
    if (!text || sending || !canTalk) return;
    setCallerText("");
    setSending(true);
    try {
      await onCallerTurn(text);
    } finally {
      setSending(false);
    }
  }

  return (
    <Card
      className={cn(
        "glass-panel min-h-[430px] overflow-hidden",
        engaged && "border-cyan-300/25 shadow-cyan-glow"
      )}
    >
      <CardHeader className="flex-row items-start justify-between gap-4">
        <div>
          <CardTitle className="text-teal-100">Phantom AI Panel</CardTitle>
          <CardDescription>Sushila Aunty live engagement</CardDescription>
        </div>
        <Badge variant={engaged ? "default" : "outline"}>
          <PhoneForwarded className="mr-2 size-3.5" />
          {engaged ? "Phantom Engaged" : "Standby"}
        </Badge>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-md border border-white/10 bg-slate-950/45 p-3">
            <p className="text-xs uppercase tracking-[0.18em] text-slate-500">
              Persona
            </p>
            <p className="mt-1 font-semibold text-slate-100">Sushila Aunty</p>
          </div>
          <div className="rounded-md border border-white/10 bg-slate-950/45 p-3">
            <p className="flex items-center gap-1 text-xs uppercase tracking-[0.18em] text-slate-500">
              <Clock className="size-3" />
              Time wasted
            </p>
            <p className="mt-1 font-semibold text-amber-100">{timeWasted}s</p>
          </div>
        </div>

        <div
          ref={scrollRef}
          className="no-scrollbar h-[238px] overflow-y-auto rounded-md border border-white/10 bg-slate-950/55 p-3"
        >
          {conversation.length === 0 ? (
            <div className="flex h-full items-center justify-center text-sm text-slate-500">
              Waiting for threat threshold.
            </div>
          ) : (
            <div className="space-y-3">
              {conversation.map((message) => {
                const phantom = message.role === "phantom";
                return (
                  <div
                    key={message.id}
                    className={cn(
                      "flex",
                      phantom ? "justify-end" : "justify-start"
                    )}
                  >
                    <div
                      className={cn(
                        "max-w-[82%] rounded-lg border px-3 py-2 text-sm leading-6",
                        phantom
                          ? "border-cyan-300/25 bg-cyan-300/12 text-cyan-50"
                          : "border-red-300/20 bg-red-500/10 text-red-50"
                      )}
                    >
                      <div className="mb-1 flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-[0.14em] opacity-75">
                          {phantom ? <Bot className="size-3" /> : null}
                          {phantom ? "Phantom" : "Scammer"}
                        </span>
                        {phantom ? (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-7 text-cyan-100 hover:bg-cyan-300/10"
                            title="Replay Phantom audio"
                            onClick={() => onPlayAudio(message.text, message.audioUrl)}
                          >
                            <Volume2 className="size-3.5" />
                          </Button>
                        ) : null}
                      </div>
                      <p>{message.text || <TypingDots />}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <form className="flex gap-2" onSubmit={handleCallerTurn}>
          <input
            value={callerText}
            onChange={(event) => setCallerText(event.target.value)}
            disabled={!canTalk || sending}
            placeholder={
              canTalk
                ? "Type what the caller says next"
                : "Phantom opens after high-risk detection"
            }
            className="min-h-10 flex-1 rounded-md border border-white/10 bg-slate-950/60 px-3 text-sm text-slate-100 outline-none ring-cyan-300/0 transition placeholder:text-slate-500 focus:ring-2 disabled:cursor-not-allowed disabled:opacity-60"
          />
          <Button type="submit" disabled={!canTalk || sending || !callerText.trim()}>
            <Send className="size-4" />
            Reply
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
