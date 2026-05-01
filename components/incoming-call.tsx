import { PhoneCall, PhoneOff, ShieldAlert } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { SimulationStage } from "@/lib/types";

type IncomingCallProps = {
  stage: SimulationStage;
  score: number;
  callTerminated?: boolean;
  onCutCall?: () => void;
};

export function IncomingCall({
  stage,
  score,
  callTerminated = false,
  onCutCall
}: IncomingCallProps) {
  const active = stage !== "idle";
  const threat = score >= 75;

  if (!active) return null;

  return (
    <section className="glass-panel relative overflow-hidden rounded-lg border border-white/10 p-4 shadow-2xl">
      <div className="absolute inset-0 opacity-50">
        <div className="absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-cyan-300/10 to-transparent" />
        <div className="absolute left-0 top-0 h-full w-full animate-scan-line bg-gradient-to-b from-transparent via-cyan-300/10 to-transparent" />
      </div>
      <div className="relative flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-4">
          <div className="relative flex size-14 items-center justify-center rounded-full border border-cyan-300/35 bg-cyan-300/12">
            <span className="absolute inset-0 rounded-full border border-cyan-300/50 animate-pulse-ring" />
            <PhoneCall className="size-6 text-cyan-100" />
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-slate-400">
              {callTerminated
                ? "Call Terminated"
                : stage === "listening"
                ? "Live Protection Active"
                : "Incoming Call Detected"}
            </p>
            <h2 className="text-2xl font-bold text-white">
              {callTerminated
                ? "Connection Closed"
                : stage === "listening"
                  ? "Real-Time Call Monitor"
                  : "Unknown Number"}
            </h2>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Badge variant={callTerminated || threat ? "destructive" : "default"}>
            {callTerminated ? (
              <>
                <PhoneOff className="mr-2 size-3.5" />
                Call Cut
              </>
            ) : threat ? (
              <>
                <ShieldAlert className="mr-2 size-3.5" />
                Threat Detected
              </>
            ) : (
              "Ringing analysis active"
            )}
          </Badge>
          <Badge variant="outline">
            {callTerminated
              ? "Terminated"
              : stage === "conversation" || stage === "summary"
                ? "Phantom Engaged"
                : stage === "listening"
                  ? "Listening"
                  : score >= 75
                    ? "Engaging Phantom"
                    : "Listening"}
          </Badge>
          {!callTerminated && onCutCall ? (
            <Button variant="destructive" size="sm" onClick={onCutCall}>
              <PhoneOff className="size-4" />
              Cut Call
            </Button>
          ) : null}
        </div>
      </div>
    </section>
  );
}
