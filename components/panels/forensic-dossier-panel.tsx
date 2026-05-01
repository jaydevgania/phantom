"use client";

import {
  Download,
  ExternalLink,
  Fingerprint,
  MapPin,
  Phone,
  ShieldCheck,
  SignalHigh,
  UserRoundSearch,
  WalletCards
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type {
  DetectionResult,
  DossierResult,
  ScammerProfile
} from "@/lib/types";

type ForensicDossierPanelProps = {
  detection: DetectionResult | null;
  dossier: DossierResult | null;
  profile: ScammerProfile | null;
  onDownloadPdf: () => void;
};

function ValueRow({
  icon,
  label,
  value
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3 rounded-md border border-white/10 bg-slate-950/45 p-3">
      <div className="mt-0.5 text-cyan-200">{icon}</div>
      <div className="min-w-0">
        <p className="text-xs uppercase tracking-[0.18em] text-slate-500">{label}</p>
        <p className="mt-1 break-words text-sm font-semibold text-slate-100">
          {value || "Pending"}
        </p>
      </div>
    </div>
  );
}

export function ForensicDossierPanel({
  detection,
  dossier,
  profile,
  onDownloadPdf
}: ForensicDossierPanelProps) {
  const ready = Boolean(detection && dossier);

  return (
    <Card className="glass-panel min-h-[430px] overflow-hidden">
      <CardHeader className="flex-row items-start justify-between gap-4">
        <div>
          <CardTitle className="text-amber-100">Forensic Dossier Panel</CardTitle>
          <CardDescription>Extracted artifacts and report package</CardDescription>
        </div>
        <Badge variant={ready ? "warning" : "outline"}>
          <ShieldCheck className="mr-2 size-3.5" />
          {ready ? "Dossier ready" : "Pending"}
        </Badge>
      </CardHeader>

      <CardContent className="space-y-4">
        {ready && dossier ? (
          <>
            <div className="grid gap-3 sm:grid-cols-2">
              <ValueRow
                icon={<WalletCards className="size-4" />}
                label="UPI IDs"
                value={dossier.upi_handles.join(", ") || "None found"}
              />
              <ValueRow
                icon={<Phone className="size-4" />}
                label="Phone numbers"
                value={dossier.phone_numbers.join(", ") || "None found"}
              />
              <ValueRow
                icon={<Fingerprint className="size-4" />}
                label="Scam type"
                value={detection?.scam_type ?? ""}
              />
              <ValueRow
                icon={<MapPin className="size-4" />}
                label="Claimed authority"
                value={dossier.authority}
              />
              <ValueRow
                icon={<UserRoundSearch className="size-4" />}
                label="Registered name"
                value={dossier.registered_name}
              />
              <ValueRow
                icon={<SignalHigh className="size-4" />}
                label="Prior cases"
                value={`${dossier.prior_case_count} related cases`}
              />
            </div>

            <div className="rounded-md border border-white/10 bg-white/5 p-4">
              <div className="mb-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <UserRoundSearch className="size-4 text-amber-200" />
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-300">
                    Scammer Profile
                  </p>
                </div>
                <Badge variant="outline">{profile?.confidence ?? 0}% confidence</Badge>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <p className="text-xs uppercase tracking-[0.18em] text-slate-500">
                    ID
                  </p>
                  <p className="mt-1 font-semibold text-slate-100">
                    {profile?.id ?? "Pending"}
                  </p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.18em] text-slate-500">
                    Region
                  </p>
                  <p className="mt-1 font-semibold text-slate-100">
                    {profile?.geoCluster ?? dossier.geo_cluster}
                  </p>
                </div>
                <div className="sm:col-span-2">
                  <p className="text-xs uppercase tracking-[0.18em] text-slate-500">
                    Behavior type
                  </p>
                  <p className="mt-1 font-semibold text-slate-100">
                    {profile?.behaviorType ?? "Pending"}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <Button onClick={onDownloadPdf}>
                <Download className="size-4" />
                Download PDF Report
              </Button>
              <Button variant="outline" asChild>
                <a
                  href="https://cybercrime.gov.in"
                  target="_blank"
                  rel="noreferrer"
                >
                  <ExternalLink className="size-4" />
                  Report to cybercrime.gov.in
                </a>
              </Button>
            </div>
          </>
        ) : (
          <div className="space-y-3">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-32 w-full" />
            <div className="text-sm text-slate-500">
              Dossier generation starts after scam detection.
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
