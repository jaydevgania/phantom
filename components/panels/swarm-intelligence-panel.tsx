"use client";

import { Activity, RadioTower } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import type { SwarmEntry } from "@/lib/types";

type SwarmIntelligencePanelProps = {
  entries: SwarmEntry[];
  totalCount: number;
  connected: boolean;
};

export function SwarmIntelligencePanel({
  entries,
  totalCount,
  connected
}: SwarmIntelligencePanelProps) {
  return (
    <Card className="glass-panel min-h-[430px] overflow-hidden">
      <CardHeader className="flex-row items-start justify-between gap-4">
        <div>
          <CardTitle className="text-emerald-100">Swarm Intelligence Panel</CardTitle>
          <CardDescription>Live scam patterns from the mesh</CardDescription>
        </div>
        <Badge variant={connected ? "secondary" : "outline"}>
          <RadioTower className="mr-2 size-3.5" />
          {connected ? "SSE live" : "Polling"}
        </Badge>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="rounded-lg border border-emerald-300/20 bg-emerald-300/10 p-4">
          <p className="text-xs uppercase tracking-[0.18em] text-emerald-200/75">
            Users protected
          </p>
          <p className="mt-1 text-4xl font-black text-emerald-100">
            {totalCount.toLocaleString()}
          </p>
        </div>

        <div className="space-y-3">
          {entries.map((entry) => (
            <div
              key={`${entry.id}-${entry.created_at}`}
              className="animate-enter-up rounded-md border border-white/10 bg-slate-950/45 p-3"
            >
              <div className="mb-2 flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-slate-100">{entry.scam_type}</p>
                  <p className="mt-1 text-xs text-slate-500">
                    Payment request: {entry.payment_ask}
                  </p>
                </div>
                <Activity className="mt-1 size-4 shrink-0 text-emerald-200" />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {entry.key_phrases.map((phrase) => (
                  <span
                    key={phrase}
                    className="rounded border border-red-300/20 bg-red-500/10 px-2 py-1 text-[11px] font-semibold text-red-100"
                  >
                    {phrase}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
