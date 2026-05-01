import { RotateCcw, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { DetectionResult } from "@/lib/types";

type FinalSummaryProps = {
  detection: DetectionResult | null;
  timeWasted: number;
  intelCount: number;
  onRunAgain: () => void;
  onUploadAnother: () => void;
};

export function FinalSummary({
  detection,
  timeWasted,
  intelCount,
  onRunAgain,
  onUploadAnother
}: FinalSummaryProps) {
  if (!detection) return null;

  return (
    <section className="glass-panel animate-enter-up rounded-lg border border-red-300/20 p-5 shadow-red-glow">
      <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
        <div>
          <Badge variant="destructive" className="mb-3">
            Scam detected
          </Badge>
          <h2 className="text-2xl font-black text-white">Interception complete</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-slate-500">
                Threat
              </p>
              <p className="font-semibold text-red-100">{detection.scam_type}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-slate-500">
                Time wasted
              </p>
              <p className="font-semibold text-amber-100">{timeWasted} seconds</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-slate-500">
                Intelligence
              </p>
              <p className="font-semibold text-cyan-100">{intelCount} artifacts</p>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <Button onClick={onRunAgain}>
            <RotateCcw className="size-4" />
            Run Again
          </Button>
          <Button variant="outline" onClick={onUploadAnother}>
            <Upload className="size-4" />
            Upload Another Call
          </Button>
        </div>
      </div>
    </section>
  );
}
