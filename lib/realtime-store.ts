import type {
  AppSurface,
  CallEvent,
  CallEventKind,
  CallSession,
  RealtimeSnapshot
} from "@/lib/types";

type Subscriber = ReadableStreamDefaultController<Uint8Array>;

type RealtimeState = {
  sessions: CallSession[];
  events: CallEvent[];
  subscribers: Set<Subscriber>;
};

type IncomingEvent = {
  session_id?: string;
  kind: CallEventKind;
  surface?: AppSurface;
  score?: number;
  text?: string;
  scam_type?: string;
  payload?: Record<string, unknown>;
};

const encoder = new TextEncoder();

function getState(): RealtimeState {
  const globalState = globalThis as typeof globalThis & {
    __phantomRealtimeState?: RealtimeState;
  };

  if (!globalState.__phantomRealtimeState) {
    globalState.__phantomRealtimeState = {
      sessions: [],
      events: [],
      subscribers: new Set()
    };
  }

  return globalState.__phantomRealtimeState;
}

function newId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function writeSse(controller: Subscriber, event: string, data: unknown) {
  controller.enqueue(
    encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`)
  );
}

function broadcast(event: CallEvent) {
  const state = getState();
  for (const subscriber of state.subscribers) {
    try {
      writeSse(subscriber, "call-event", event);
    } catch {
      state.subscribers.delete(subscriber);
    }
  }
}

function upsertSession(event: CallEvent) {
  const state = getState();
  const now = event.created_at;
  const existing = state.sessions.find((session) => session.id === event.session_id);
  const status: CallSession["status"] =
    event.kind === "call_terminated"
      ? "terminated"
      : event.kind === "summary"
        ? "summary"
        : "active";

  if (!existing) {
    state.sessions = [
      {
        id: event.session_id,
        surface: event.surface,
        status,
        score: event.score ?? 0,
        scam_type: event.scam_type,
        transcript: event.kind === "transcript" ? event.text : undefined,
        created_at: now,
        updated_at: now
      },
      ...state.sessions
    ].slice(0, 24);
    return;
  }

  state.sessions = state.sessions.map((session) =>
    session.id === event.session_id
      ? {
          ...session,
          status,
          score: Math.max(session.score, event.score ?? session.score),
          scam_type: event.scam_type ?? session.scam_type,
          transcript:
            event.kind === "transcript" && event.text
              ? event.text
              : session.transcript,
          updated_at: now
        }
      : session
  );
}

export function getRealtimeSnapshot(): RealtimeSnapshot {
  const state = getState();
  return {
    sessions: state.sessions,
    events: state.events
  };
}

export function publishCallEvent(input: IncomingEvent): CallEvent {
  const state = getState();
  const event: CallEvent = {
    id: newId("evt"),
    session_id: input.session_id || newId("call"),
    kind: input.kind,
    surface: input.surface ?? "client",
    score: input.score,
    text: input.text,
    scam_type: input.scam_type,
    payload: input.payload,
    created_at: new Date().toISOString()
  };

  state.events = [event, ...state.events].slice(0, 80);
  upsertSession(event);
  broadcast(event);
  return event;
}

export function createRealtimeStream() {
  const state = getState();
  let controllerRef: Subscriber | null = null;

  return new ReadableStream<Uint8Array>({
    start(controller) {
      controllerRef = controller;
      state.subscribers.add(controller);
      writeSse(controller, "snapshot", getRealtimeSnapshot());
    },
    cancel() {
      if (controllerRef) state.subscribers.delete(controllerRef);
    }
  });
}
