"use client";

import { useMemo, useRef, useState } from "react";
import { AlertTriangle, FileAudio, Play, Upload } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import type { DetectionResult, SimulationStage } from "@/lib/types";
import { cn } from "@/lib/utils";

type DetectionPanelProps = {
  detection: DetectionResult | null;
  transcript: string;
  score: number;
  stage: SimulationStage;
  showUpload?: boolean;
  liveListening?: boolean;
  liveStatus?: string;
  onStartLiveProtection?: () => void;
  onStartSimulation: () => void;
  onAnalyzeUpload: (file: File) => void;
};

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function HighlightedTranscript({
  text,
  phrases
}: {
  text: string;
  phrases: string[];
}) {
  const parts = useMemo(() => {
    const activePhrases = phrases.filter(Boolean);
    if (!text || activePhrases.length === 0) return [text];

    const pattern = new RegExp(
      `(${activePhrases.map(escapeRegex).join("|")})`,
      "gi"
    );

    return text.split(pattern).filter(Boolean);
  }, [phrases, text]);

  const lowerPhrases = phrases.map((phrase) => phrase.toLowerCase());

  return (
    <>
      {parts.map((part, index) => {
        const matched = lowerPhrases.includes(part.toLowerCase());
        return (
          <span
            // eslint-disable-next-line react/no-array-index-key
            key={`${part}-${index}`}
            className={matched ? "rounded bg-red-500/14 px-1 text-red-200" : ""}
          >
            {part}
          </span>
        );
      })}
    </>
  );
}

export function DetectionPanel({
  detection,
  transcript,
  score,
  stage,
  showUpload = true,
  liveListening = false,
  liveStatus = "Standing by",
  onStartLiveProtection,
  onStartSimulation,
  onAnalyzeUpload
}: DetectionPanelProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const detecting = stage === "detecting" || stage === "incoming";
  const threat = score >= 75;

  return (
    <Card
      className={cn(
        "glass-panel min-h-[430px] overflow-hidden",
        threat && "border-red-300/25 shadow-red-glow"
      )}
    >
      <CardHeader className="flex-row items-start justify-between gap-4">
        <div>
          <CardTitle className="text-cyan-100">Detection Panel</CardTitle>
          <CardDescription>Audio intake and live classification</CardDescription>
        </div>
        <Badge variant={threat ? "destructive" : detecting ? "warning" : "default"}>
          {threat ? "Threat score high" : detecting ? "Analyzing" : "Ready"}
        </Badge>
      </CardHeader>

      <CardContent className="space-y-5">
        {showUpload ? (
          <div className="grid gap-3 sm:grid-cols-2">
            <Button variant="secondary" onClick={onStartSimulation}>
              <Play className="size-4" />
              Cinematic Audio
            </Button>
            <Button variant="outline" onClick={() => inputRef.current?.click()}>
              <Upload className="size-4" />
              Upload .mp3
            </Button>
            <input
              ref={inputRef}
              type="file"
              accept="audio/mpeg,audio/mp3,.mp3"
              className="hidden"
              onChange={(event) => {
                const file = event.target.files?.[0] ?? null;
                setSelectedFile(file);
                if (file) onAnalyzeUpload(file);
              }}
            />
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            <Button onClick={onStartLiveProtection}>
              <FileAudio className="size-4" />
              Start Live Protection
            </Button>
            <Button variant="outline" onClick={onStartSimulation}>
              <Play className="size-4" />
              Cinematic Drill
            </Button>
          </div>
        )}

        {!showUpload ? (
          <div className="rounded-md border border-white/10 bg-slate-950/45 px-3 py-2 text-sm text-slate-300">
            <span className={cn(liveListening && "text-emerald-100")}>
              {liveStatus}
            </span>
          </div>
        ) : null}

        {selectedFile ? (
          <div className="flex items-center gap-3 rounded-md border border-white/10 bg-slate-950/45 px-3 py-2 text-sm text-slate-300">
            <FileAudio className="size-4 text-cyan-200" />
            <span className="truncate">{selectedFile.name}</span>
          </div>
        ) : null}

        <div className="space-y-2">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-slate-500">
                Threat score
              </p>
            <p className={cn("text-4xl font-black", threat ? "threat-text" : "text-cyan-100")}>
                {Math.round(score)}
              </p>
            </div>
            <Badge variant="outline">Live source</Badge>
          </div>
          <Progress value={score} danger={threat} />
        </div>

        <div className="rounded-md border border-white/10 bg-slate-950/50 p-4">
          <div className="mb-3 flex items-center justify-between gap-3">
            <p className="text-xs uppercase tracking-[0.18em] text-slate-500">
              Transcript
            </p>
            {threat ? (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-200">
                <AlertTriangle className="size-3.5" />
                Threat Detected
              </span>
            ) : null}
          </div>

          {detecting && !transcript ? (
            <div className="space-y-2">
              <Skeleton className="h-4 w-11/12" />
              <Skeleton className="h-4 w-9/12" />
              <Skeleton className="h-4 w-10/12" />
            </div>
          ) : (
            <p className="min-h-[112px] text-sm leading-7 text-slate-200">
              {transcript ? (
                <HighlightedTranscript
                  text={transcript}
                  phrases={detection?.key_phrases ?? []}
                />
              ) : (
                <span className="text-slate-500">Awaiting call audio.</span>
              )}
              {detecting ? (
                <span className="ml-1 inline-block h-4 w-2 translate-y-0.5 animate-soft-blink bg-cyan-200" />
              ) : null}
            </p>
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-md border border-white/10 bg-white/5 p-3">
            <p className="text-xs uppercase tracking-[0.18em] text-slate-500">
              Scam type
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-100">
              {detection?.scam_type ?? "Pending"}
            </p>
          </div>
          <div className="rounded-md border border-white/10 bg-white/5 p-3">
            <p className="text-xs uppercase tracking-[0.18em] text-slate-500">
              Engagement
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-100">
              {detection?.should_engage || threat ? "Phantom armed" : "Monitoring"}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
