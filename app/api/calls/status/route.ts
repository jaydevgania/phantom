import { NextResponse } from "next/server";
import { getRealtimeSnapshot, publishCallEvent } from "@/lib/realtime-store";
import { saveCallEvent, upsertCallSession } from "@/lib/supabase";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const url = new URL(request.url);
  const sessionId = url.searchParams.get("session_id") || `call-${Date.now()}`;
  const form = await request.formData();
  const callSid = String(form.get("CallSid") ?? "");
  const callStatus = String(form.get("CallStatus") ?? "status");
  const from = String(form.get("From") ?? "");
  const to = String(form.get("To") ?? "");

  const event = publishCallEvent({
    session_id: sessionId,
    kind: callStatus === "completed" ? "call_terminated" : "session_started",
    surface: "client",
    payload: {
      provider: "twilio",
      call_id: callSid,
      status: callStatus,
      from,
      to
    }
  });

  void saveCallEvent(event);
  const session = getRealtimeSnapshot().sessions.find((item) => item.id === sessionId);
  if (session) void upsertCallSession(session);

  return NextResponse.json({ ok: true });
}
