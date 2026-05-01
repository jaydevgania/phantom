import { createClient } from "@supabase/supabase-js";
import type { CallEvent, CallSession } from "@/lib/types";

type SwarmInsert = {
  scam_type: string;
  key_phrases: string[];
  payment_ask: string;
  tactics: string[];
};

type DossierInsert = {
  swarm_intel_id?: number | null;
  upi_handles: string[];
  phone_numbers: string[];
  authority: string;
  region: string;
};

export function getSupabaseClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) return null;

  return createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false
    }
  });
}

export async function saveSwarmIntel(entry: SwarmInsert) {
  const supabase = getSupabaseClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("swarm_intel")
    .insert(entry)
    .select("id")
    .single();

  if (error) return null;
  return data as { id: number };
}

export async function saveForensicDossier(entry: DossierInsert) {
  const supabase = getSupabaseClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("forensic_dossier")
    .insert(entry)
    .select("id")
    .single();

  if (error) return null;
  return data as { id: number };
}

export async function saveCallEvent(event: CallEvent) {
  const supabase = getSupabaseClient();
  if (!supabase) return null;

  const { error } = await supabase.from("call_events").insert({
    id: event.id,
    session_id: event.session_id,
    kind: event.kind,
    surface: event.surface,
    score: event.score ?? null,
    text: event.text ?? null,
    scam_type: event.scam_type ?? null,
    payload: event.payload ?? {},
    created_at: event.created_at
  });

  return error ? null : event;
}

export async function upsertCallSession(session: CallSession) {
  const supabase = getSupabaseClient();
  if (!supabase) return null;

  const { error } = await supabase.from("call_sessions").upsert({
    id: session.id,
    surface: session.surface,
    status: session.status,
    score: session.score,
    scam_type: session.scam_type ?? null,
    transcript: session.transcript ?? null,
    created_at: session.created_at,
    updated_at: session.updated_at
  });

  return error ? null : session;
}
