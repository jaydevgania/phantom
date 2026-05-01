"use client";

import { useEffect, useState } from "react";
import {
  Activity,
  ArrowDownToLine,
  BrainCircuit,
  CheckCircle2,
  Gauge,
  LockKeyhole,
  MessageSquareText,
  Network,
  PhoneCall,
  PhoneOff,
  RefreshCw,
  Rocket,
  RotateCcw,
  ShieldAlert,
  Siren,
  Zap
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
import { Progress } from "@/components/ui/progress";
import type { CallEvent, CallSession, RealtimeSnapshot } from "@/lib/types";

type OperatorMetrics = {
  nodes: number;
  avg_latency_ms: number;
  scams_blocked_today: number;
  active_regions: number;
  model_version: string;
  training_status: string;
  confusion_matrix: {
    true_positive: number;
    false_positive: number;
    false_negative: number;
    true_negative: number;
  };
};

const defaultMetrics: OperatorMetrics = {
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

export function OperatorConsoleApp() {
  const [password, setPassword] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [error, setError] = useState("");
  const [metrics, setMetrics] = useState<OperatorMetrics>(defaultMetrics);
  const [trainingProgress, setTrainingProgress] = useState(0);
  const [training, setTraining] = useState(false);
  const [trainingBanner, setTrainingBanner] = useState("");
  const [toast, setToast] = useState("");
  const [sessions, setSessions] = useState<CallSession[]>([]);
  const [events, setEvents] = useState<CallEvent[]>([]);
  const [realtimeConnected, setRealtimeConnected] = useState(false);

  async function login() {
    setError("");
    const response = await fetch("/api/operator", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "login", password })
    });
    const data = (await response.json()) as {
      ok?: boolean;
      error?: string | null;
    };
    if (data.ok) {
      setUnlocked(true);
      return;
    }
    setError(data.error ?? "Could not unlock operator console.");
  }

  async function refreshMetrics() {
    const response = await fetch("/api/operator", { cache: "no-store" });
    const data = (await response.json()) as {
      ok?: boolean;
      metrics?: OperatorMetrics;
    };
    if (data.metrics) setMetrics(data.metrics);
  }

  async function refreshRealtimeSnapshot() {
    const response = await fetch("/api/realtime/events", { cache: "no-store" });
    const data = (await response.json()) as RealtimeSnapshot;
    setSessions(data.sessions ?? []);
    setEvents(data.events ?? []);
  }

  async function retrain() {
    setTraining(true);
    setTrainingBanner("");
    setTrainingProgress(0);
    for (const value of [14, 31, 48, 64, 82, 100]) {
      await new Promise((resolve) => setTimeout(resolve, 420));
      setTrainingProgress(value);
    }
    const response = await fetch("/api/operator", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "retrain" })
    });
    const data = (await response.json()) as { status?: string };
    setTraining(false);
    setTrainingBanner(data.status ?? "Training complete · v2.4 staged");
  }

  async function operatorAction(action: "push_update" | "rollback") {
    const response = await fetch("/api/operator", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action })
    });
    const data = (await response.json()) as { toast?: string };
    setToast(data.toast ?? "Operator action confirmed.");
    setTimeout(() => setToast(""), 2600);
  }

  async function terminateSession(sessionId: string) {
    const event = events.find(
      (item) => item.session_id === sessionId && item.payload?.call_id
    );
    const callId =
      typeof event?.payload?.call_id === "string" ? event.payload.call_id : "";

    const response = await fetch("/api/call", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "cut",
        session_id: sessionId,
        call_id: callId,
        reason: "Operator terminated session"
      })
    });
    const data = (await response.json()) as { note?: string; status?: string };
    setToast(data.note ?? `Session ${data.status ?? "terminated"}`);
    setTimeout(() => setToast(""), 2600);
  }

  useEffect(() => {
    if (!unlocked) return;
    void refreshMetrics();
    const interval = setInterval(refreshMetrics, 3500);
    return () => clearInterval(interval);
  }, [unlocked]);

  useEffect(() => {
    if (!unlocked) return;

    void refreshRealtimeSnapshot();

    if (typeof window === "undefined" || !("EventSource" in window)) {
      const interval = setInterval(refreshRealtimeSnapshot, 2500);
      return () => clearInterval(interval);
    }

    const source = new EventSource("/api/realtime/events?stream=1");
    source.addEventListener("snapshot", (event) => {
      const data = JSON.parse((event as MessageEvent).data) as RealtimeSnapshot;
      setSessions(data.sessions ?? []);
      setEvents(data.events ?? []);
      setRealtimeConnected(true);
    });
    source.addEventListener("call-event", (event) => {
      const data = JSON.parse((event as MessageEvent).data) as CallEvent;
      setEvents((current) => [data, ...current].slice(0, 80));
      setSessions((current) => {
        const existing = current.find((session) => session.id === data.session_id);
        const status: CallSession["status"] =
          data.kind === "call_terminated"
            ? "terminated"
            : data.kind === "summary"
              ? "summary"
              : "active";

        if (!existing) {
          return [
            {
              id: data.session_id,
              surface: data.surface,
              status,
              score: data.score ?? 0,
              scam_type: data.scam_type,
              transcript: data.kind === "transcript" ? data.text : undefined,
              created_at: data.created_at,
              updated_at: data.created_at
            },
            ...current
          ].slice(0, 24);
        }

        return current.map((session) =>
          session.id === data.session_id
            ? {
                ...session,
                status,
                score: Math.max(session.score, data.score ?? session.score),
                scam_type: data.scam_type ?? session.scam_type,
                transcript:
                  data.kind === "transcript" && data.text
                    ? data.text
                    : session.transcript,
                updated_at: data.created_at
              }
            : session
        );
      });
      setRealtimeConnected(true);
    });
    source.onerror = () => {
      setRealtimeConnected(false);
      void refreshRealtimeSnapshot();
    };

    return () => source.close();
  }, [unlocked]);

  if (!unlocked) {
    return (
      <main className="relative grid min-h-screen place-items-center overflow-hidden px-4 py-8">
        <div className="cyber-grid pointer-events-none absolute inset-0" />
        <Card className="glass-panel relative z-10 w-full max-w-md overflow-hidden shadow-2xl">
          <CardHeader>
            <div className="mb-3 flex size-12 items-center justify-center rounded-md border border-cyan-300/30 bg-cyan-300/12 shadow-cyan-glow">
              <LockKeyhole className="size-6 text-cyan-100" />
            </div>
            <CardTitle className="text-cyan-100">Operator Console</CardTitle>
            <CardDescription>
              MVP password is <span className="font-bold text-white">phantom2026</span>
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <input
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              type="password"
              placeholder="Enter operator password"
              className="h-12 w-full rounded-md border border-white/10 bg-slate-950/60 px-3 text-white outline-none ring-cyan-300/0 transition focus:ring-2"
              onKeyDown={(event) => {
                if (event.key === "Enter") void login();
              }}
            />
            <Button className="w-full" onClick={login}>
              Unlock Console
            </Button>
            {error ? (
              <div className="rounded-md border border-red-300/30 bg-red-500/12 px-3 py-2 text-sm text-red-100">
                {error}
              </div>
            ) : null}
          </CardContent>
        </Card>
      </main>
    );
  }

  const matrix = metrics.confusion_matrix;

  return (
    <main className="relative min-h-screen overflow-hidden px-4 py-5 sm:px-6 lg:px-8">
      <div className="cyber-grid pointer-events-none absolute inset-0" />
      <div className="relative z-10 mx-auto flex max-w-7xl flex-col gap-4">
        <header className="glass-panel flex flex-col gap-4 rounded-lg border border-white/10 px-4 py-3 shadow-xl md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-md border border-cyan-300/30 bg-cyan-300/12 shadow-cyan-glow">
              <Network className="size-5 text-cyan-200" />
            </div>
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.22em] text-cyan-100">
                Phantom Mesh Operator
              </p>
              <p className="text-xs text-slate-400">
                Mock ops dashboard · frontend and backend wired
              </p>
            </div>
          </div>
          <Badge variant="secondary">
            <Activity className="mr-2 size-3.5" />
            {realtimeConnected ? "Realtime connected" : "Realtime polling"}
          </Badge>
          <Button variant="outline" size="sm" onClick={refreshRealtimeSnapshot}>
            <RefreshCw className="size-4" />
            Refresh
          </Button>
        </header>

        {toast ? (
          <div className="fixed right-5 top-5 z-50 rounded-md border border-emerald-300/30 bg-emerald-950/95 px-4 py-3 text-sm font-semibold text-emerald-100 shadow-cyan-glow">
            {toast}
          </div>
        ) : null}

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {[
            {
              label: "Nodes",
              value: metrics.nodes.toLocaleString(),
              icon: <Network className="size-5" />
            },
            {
              label: "Avg latency",
              value: `${metrics.avg_latency_ms}ms`,
              icon: <Gauge className="size-5" />
            },
            {
              label: "Scams blocked today",
              value: metrics.scams_blocked_today.toLocaleString(),
              icon: <Siren className="size-5" />
            },
            {
              label: "Active regions",
              value: String(metrics.active_regions),
              icon: <ShieldAlert className="size-5" />
            }
          ].map((item) => (
            <Card key={item.label} className="glass-panel">
              <CardContent className="flex items-center justify-between p-5">
                <div>
                  <p className="text-xs uppercase tracking-[0.18em] text-slate-500">
                    {item.label}
                  </p>
                  <p className="mt-2 text-3xl font-black text-white">
                    {item.value}
                  </p>
                </div>
                <div className="text-cyan-200">{item.icon}</div>
              </CardContent>
            </Card>
          ))}
        </section>

        <section className="grid gap-4 xl:grid-cols-[1.05fr_0.95fr]">
          <Card className="glass-panel overflow-hidden">
            <CardHeader className="flex-row items-start justify-between gap-4">
              <div>
                <CardTitle className="text-cyan-100">Live Call Sessions</CardTitle>
                <CardDescription>Client events streaming into ops</CardDescription>
              </div>
              <Badge variant={sessions.length ? "destructive" : "outline"}>
                <PhoneCall className="mr-2 size-3.5" />
                {sessions.length} sessions
              </Badge>
            </CardHeader>
            <CardContent className="space-y-3">
              {sessions.length === 0 ? (
                <div className="rounded-md border border-white/10 bg-slate-950/45 p-4 text-sm text-slate-400">
                  Start a cinematic call or live protection session from the client
                  dashboard to see it appear here.
                </div>
              ) : (
                sessions.slice(0, 5).map((session) => (
                  <div
                    key={session.id}
                    className="rounded-md border border-white/10 bg-slate-950/45 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="font-semibold text-slate-100">
                          {session.id}
                        </p>
                        <p className="mt-1 text-xs uppercase tracking-[0.16em] text-slate-500">
                          {session.surface} - {session.status}
                        </p>
                      </div>
                      <Badge
                        variant={session.score >= 75 ? "destructive" : "outline"}
                      >
                        Score {session.score}
                      </Badge>
                    </div>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                      <p className="text-xs text-slate-500">
                        Provider ID:{" "}
                        {String(
                          events.find(
                            (event) =>
                              event.session_id === session.id &&
                              event.payload?.call_id
                          )?.payload?.call_id ?? "pending"
                        )}
                      </p>
                      <Button
                        variant="destructive"
                        size="sm"
                        disabled={session.status !== "active"}
                        onClick={() => void terminateSession(session.id)}
                      >
                        <PhoneOff className="size-4" />
                        End Session
                      </Button>
                    </div>
                    <p className="mt-3 line-clamp-2 text-sm leading-6 text-slate-300">
                      {session.scam_type ?? "Awaiting classification"}
                    </p>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          <Card className="glass-panel overflow-hidden">
            <CardHeader>
              <CardTitle className="text-teal-100">Realtime Event Feed</CardTitle>
              <CardDescription>Transcript, detection, and Phantom turns</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="no-scrollbar flex max-h-[390px] flex-col gap-3 overflow-y-auto">
                {events.length === 0 ? (
                  <div className="rounded-md border border-white/10 bg-slate-950/45 p-4 text-sm text-slate-400">
                    No call events received yet.
                  </div>
                ) : (
                  events.slice(0, 18).map((event) => (
                    <div
                      key={event.id}
                      className="rounded-md border border-white/10 bg-slate-950/45 p-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-cyan-100">
                          <MessageSquareText className="size-3.5" />
                          {event.kind.replaceAll("_", " ")}
                        </span>
                        <span className="text-xs text-slate-500">
                          {new Date(event.created_at).toLocaleTimeString()}
                        </span>
                      </div>
                      {event.text ? (
                        <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-200">
                          {event.text}
                        </p>
                      ) : null}
                      {event.scam_type || event.score !== undefined ? (
                        <p className="mt-2 text-xs text-slate-400">
                          {event.scam_type ?? "Event"} - score {event.score ?? 0}
                        </p>
                      ) : null}
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </section>

        <section className="grid gap-4 xl:grid-cols-[1.05fr_0.95fr]">
          <Card className="glass-panel overflow-hidden">
            <CardHeader className="flex-row items-start justify-between gap-4">
              <div>
                <CardTitle className="text-teal-100">
                  Model Training Status
                </CardTitle>
                <CardDescription>MVP release workflow</CardDescription>
              </div>
              <Badge variant="default">{metrics.model_version} deployed</Badge>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-md border border-white/10 bg-slate-950/45 p-4">
                <div className="mb-3 flex items-center gap-2">
                  <BrainCircuit className="size-5 text-cyan-200" />
                  <p className="font-semibold text-slate-100">
                    Scam intent classifier
                  </p>
                </div>
                <p className="text-sm leading-6 text-slate-400">
                  Current production model is v2.3. Retrain stages a v2.4
                  build for operator review.
                </p>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs uppercase tracking-[0.18em] text-slate-500">
                    Retrain progress
                  </span>
                  <span className="text-sm font-semibold text-cyan-100">
                    {trainingProgress}%
                  </span>
                </div>
                <Progress value={trainingProgress} />
              </div>

              {trainingBanner ? (
                <div className="flex items-center gap-2 rounded-md border border-emerald-300/30 bg-emerald-300/10 px-3 py-2 text-sm font-semibold text-emerald-100">
                  <CheckCircle2 className="size-4" />
                  {trainingBanner}
                </div>
              ) : null}

              <div className="flex flex-col gap-3 sm:flex-row">
                <Button onClick={retrain} disabled={training}>
                  <Zap className="size-4" />
                  Retrain
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => void operatorAction("push_update")}
                >
                  <Rocket className="size-4" />
                  Push Update
                </Button>
                <Button
                  variant="outline"
                  onClick={() => void operatorAction("rollback")}
                >
                  <RotateCcw className="size-4" />
                  Roll Back
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-panel overflow-hidden">
            <CardHeader>
              <CardTitle className="text-amber-100">Confusion Matrix</CardTitle>
              <CardDescription>Validation snapshot</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-3">
                {[
                  ["True positive", matrix.true_positive, "text-emerald-100"],
                  ["False positive", matrix.false_positive, "text-amber-100"],
                  ["False negative", matrix.false_negative, "text-red-100"],
                  ["True negative", matrix.true_negative, "text-cyan-100"]
                ].map(([label, value, color]) => (
                  <div
                    key={String(label)}
                    className="rounded-md border border-white/10 bg-slate-950/45 p-4"
                  >
                    <p className="text-xs uppercase tracking-[0.18em] text-slate-500">
                      {label}
                    </p>
                    <p className={`mt-2 text-3xl font-black ${color}`}>
                      {value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-4 rounded-md border border-white/10 bg-white/5 p-3 text-sm leading-6 text-slate-400">
                <ArrowDownToLine className="mr-2 inline size-4 text-cyan-200" />
                Metrics refresh from the backend while live call events stream
                through the real-time channel.
              </div>
            </CardContent>
          </Card>
        </section>
      </div>
    </main>
  );
}
