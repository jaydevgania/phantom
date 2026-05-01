"use client";

import { Lock, Unlock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type PrivacyGateProps = {
  score: number;
};

export function PrivacyGate({ score }: PrivacyGateProps) {
  const opened = score >= 60;

  return (
    <section
      className={cn(
        "glass-panel relative overflow-hidden rounded-lg border p-4 shadow-xl transition-all",
        opened
          ? "border-red-300/30 shadow-red-glow"
          : "border-cyan-300/20 shadow-cyan-glow"
      )}
    >
      {opened ? (
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-red-300 to-transparent" />
      ) : null}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div
            className={cn(
              "flex size-12 items-center justify-center rounded-md border transition-transform",
              opened
                ? "rotate-6 scale-110 border-red-300/40 bg-red-500/14"
                : "border-cyan-300/30 bg-cyan-300/12"
            )}
          >
            {opened ? (
              <Unlock className="size-6 text-red-100" />
            ) : (
              <Lock className="size-6 text-cyan-100" />
            )}
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-slate-500">
              Privacy gate
            </p>
            <p className="text-lg font-black text-white">
              {opened ? "🔓 Gate opened at score 60" : "🔒 not recording"}
            </p>
            <p className="text-sm text-slate-400">
              {opened
                ? "Raw audio still stays off. Only live transcript signals are used."
                : "Live protection listens for scam signals without storing raw audio."}
            </p>
          </div>
        </div>
        <Badge variant={opened ? "destructive" : "default"}>
          {opened ? "Privacy threshold crossed" : "Locked"}
        </Badge>
      </div>
    </section>
  );
}
