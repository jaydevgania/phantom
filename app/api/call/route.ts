import { NextResponse } from "next/server";
import { endProviderCall } from "@/lib/call-provider";
import { publishCallEvent } from "@/lib/realtime-store";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as {
    action?: "cut";
    call_id?: string;
    session_id?: string;
    reason?: string;
  };

  if (body.action !== "cut") {
    return NextResponse.json(
      { ok: false, error: "Unsupported call action." },
      { status: 400 }
    );
  }

  const result = await endProviderCall(body.call_id ?? "");

  if (body.session_id) {
    publishCallEvent({
      session_id: body.session_id,
      kind: "call_terminated",
      surface: "client",
      payload: {
        call_id: result.call_id,
        provider: result.provider,
        reason: body.reason ?? "Call terminated"
      }
    });
  }

  return NextResponse.json({
    ok: true,
    call_id: result.call_id,
    status: result.status === "failed" ? "failed" : "terminated",
    reason: body.reason ?? "User cut the call",
    terminated_at: new Date().toISOString(),
    note: result.message
  });
}
