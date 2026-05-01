import { NextResponse } from "next/server";
import { getPublicBaseUrl, startProviderCall } from "@/lib/call-provider";
import { publishCallEvent } from "@/lib/realtime-store";
import { saveCallEvent, upsertCallSession } from "@/lib/supabase";
import { getRealtimeSnapshot } from "@/lib/realtime-store";
import type { AppSurface } from "@/lib/types";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as {
    to?: string;
    session_id?: string;
    surface?: AppSurface;
  };

  if (!body.to?.trim()) {
    return NextResponse.json(
      { ok: false, error: "Enter a destination phone number." },
      { status: 400 }
    );
  }

  const sessionId = body.session_id || `call-${Date.now()}`;
  const result = await startProviderCall({
    to: body.to,
    sessionId,
    baseUrl: getPublicBaseUrl(request.url)
  });

  const event = publishCallEvent({
    session_id: sessionId,
    kind: "session_started",
    surface: body.surface ?? "client",
    payload: {
      call_id: result.call_id,
      provider: result.provider,
      status: result.status,
      to: body.to,
      message: result.message
    }
  });

  void saveCallEvent(event);
  const session = getRealtimeSnapshot().sessions.find((item) => item.id === sessionId);
  if (session) void upsertCallSession(session);

  return NextResponse.json({
    ok: result.ok,
    session_id: sessionId,
    provider: result.provider,
    call_id: result.call_id,
    status: result.status,
    message: result.message
  });
}
