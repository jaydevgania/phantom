export type DetectionResult = {
  transcript: string;
  score: number;
  scam_type: string;
  key_phrases: string[];
  should_engage: boolean;
};

export type ConversationMessage = {
  id: string;
  role: "scammer" | "phantom";
  text: string;
  audioUrl?: string;
};

export type SwarmEntry = {
  id: number;
  scam_type: string;
  key_phrases: string[];
  payment_ask: string;
  tactics: string[];
  created_at?: string;
};

export type SwarmFeedResult = {
  entries: SwarmEntry[];
  total_count: number;
};

export type VerificationStatus = "queued" | "checking" | "match" | "warning" | "fail";

export type VerificationCheck = {
  id: string;
  label: string;
  registry: string;
  status: VerificationStatus;
  detail: string;
  latencyMs: number;
};

export type DossierResult = {
  upi_handles: string[];
  phone_numbers: string[];
  authority: string;
  region: string;
  related_cases: number;
  registered_name: string;
  prior_case_count: number;
  geo_cluster: string;
  registry_matches: VerificationCheck[];
};

export type ScammerProfile = {
  id: string;
  region: string;
  behaviorType: string;
  confidence: number;
  registeredName?: string;
  priorCaseCount?: number;
  geoCluster?: string;
};

export type SimulationStage =
  | "idle"
  | "listening"
  | "incoming"
  | "detecting"
  | "engaged"
  | "conversation"
  | "summary";

export type AppSurface = "client" | "developer";

export type CinematicAct = {
  id: number;
  title: string;
  scoreFloor: number;
  scoreCeiling: number;
  beat: string;
};

export type PriorityAlert = {
  id: string;
  score: 50 | 65 | 75;
  label: string;
  createdAt: number;
};

export type AskPhantomMessage = {
  id: string;
  role: "user" | "phantom";
  text: string;
};

export type CallEventKind =
  | "session_started"
  | "transcript"
  | "detection"
  | "phantom_engaged"
  | "caller_turn"
  | "phantom_turn"
  | "call_terminated"
  | "summary";

export type CallEvent = {
  id: string;
  session_id: string;
  kind: CallEventKind;
  surface: AppSurface;
  score?: number;
  text?: string;
  scam_type?: string;
  payload?: Record<string, unknown>;
  created_at: string;
};

export type CallSession = {
  id: string;
  surface: AppSurface;
  status: "active" | "terminated" | "summary";
  score: number;
  scam_type?: string;
  transcript?: string;
  created_at: string;
  updated_at: string;
};

export type RealtimeSnapshot = {
  sessions: CallSession[];
  events: CallEvent[];
};
