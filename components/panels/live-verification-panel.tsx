"use client";

import { DatabaseZap, SearchCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import type { VerificationCheck } from "@/lib/types";
import { cn } from "@/lib/utils";

type LiveVerificationPanelProps = {
  checks: VerificationCheck[];
};

const statusLabel: Record<VerificationCheck["status"], string> = {
  queued: "Queued",
  checking: "Checking",
  match: "Match",
  warning: "Warning",
  fail: "No match"
};

export function LiveVerificationPanel({ checks }: LiveVerificationPanelProps) {
  const active = checks.length > 0;

  return (
    <Card className="glass-panel min-h-[360px] overflow-hidden">
      <CardHeader className="flex-row items-start justify-between gap-4">
        <div>
          <CardTitle className="text-cyan-100">Live Verification Panel</CardTitle>
          <CardDescription>Mock police and govt registry checks</CardDescription>
        </div>
        <Badge variant={active ? "warning" : "outline"}>
          <SearchCheck className="mr-2 size-3.5" />
          {active ? "Checking identity" : "Queued"}
        </Badge>
      </CardHeader>

      <CardContent className="space-y-3">
        {(active ? checks : []).map((check) => (
          <div
            key={check.id}
            className="animate-enter-up rounded-md border border-white/10 bg-slate-950/45 p-3"
          >
            <div className="mb-2 flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <DatabaseZap className="mt-1 size-4 text-cyan-200" />
                <div>
                  <p className="font-semibold text-slate-100">{check.label}</p>
                  <p className="text-xs text-slate-500">{check.registry}</p>
                </div>
              </div>
              <Badge
                variant={
                  check.status === "fail"
                    ? "destructive"
                    : check.status === "warning"
                      ? "warning"
                      : check.status === "match"
                        ? "secondary"
                        : "outline"
                }
              >
                {statusLabel[check.status]}
              </Badge>
            </div>
            <p
              className={cn(
                "text-sm leading-6",
                check.status === "fail" || check.status === "warning"
                  ? "text-red-100"
                  : "text-slate-300"
              )}
            >
              {check.detail}
            </p>
            <p className="mt-2 text-xs text-slate-500">{check.latencyMs}ms lookup</p>
          </div>
        ))}

        {!active ? (
          <div className="flex min-h-[220px] items-center justify-center rounded-md border border-white/10 bg-slate-950/45 text-sm text-slate-500">
            Registry checks begin at score 50.
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
