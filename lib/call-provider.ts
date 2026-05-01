type StartCallInput = {
  to: string;
  sessionId: string;
  baseUrl: string;
};

type CallProviderResult = {
  ok: boolean;
  provider: "twilio" | "local";
  call_id: string;
  status: string;
  message: string;
};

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
  return digits.length === 10 ? `+91${digits}` : `+${digits}`;
}

export function getPublicBaseUrl(requestUrl?: string) {
  const configured = process.env.NEXT_PUBLIC_APP_URL;
  if (configured) return configured.replace(/\/$/, "");
  if (!requestUrl) return "http://localhost:3000";
  const url = new URL(requestUrl);
  return `${url.protocol}//${url.host}`;
}

export async function startProviderCall({
  to,
  sessionId,
  baseUrl
}: StartCallInput): Promise<CallProviderResult> {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const from = process.env.TWILIO_PHONE_NUMBER;
  const auth = twilioAuthHeader();

  if (!accountSid || !from || !auth) {
    return {
      ok: true,
      provider: "local",
      call_id: `local-call-${Date.now()}`,
      status: "queued",
      message: "Local call session created. Add Twilio env keys to place real calls."
    };
  }

  const form = new URLSearchParams();
  form.set("To", normalizePhone(to));
  form.set("From", from);
  form.set("Url", `${baseUrl}/api/calls/twiml?session_id=${sessionId}`);
  form.set("StatusCallback", `${baseUrl}/api/calls/status?session_id=${sessionId}`);
  form.set("StatusCallbackMethod", "POST");
  form.set("StatusCallbackEvent", "initiated ringing answered completed");
  form.set("Record", process.env.TWILIO_RECORD_CALLS === "true" ? "true" : "false");

  const response = await fetch(
    `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Calls.json`,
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
    sid?: string;
    status?: string;
    message?: string;
  };

  if (!response.ok) {
    return {
      ok: false,
      provider: "twilio",
      call_id: data.sid ?? `twilio-error-${Date.now()}`,
      status: "failed",
      message: data.message ?? "Twilio call could not be created."
    };
  }

  return {
    ok: true,
    provider: "twilio",
    call_id: data.sid ?? `twilio-call-${Date.now()}`,
    status: data.status ?? "queued",
    message: "Twilio call queued."
  };
}

export async function endProviderCall(callId: string): Promise<CallProviderResult> {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const auth = twilioAuthHeader();

  if (!accountSid || !auth || !callId.startsWith("CA")) {
    return {
      ok: true,
      provider: "local",
      call_id: callId || `local-call-${Date.now()}`,
      status: "completed",
      message: "Local call session terminated."
    };
  }

  const form = new URLSearchParams();
  form.set("Status", "completed");

  const response = await fetch(
    `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Calls/${callId}.json`,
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
    sid?: string;
    status?: string;
    message?: string;
  };

  return {
    ok: response.ok,
    provider: "twilio",
    call_id: data.sid ?? callId,
    status: data.status ?? (response.ok ? "completed" : "failed"),
    message: response.ok ? "Twilio call terminated." : data.message ?? "Could not terminate call."
  };
}
