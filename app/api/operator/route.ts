import { NextResponse } from "next/server";

export const runtime = "nodejs";

const metrics = {
  nodes: 12847,
  avg_latency_ms: 184,
  scams_blocked_today: 2194,
  active_regions: 42,
  model_version: "v2.3",
  training_status: "deployed",
  confusion_matrix: {
    true_positive: 934,
    false_positive: 21,
    false_negative: 17,
    true_negative: 612
  }
};

export async function GET() {
  return NextResponse.json({
    ok: true,
    metrics: {
      ...metrics,
      nodes: metrics.nodes + (Math.floor(Date.now() / 7000) % 18),
      avg_latency_ms: metrics.avg_latency_ms + (Math.floor(Date.now() / 3000) % 12),
      scams_blocked_today:
        metrics.scams_blocked_today + (Math.floor(Date.now() / 5000) % 41)
    }
  });
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as {
    action?: "login" | "retrain" | "push_update" | "rollback";
    password?: string;
  };

  if (body.action === "login") {
    return NextResponse.json({
      ok: body.password === "phantom2026",
      token: body.password === "phantom2026" ? "demo-operator-session" : null,
      error:
        body.password === "phantom2026"
          ? null
          : "Wrong demo password. Use phantom2026."
    });
  }

  if (body.action === "retrain") {
    return NextResponse.json({
      ok: true,
      job_id: `train-${Date.now()}`,
      status: "Training complete · v2.4 staged",
      staged_version: "v2.4"
    });
  }

  if (body.action === "push_update") {
    return NextResponse.json({
      ok: true,
      toast: "Push update queued for demo mesh · v2.4 staged"
    });
  }

  if (body.action === "rollback") {
    return NextResponse.json({
      ok: true,
      toast: "Rollback confirmed · mesh pinned to v2.3"
    });
  }

  return NextResponse.json(
    { ok: false, error: "Unsupported operator action." },
    { status: 400 }
  );
}
