"use client";

import { useState } from "react";
import { CheckCircle2, PhoneCall, PlugZap, Webhook } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import type { AppSurface } from "@/lib/types";

type CallIntegrationPanelProps = {
  surface: AppSurface;
};

export function CallIntegrationPanel({ surface }: CallIntegrationPanelProps) {
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("");
  const [lastCallId, setLastCallId] = useState("");

  async function startCall() {
    const cleanPhone = phone.trim();
    if (!cleanPhone || loading) return;

    setLoading(true);
    setStatus("");
    try {
      const response = await fetch("/api/calls/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: cleanPhone,
          surface
        })
      });
      const data = (await response.json()) as {
        ok?: boolean;
        provider?: string;
        call_id?: string;
        status?: string;
        message?: string;
        error?: string;
      };

      if (!response.ok || !data.ok) {
        throw new Error(data.error ?? data.message ?? "Could not start call.");
      }

      setLastCallId(data.call_id ?? "");
      setStatus(`${data.provider} call ${data.status}: ${data.message}`);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Could not start call.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="glass-panel overflow-hidden">
      <CardHeader className="flex-row items-start justify-between gap-4">
        <div>
          <CardTitle className="text-cyan-100">Call Integration</CardTitle>
          <CardDescription>
            Start a provider-backed call and stream status into operator ops
          </CardDescription>
        </div>
        <Badge variant="secondary">
          <PlugZap className="mr-2 size-3.5" />
          Twilio ready
        </Badge>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-3 lg:grid-cols-[1fr_auto]">
          <input
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            placeholder="+919876543210"
            className="min-h-11 rounded-md border border-white/10 bg-slate-950/60 px-3 text-sm font-semibold text-slate-100 outline-none ring-cyan-300/0 transition placeholder:text-slate-500 focus:ring-2"
          />
          <Button onClick={startCall} disabled={!phone.trim() || loading}>
            <PhoneCall className="size-4" />
            Start Call
          </Button>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          <div className="rounded-md border border-white/10 bg-slate-950/45 p-3">
            <p className="flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-slate-500">
              <Webhook className="size-3.5" />
              TwiML URL
            </p>
            <p className="mt-2 break-all text-sm text-slate-200">
              /api/calls/twiml
            </p>
          </div>
          <div className="rounded-md border border-white/10 bg-slate-950/45 p-3">
            <p className="flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-slate-500">
              <Webhook className="size-3.5" />
              Status callback
            </p>
            <p className="mt-2 break-all text-sm text-slate-200">
              /api/calls/status
            </p>
          </div>
        </div>

        {status ? (
          <div className="flex items-start gap-2 rounded-md border border-emerald-300/25 bg-emerald-300/10 px-3 py-2 text-sm text-emerald-100">
            <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
            <span>
              {status}
              {lastCallId ? ` (${lastCallId})` : ""}
            </span>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
