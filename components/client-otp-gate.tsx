"use client";

import { useEffect, useState } from "react";
import { Phone, ShieldCheck, KeyRound, LogOut } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import { PhantomMeshApp } from "@/components/phantom-mesh-app";

const STORAGE_KEY = "phantomClientOtpVerified";

export function ClientOtpGate() {
  const [verified, setVerified] = useState(false);
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const cached = window.localStorage.getItem(STORAGE_KEY) === "true";
    if (cached) setVerified(true);
  }, []);

  async function handleSendOtp() {
    setError("");
    setStatus("");
    const phoneValid = /^\d{10}$/.test(phone);
    if (!phoneValid) {
      setError("Enter a valid 10-digit phone number.");
      return;
    }
    setSending(true);
    try {
      const response = await fetch("/api/otp/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone })
      });
      const data = (await response.json()) as {
        ok?: boolean;
        error?: string;
      };
      if (!response.ok || !data.ok) {
        throw new Error(data.error ?? "OTP could not be sent.");
      }
      setStatus("OTP sent. Check your SMS.");
      setStep("otp");
    } catch (nextError) {
      setError(
        nextError instanceof Error ? nextError.message : "OTP could not be sent."
      );
    } finally {
      setSending(false);
    }
  }

  async function handleVerify() {
    setError("");
    setStatus("");
    const otpValid = /^\d{6}$/.test(otp);
    if (!otpValid) {
      setError("Enter a valid 6-digit OTP.");
      return;
    }
    setVerifying(true);
    try {
      const response = await fetch("/api/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, code: otp })
      });
      const data = (await response.json()) as {
        ok?: boolean;
        error?: string;
      };
      if (!response.ok || !data.ok) {
        throw new Error(data.error ?? "OTP verification failed.");
      }
      if (typeof window !== "undefined") {
        window.localStorage.setItem(STORAGE_KEY, "true");
      }
      setVerified(true);
    } catch (nextError) {
      setError(
        nextError instanceof Error
          ? nextError.message
          : "OTP verification failed."
      );
    } finally {
      setVerifying(false);
    }
  }

  function handleLogout() {
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(STORAGE_KEY);
    }
    setPhone("");
    setOtp("");
    setStep("phone");
    setStatus("");
    setVerified(false);
  }

  if (verified) {
    return (
      <div className="relative">
        <div className="fixed right-6 top-6 z-30">
          <Button variant="outline" size="sm" onClick={handleLogout}>
            <LogOut className="size-4" />
            Sign out
          </Button>
        </div>
        <PhantomMeshApp
          initialView="dashboard"
          initialSurface="client"
          lockedSurface="client"
        />
      </div>
    );
  }

  return (
    <main className="relative min-h-screen overflow-hidden px-4 py-8 sm:px-6 lg:px-8">
      <div className="cyber-grid pointer-events-none absolute inset-0" />
      <div className="relative z-10 mx-auto flex min-h-[calc(100vh-4rem)] max-w-3xl items-center">
        <Card className="glass-panel w-full overflow-hidden shadow-2xl">
          <CardHeader>
            <Badge variant="default">Client access</Badge>
            <CardTitle className="mt-3 text-3xl text-cyan-100">
              Verify your phone
            </CardTitle>
            <CardDescription>
              Real SMS OTP login via Twilio Verify.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-slate-200">
                Phone number
              </span>
              <div className="flex items-center gap-3 rounded-md border border-white/10 bg-slate-950/60 px-3">
                <Phone className="size-4 text-cyan-200" />
                <input
                  value={phone}
                  onChange={(event) =>
                    setPhone(event.target.value.replace(/\D/g, "").slice(0, 10))
                  }
                  inputMode="numeric"
                  placeholder="9876543210"
                  className="h-12 flex-1 bg-transparent text-lg font-semibold text-white outline-none"
                />
              </div>
            </label>

            {step === "otp" ? (
              <label className="block">
                  <span className="mb-2 block text-sm font-semibold text-slate-200">
                    6-digit OTP
                  </span>
                <div className="flex items-center gap-3 rounded-md border border-white/10 bg-slate-950/60 px-3">
                  <KeyRound className="size-4 text-cyan-200" />
                  <input
                    value={otp}
                    onChange={(event) =>
                      setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))
                    }
                    inputMode="numeric"
                    placeholder="123456"
                    className="h-12 flex-1 bg-transparent text-lg font-semibold text-white outline-none"
                  />
                </div>
              </label>
            ) : null}

              {status ? (
                <div className="rounded-md border border-emerald-300/25 bg-emerald-300/10 px-3 py-2 text-sm text-emerald-100">
                  {status}
                </div>
              ) : null}

            {error ? (
              <div className="rounded-md border border-red-300/25 bg-red-300/10 px-3 py-2 text-sm text-red-100">
                {error}
              </div>
            ) : null}

            {step === "phone" ? (
              <Button className="w-full" onClick={handleSendOtp} disabled={sending}>
                <ShieldCheck className="size-4" />
                {sending ? "Sending OTP..." : "Send OTP"}
              </Button>
            ) : (
              <Button className="w-full" onClick={handleVerify} disabled={verifying}>
                <ShieldCheck className="size-4" />
                {verifying ? "Verifying..." : "Verify & Continue"}
              </Button>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
