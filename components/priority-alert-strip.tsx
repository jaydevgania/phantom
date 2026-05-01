"use client";

import { Siren } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { PriorityAlert } from "@/lib/types";

type PriorityAlertStripProps = {
  alerts: PriorityAlert[];
};

export function PriorityAlertStrip({ alerts }: PriorityAlertStripProps) {
  return (
    <section className="glass-panel rounded-lg border border-white/10 p-4 shadow-xl">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex size-9 items-center justify-center rounded-md border border-red-300/30 bg-red-500/12">
            <Siren className="size-4 text-red-100" />
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-slate-500">
              Priority alerts
            </p>
            <p className="font-semibold text-white">Sound thresholds</p>
          </div>
        </div>
        <Badge variant={alerts.length ? "destructive" : "outline"}>
          {alerts.length ? `${alerts.length} fired` : "Armed"}
        </Badge>
      </div>

      <div className="grid gap-2 sm:grid-cols-3">
        {[50, 65, 75].map((score) => {
          const fired = alerts.some((alert) => alert.score === score);
          return (
            <div
              key={score}
              className="rounded-md border border-white/10 bg-slate-950/45 px-3 py-2"
            >
              <p className="text-xs uppercase tracking-[0.18em] text-slate-500">
                Score {score}
              </p>
              <p className={fired ? "font-semibold text-red-100" : "text-slate-400"}>
                {fired ? "Beep fired" : "Waiting"}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
