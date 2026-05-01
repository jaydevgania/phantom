"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BellRing,
  Check,
  ChevronRight,
  Lock,
  Phone,
  ShieldCheck,
  Sparkles,
  Waves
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
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

type OnboardStep = "phone" | "otp" | "permissions";

type PermissionState = {
  callDetection: boolean;
  notifications: boolean;
  forensicRecording: boolean;
};

export function OnboardingApp() {
  const router = useRouter();
  const [step, setStep] = useState<OnboardStep>("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [permissions, setPermissions] = useState<PermissionState>({
    callDetection: true,
    notifications: true,
    forensicRecording: false
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const phoneValid = /^\d{10}$/.test(phone);
  const otpValid = /^\d{4}$/.test(otp);
  const canActivate =
    phoneValid && otpValid && acceptedTerms && permissions.callDetection;

  const progress = useMemo(() => {
    if (step === "phone") return 33;
    if (step === "otp") return 66;
    return 100;
  }, [step]);

  async function submitPhone() {
    setError("");
    setLoading(true);
    try {
      const response = await fetch("/api/onboard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ step: "phone", phone })
      });
      const data = (await response.json()) as { ok?: boolean; error?: string };
      if (!response.ok || !data.ok) throw new Error(data.error);
      setStep("otp");
    } catch (nextError) {
      setError(
        nextError instanceof Error
          ? nextError.message
          : "Could not start onboarding."
      );
    } finally {
      setLoading(false);
    }
  }

  async function activate() {
    setError("");
    setLoading(true);
    try {
      const response = await fetch("/api/onboard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          step: "activate",
          phone,
          otp,
          acceptedTerms,
          permissions
        })
      });
      const data = (await response.json()) as { ok?: boolean; error?: string };
      if (!response.ok || !data.ok) throw new Error(data.error);
      router.push("/client");
    } catch (nextError) {
      setError(
        nextError instanceof Error
          ? nextError.message
          : "Could not activate Phantom Protection."
      );
    } finally {
      setLoading(false);
    }
  }

  function updatePermission(key: keyof PermissionState, value: boolean) {
    setPermissions((current) => ({ ...current, [key]: value }));
  }

  return (
    <main className="relative min-h-screen overflow-hidden px-4 py-6 sm:px-6 lg:px-8">
      <div className="cyber-grid pointer-events-none absolute inset-0" />
      <div className="relative z-10 mx-auto grid min-h-[calc(100vh-3rem)] max-w-6xl items-center gap-6 lg:grid-cols-[0.85fr_1.15fr]">
        <section className="space-y-6">
          <Badge variant="default">User onboarding</Badge>
          <div>
            <h1 className="text-5xl font-black leading-none text-white sm:text-6xl">
              Activate Phantom Protection
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-8 text-slate-300">
              A realistic visual onboarding flow for the MVP. No SMS is sent,
              no phone data is stored, and any valid demo code works.
            </p>
          </div>

          <div className="glass-panel rounded-lg border border-white/10 p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs uppercase tracking-[0.2em] text-slate-500">
                Setup progress
              </span>
              <span className="text-sm font-semibold text-cyan-100">
                {progress}%
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-slate-950">
              <div
                className="h-full rounded-full bg-gradient-to-r from-cyan-300 via-teal-300 to-emerald-300 transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </section>

        <Card className="glass-panel overflow-hidden shadow-2xl">
          <CardHeader>
            <CardTitle className="text-cyan-100">
              {step === "phone"
                ? "Verify your number"
                : step === "otp"
                  ? "Enter demo OTP"
                  : "Permissions and privacy"}
            </CardTitle>
            <CardDescription>
              {step === "phone"
                ? "Any 10 digits accepted."
                : step === "otp"
                  ? "Any 4 digits accepted."
                  : "Choose what Phantom can do during protection."}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            {step === "phone" ? (
              <div className="space-y-4">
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
                <Button className="w-full" disabled={!phoneValid || loading} onClick={submitPhone}>
                  Send Demo OTP
                  <ChevronRight className="size-4" />
                </Button>
              </div>
            ) : null}

            {step === "otp" ? (
              <div className="space-y-4">
                <div className="rounded-md border border-emerald-300/25 bg-emerald-300/10 px-3 py-2 text-sm font-semibold text-emerald-100">
                  Demo: any code works
                </div>
                <label className="block">
                  <span className="mb-2 block text-sm font-semibold text-slate-200">
                    4-digit OTP
                  </span>
                  <input
                    value={otp}
                    onChange={(event) =>
                      setOtp(event.target.value.replace(/\D/g, "").slice(0, 4))
                    }
                    inputMode="numeric"
                    placeholder="1234"
                    className="h-14 w-full rounded-md border border-white/10 bg-slate-950/60 px-4 text-center text-3xl font-black tracking-[0.5em] text-white outline-none"
                  />
                </label>
                <Button className="w-full" disabled={!otpValid} onClick={() => setStep("permissions")}>
                  Continue
                  <ChevronRight className="size-4" />
                </Button>
              </div>
            ) : null}

            {step === "permissions" ? (
              <div className="space-y-4">
                {[
                  {
                    key: "callDetection" as const,
                    icon: <Waves className="size-4" />,
                    title: "Call detection",
                    body: "Monitor live transcript signals for scam patterns."
                  },
                  {
                    key: "notifications" as const,
                    icon: <BellRing className="size-4" />,
                    title: "Notifications",
                    body: "Show urgent alerts when risk crosses thresholds."
                  },
                  {
                    key: "forensicRecording" as const,
                    icon: <Lock className="size-4" />,
                    title: "Forensic recording",
                    body: "Privacy gate: raw audio stays off until risk score 60, and this MVP still stores nothing."
                  }
                ].map((item) => (
                  <div
                    key={item.key}
                    className="rounded-md border border-white/10 bg-slate-950/45 p-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex gap-3">
                        <div className="mt-1 text-cyan-200">{item.icon}</div>
                        <div>
                          <p className="font-semibold text-slate-100">{item.title}</p>
                          <p className="mt-1 text-sm leading-6 text-slate-400">
                            {item.body}
                          </p>
                        </div>
                      </div>
                      <Switch
                        checked={permissions[item.key]}
                        onCheckedChange={(value) =>
                          updatePermission(item.key, value)
                        }
                      />
                    </div>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={() => setAcceptedTerms((current) => !current)}
                  className="flex w-full items-start gap-3 rounded-md border border-white/10 bg-white/5 p-3 text-left"
                >
                  <span
                    className={cn(
                      "mt-1 flex size-5 items-center justify-center rounded border",
                      acceptedTerms
                        ? "border-emerald-300 bg-emerald-300 text-slate-950"
                        : "border-slate-500"
                    )}
                  >
                    {acceptedTerms ? <Check className="size-3.5" /> : null}
                  </span>
                  <span className="text-sm leading-6 text-slate-300">
                    I accept the demo terms and understand this MVP sends no SMS,
                    stores no data, and uses mock protection flows.
                  </span>
                </button>

                <Button
                  className="w-full"
                  disabled={!canActivate || loading}
                  onClick={activate}
                >
                  <ShieldCheck className="size-4" />
                  Activate Phantom Protection
                </Button>
              </div>
            ) : null}

            {error ? (
              <div className="rounded-md border border-red-300/30 bg-red-500/12 px-3 py-2 text-sm text-red-100">
                {error}
              </div>
            ) : null}

            <div className="flex items-center gap-2 rounded-md border border-cyan-300/20 bg-cyan-300/10 px-3 py-2 text-xs text-cyan-100">
              <Sparkles className="size-3.5" />
              Frontend calls a mock backend, but nothing is persisted.
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
