"use client";

import { Clapperboard } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { CINEMATIC_ACTS } from "@/lib/demo-data";
import type { SimulationStage } from "@/lib/types";
import { cn } from "@/lib/utils";

type CinematicActRailProps = {
  score: number;
  stage: SimulationStage;
};

export function CinematicActRail({ score, stage }: CinematicActRailProps) {
  const activeAct =
    CINEMATIC_ACTS.find(
      (act) => score >= act.scoreFloor && score <= act.scoreCeiling
    ) ?? CINEMATIC_ACTS[0];

  return (
    <section className="glass-panel rounded-lg border border-white/10 p-4 shadow-xl">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex size-9 items-center justify-center rounded-md border border-amber-300/30 bg-amber-300/12">
            <Clapperboard className="size-4 text-amber-100" />
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-slate-500">
              Cinematic simulation
            </p>
            <p className="font-semibold text-white">{activeAct.title}</p>
          </div>
        </div>
        <Badge variant={stage === "summary" ? "secondary" : "warning"}>
          {stage === "summary" ? "Story complete" : activeAct.beat}
        </Badge>
      </div>

      <div className="grid gap-3 md:grid-cols-4">
        {CINEMATIC_ACTS.map((act) => {
          const active = act.id === activeAct.id;
          const complete = score > act.scoreCeiling || stage === "summary";
          return (
            <div
              key={act.id}
              className={cn(
                "rounded-md border p-3 transition-all",
                active
                  ? "border-amber-300/45 bg-amber-300/14 shadow-cyan-glow"
                  : complete
                    ? "border-emerald-300/25 bg-emerald-300/10"
                    : "border-white/10 bg-slate-950/45"
              )}
            >
              <div className="mb-2 flex items-center justify-between">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-300">
                  Act {act.id}
                </p>
                <span className="text-xs text-slate-500">
                  {act.scoreFloor}-{act.scoreCeiling}
                </span>
              </div>
              <p className="text-sm font-semibold text-slate-100">{act.title}</p>
              <p className="mt-2 text-xs leading-5 text-slate-400">{act.beat}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
