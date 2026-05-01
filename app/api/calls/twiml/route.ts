export const runtime = "nodejs";

function xml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const sessionId = url.searchParams.get("session_id") ?? "unknown";
  const message =
    process.env.TWILIO_GREETING ??
    "Phantom protection is active. This call may be monitored for fraud signals.";

  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Say voice="alice">${xml(message)}</Say>
  <Pause length="1"/>
  <Say voice="alice">Session ${xml(sessionId)} is connected.</Say>
</Response>`,
    {
      headers: {
        "Content-Type": "text/xml"
      }
    }
  );
}
