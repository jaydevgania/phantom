import { NextResponse } from "next/server";
import { DEMO_DOSSIER, extractDossierFromText } from "@/lib/demo-data";
import { saveForensicDossier } from "@/lib/supabase";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as {
    transcript?: string;
  };

  const dossier =
    body.transcript
      ? extractDossierFromText(body.transcript)
      : DEMO_DOSSIER;

  void saveForensicDossier({
    upi_handles: dossier.upi_handles,
    phone_numbers: dossier.phone_numbers,
    authority: dossier.authority,
    region: dossier.region,
    swarm_intel_id: null
  });

  return NextResponse.json(dossier);
}
