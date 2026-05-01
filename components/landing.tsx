"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Code2, MonitorCog, Play, Radio, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

type LandingProps = {
  onStartSimulation: () => void;
};

export function Landing({ onStartSimulation }: LandingProps) {
  const [showIntro, setShowIntro] = useState(true);
  const [muted, setMuted] = useState(true);

  if (showIntro) {
    return (
      <main className="relative flex min-h-screen items-center justify-center bg-black">
        <video
          className="h-full w-full object-cover"
          src="/intro.mp4"
          autoPlay
          muted={muted}
          playsInline
          onEnded={() => setShowIntro(false)}
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/50" />
        <div className="absolute bottom-6 right-6 flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMuted((current) => !current)}
            className="rounded-full border border-white/20 bg-black/60 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-white transition hover:bg-black/75"
          >
            {muted ? "Unmute" : "Mute"}
          </button>
          <button
            type="button"
            onClick={() => setShowIntro(false)}
            className="rounded-full border border-white/20 bg-black/60 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-white transition hover:bg-black/75"
          >
            Skip Intro
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="cinematic-shell relative min-h-screen overflow-hidden">
      <div className="cinematic-noise absolute inset-0" />
      <div className="cyber-grid absolute inset-0" />
      <div className="city-scan absolute inset-x-0 bottom-0 h-2/5" />
      <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between px-5 py-5 sm:px-8">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-md border border-cyan-300/30 bg-cyan-300/12 shadow-cyan-glow">
            <Radio className="size-5 text-cyan-200" />
          </div>
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-cyan-100">
              Phantom Mesh
            </p>
            <p className="text-xs text-slate-400">Call interception AI</p>
          </div>
        </div>
      </div>

      <section className="relative z-10 flex min-h-screen items-center px-5 pb-10 pt-28 sm:px-8 lg:px-12">
        <div className="mx-auto grid w-full max-w-7xl items-end gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(360px,0.8fr)]">
          <div className="max-w-4xl animate-enter-up">
            <Badge variant="warning" className="mb-5">
              Every scam call hits a Phantom.
            </Badge>
            <h1 className="text-balance text-5xl font-black leading-[0.95] tracking-normal text-white sm:text-7xl lg:text-8xl">
              Phantom Mesh
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300 sm:text-xl">
              AI scam-call interception that detects threats, deploys Sushila
              Aunty, extracts intelligence, and builds a forensic dossier.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Button size="lg" asChild>
                <Link href="/client">
                  <Shield className="size-5" />
                  Client Panel
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/operator">
                  <MonitorCog className="size-5" />
                  Operator Panel
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/developer">
                  <Code2 className="size-5" />
                  Developer Panel
                </Link>
              </Button>
              <Button size="lg" variant="secondary" onClick={onStartSimulation}>
                <Play className="size-5" />
                Start Cinematic Call
              </Button>
            </div>
          </div>

          <div className="glass-panel cinematic-monitor relative overflow-hidden rounded-lg border border-white/10 p-5 shadow-2xl">
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/70 to-transparent" />
            <div className="absolute inset-x-8 top-0 h-16 bg-cyan-200/10 blur-3xl" />
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.22em] text-slate-400">
                  Live defense grid
                </p>
                <p className="text-2xl font-bold text-white">12,847 protected</p>
              </div>
              <ArrowUpRight className="size-5 text-emerald-300" />
            </div>

            <div className="grid gap-3">
              {[
                ["Detection", "Threat score rising", "92%"],
                ["Phantom AI", "Sushila Aunty engaged", "Live"],
                ["Swarm", "New KYC phrase clustered", "+38"],
                ["Dossier", "UPI + phone extracted", "Ready"]
              ].map(([label, status, value]) => (
                <div
                  key={label}
                  className="flex items-center justify-between rounded-md border border-white/10 bg-slate-950/50 px-4 py-3"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-100">{label}</p>
                    <p className="text-xs text-slate-400">{status}</p>
                  </div>
                  <span className="text-sm font-bold text-cyan-100">{value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
