import { NextResponse } from "next/server";

export const runtime = "nodejs";

function twilioAuthHeader() {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  if (!accountSid || !authToken) return null;
  const token = Buffer.from(`${accountSid}:${authToken}`).toString("base64");
  return `Basic ${token}`;
}

function normalizePhone(value: string) {
  const trimmed = value.trim();
  if (trimmed.startsWith("+")) return trimmed;
  const digits = trimmed.replace(/\D/g, "");
  if (digits.length === 10) return `+91${digits}`;
  if (digits.length >= 11 && digits.length <= 15) return `+${digits}`;
  return null;
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as {
    phone?: string;
    code?: string;
  };
  const phone = normalizePhone(body.phone ?? "");
  const code = String(body.code ?? "").trim();

  if (!phone || !/^\d{4,8}$/.test(code)) {
    return NextResponse.json(
      { ok: false, error: "Enter a valid phone number and OTP code." },
      { status: 400 }
    );
  }

  const serviceSid = process.env.TWILIO_VERIFY_SERVICE_SID;
  const auth = twilioAuthHeader();
  if (!serviceSid || !auth) {
    return NextResponse.json(
      { ok: false, error: "Twilio Verify is not configured." },
      { status: 500 }
    );
  }

  const form = new URLSearchParams();
  form.set("To", phone);
  form.set("Code", code);

  const response = await fetch(
    `https://verify.twilio.com/v2/Services/${serviceSid}/VerificationCheck`,
    {
      method: "POST",
      headers: {
        Authorization: auth,
        "Content-Type": "application/x-www-form-urlencoded"
      },
      body: form
    }
  );

  const data = (await response.json().catch(() => ({}))) as {
    status?: string;
    message?: string;
    detail?: string;
  };

  if (!response.ok) {
    return NextResponse.json(
      { ok: false, error: data.message ?? data.detail ?? "OTP verification failed." },
      { status: 502 }
    );
  }

  if (data.status !== "approved") {
    return NextResponse.json(
      { ok: false, error: "Invalid or expired OTP." },
      { status: 401 }
    );
  }

  return NextResponse.json({ ok: true, status: data.status });
}
