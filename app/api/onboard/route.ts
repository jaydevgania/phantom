import { NextResponse } from "next/server";

export const runtime = "nodejs";

function isTenDigitPhone(value: string) {
  return /^\d{10}$/.test(value);
}

function isFourDigitOtp(value: string) {
  return /^\d{4}$/.test(value);
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as {
    step?: "phone" | "activate";
    phone?: string;
    otp?: string;
    acceptedTerms?: boolean;
    permissions?: {
      callDetection?: boolean;
      notifications?: boolean;
      forensicRecording?: boolean;
    };
  };

  if (body.step === "phone") {
    if (!isTenDigitPhone(body.phone ?? "")) {
      return NextResponse.json(
        { ok: false, error: "Enter any 10 digit phone number for the demo." },
        { status: 400 }
      );
    }

    return NextResponse.json({
      ok: true,
      request_id: `demo-otp-${Date.now()}`,
      message: "Demo OTP accepted. No SMS was sent."
    });
  }

  if (!isTenDigitPhone(body.phone ?? "")) {
    return NextResponse.json(
      { ok: false, error: "Phone number must be 10 digits." },
      { status: 400 }
    );
  }

  if (!isFourDigitOtp(body.otp ?? "")) {
    return NextResponse.json(
      { ok: false, error: "Enter any 4 digit OTP for the demo." },
      { status: 400 }
    );
  }

  if (!body.acceptedTerms) {
    return NextResponse.json(
      { ok: false, error: "Accept the demo terms to continue." },
      { status: 400 }
    );
  }

  return NextResponse.json({
    ok: true,
    user_id: `PMU-${String(Date.now()).slice(-6)}`,
    protection_status: "active",
    permissions: {
      callDetection: Boolean(body.permissions?.callDetection),
      notifications: Boolean(body.permissions?.notifications),
      forensicRecording: Boolean(body.permissions?.forensicRecording)
    },
    note: "Visual MVP only. No SMS sent and no data persisted."
  });
}
