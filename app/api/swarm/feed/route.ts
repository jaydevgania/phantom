import { NextResponse } from "next/server";
import { DEMO_SWARM_ENTRIES } from "@/lib/demo-data";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function rotatedEntries() {
  const offset = Math.floor(Date.now() / 4000) % DEMO_SWARM_ENTRIES.length;
  return DEMO_SWARM_ENTRIES.map((_, index) => {
    const entry = DEMO_SWARM_ENTRIES[(index + offset) % DEMO_SWARM_ENTRIES.length];
    return {
      ...entry,
      id: entry.id + offset,
      created_at: new Date(Date.now() - index * 31000).toISOString()
    };
  });
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const stream = url.searchParams.get("stream") === "1";

  if (!stream) {
    return NextResponse.json({
      entries: rotatedEntries(),
      total_count: 12847 + (Math.floor(Date.now() / 5000) % 93)
    });
  }

  const encoder = new TextEncoder();
  let interval: ReturnType<typeof setInterval>;

  const readable = new ReadableStream({
    start(controller) {
      const send = () => {
        const payload = {
          entries: rotatedEntries().slice(0, 3),
          total_count: 12847 + (Math.floor(Date.now() / 3500) % 140)
        };
        controller.enqueue(
          encoder.encode(`event: swarm\ndata: ${JSON.stringify(payload)}\n\n`)
        );
      };

      send();
      interval = setInterval(send, 3000);
    },
    cancel() {
      clearInterval(interval);
    }
  });

  return new Response(readable, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no"
    }
  });
}
