import { NextResponse } from "next/server";
import {
  createRealtimeStream,
  getRealtimeSnapshot,
  publishCallEvent
} from "@/lib/realtime-store";
import { saveCallEvent, upsertCallSession } from "@/lib/supabase";
import type { AppSurface, CallEventKind } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);

  if (url.searchParams.get("stream") === "1") {
    return new Response(createRealtimeStream(), {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive"
      }
    });
  }

  return NextResponse.json({
    ok: true,
    ...getRealtimeSnapshot()
  });
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as {
    session_id?: string;
    kind?: CallEventKind;
    surface?: AppSurface;
    score?: number;
    text?: string;
    scam_type?: string;
    payload?: Record<string, unknown>;
  };

  if (!body.kind) {
    return NextResponse.json(
      { ok: false, error: "Missing event kind." },
      { status: 400 }
    );
  }

  const event = publishCallEvent({
    session_id: body.session_id,
    kind: body.kind,
    surface: body.surface,
    score: body.score,
    text: body.text,
    scam_type: body.scam_type,
    payload: body.payload
  });

  void saveCallEvent(event);

  const snapshot = getRealtimeSnapshot();
  const session = snapshot.sessions.find((item) => item.id === event.session_id);
  if (session) void upsertCallSession(session);

  return NextResponse.json({
    ok: true,
    event,
    session
  });
}
