"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Mic,
  MonitorCog,
  PhoneOff,
  Radio,
  RotateCcw,
  Shield,
  Upload
} from "lucide-react";
import { AskPhantom } from "@/components/ask-phantom";
import { CinematicActRail } from "@/components/cinematic-act-rail";
import { DetectionPanel } from "@/components/panels/detection-panel";
import { ForensicDossierPanel } from "@/components/panels/forensic-dossier-panel";
import { LiveVerificationPanel } from "@/components/panels/live-verification-panel";
import { PhantomAIPanel } from "@/components/panels/phantom-ai-panel";
import { SwarmIntelligencePanel } from "@/components/panels/swarm-intelligence-panel";
import { FinalSummary } from "@/components/final-summary";
import { IncomingCall } from "@/components/incoming-call";
import { Landing } from "@/components/landing";
import { PriorityAlertStrip } from "@/components/priority-alert-strip";
import { PrivacyGate } from "@/components/privacy-gate";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DEMO_DETECTION,
  DEMO_SCAMMER_TURNS,
  DEMO_SWARM_ENTRIES,
  DEMO_VERIFICATION_CHECKS,
  buildProfile,
  getDemoPhantomReply
} from "@/lib/demo-data";
import { downloadDossierPdf } from "@/lib/report";
import type {
  AppSurface,
  ConversationMessage,
  DetectionResult,
  DossierResult,
  CallEventKind,
  PriorityAlert,
  ScammerProfile,
  SimulationStage,
  SwarmEntry,
  SwarmFeedResult,
  VerificationCheck
} from "@/lib/types";

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

type SpeechRecognitionResultLike = {
  0: { transcript: string };
  isFinal: boolean;
  length: number;
};

type SpeechRecognitionEventLike = {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
};

type SpeechRecognitionLike = {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};

type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

type BrowserWindow = Window &
  typeof globalThis & {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
    webkitAudioContext?: typeof AudioContext;
  };

type PhantomMeshAppProps = {
  initialView?: "landing" | "dashboard";
  initialSurface?: AppSurface;
  lockedSurface?: AppSurface;
};

export function PhantomMeshApp({
  initialView = "landing",
  initialSurface = "client",
  lockedSurface
}: PhantomMeshAppProps) {
  const [view, setView] = useState<"landing" | "dashboard">(initialView);
  const [surface, setSurface] = useState<AppSurface>(lockedSurface ?? initialSurface);
  const activeSurface = lockedSurface ?? surface;
  const [stage, setStage] = useState<SimulationStage>("idle");
  const [detection, setDetection] = useState<DetectionResult | null>(null);
  const [transcript, setTranscript] = useState("");
  const [score, setScore] = useState(0);
  const [conversation, setConversation] = useState<ConversationMessage[]>([]);
  const [dossier, setDossier] = useState<DossierResult | null>(null);
  const [profile, setProfile] = useState<ScammerProfile | null>(null);
  const [timeWasted, setTimeWasted] = useState(0);
  const [swarmEntries, setSwarmEntries] =
    useState<SwarmEntry[]>(DEMO_SWARM_ENTRIES);
  const [protectedCount, setProtectedCount] = useState(12847);
  const [swarmConnected, setSwarmConnected] = useState(false);
  const [priorityAlerts, setPriorityAlerts] = useState<PriorityAlert[]>([]);
  const [verificationChecks, setVerificationChecks] = useState<VerificationCheck[]>(
    []
  );
  const [liveListening, setLiveListening] = useState(false);
  const [liveStatus, setLiveStatus] = useState("Standing by");
  const [callTerminated, setCallTerminated] = useState(false);
  const [callTerminationStatus, setCallTerminationStatus] = useState("");

  const runIdRef = useRef(0);
  const scoreIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const timerIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const liveDetectTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const conversationRef = useRef<ConversationMessage[]>([]);
  const sessionIdRef = useRef("");
  const engagementStartedRef = useRef(false);
  const firedAlertsRef = useRef<Set<number>>(new Set());
  const verificationStartedRef = useRef(false);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  const clearIntervals = useCallback(() => {
    if (scoreIntervalRef.current) clearInterval(scoreIntervalRef.current);
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    if (liveDetectTimeoutRef.current) clearTimeout(liveDetectTimeoutRef.current);
    scoreIntervalRef.current = null;
    timerIntervalRef.current = null;
    liveDetectTimeoutRef.current = null;
  }, []);

  const publishRealtimeEvent = useCallback(
    async ({
      kind,
      score: eventScore,
      text,
      scam_type,
      surface: eventSurface,
      payload
    }: {
      kind: CallEventKind;
      score?: number;
      text?: string;
      scam_type?: string;
      surface?: AppSurface;
      payload?: Record<string, unknown>;
    }) => {
      if (!sessionIdRef.current) {
        sessionIdRef.current = `call-${Date.now()}`;
      }

      try {
        await fetch("/api/realtime/events", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            session_id: sessionIdRef.current,
            kind,
            surface: eventSurface ?? activeSurface,
            score: eventScore,
            text,
            scam_type,
            payload
          })
        });
      } catch {
        // The app remains usable offline; the operator stream catches up locally
        // when the API is available.
      }
    },
    [activeSurface]
  );

  const speakText = useCallback((text: string, rate = 0.92) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "hi-IN";
    utterance.rate = rate;
    utterance.pitch = 0.82;
    window.speechSynthesis.speak(utterance);
  }, []);

  const playAudio = useCallback(
    (text: string, audioUrl?: string) => {
      if (audioUrl && !audioUrl.startsWith("mock://")) {
        const audio = new Audio(audioUrl);
        audio.play().catch(() => speakText(text));
        return;
      }
      speakText(text);
    },
    [speakText]
  );

  const playPreloadedScenarioAudio = useCallback(() => {
    const audio = new Audio("/audio/scam-call-demo.wav");
    audio.volume = 0.24;
    audio.play().catch(() => undefined);
  }, []);

  const playPriorityBeep = useCallback((threshold: 50 | 65 | 75) => {
    if (typeof window === "undefined") return;
    const browserWindow = window as BrowserWindow;
    const AudioContextCtor =
      browserWindow.AudioContext ?? browserWindow.webkitAudioContext;
    if (!AudioContextCtor) return;

    const context = new AudioContextCtor();
    const beepCount = threshold === 75 ? 3 : threshold === 65 ? 2 : 1;
    const baseFrequency = threshold === 75 ? 980 : threshold === 65 ? 760 : 560;

    for (let index = 0; index < beepCount; index += 1) {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      const start = context.currentTime + index * 0.18;
      oscillator.type = threshold === 75 ? "sawtooth" : "sine";
      oscillator.frequency.setValueAtTime(baseFrequency + index * 90, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.14, start + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.12);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start(start);
      oscillator.stop(start + 0.13);
    }

    setTimeout(() => {
      void context.close();
    }, 900);
  }, []);

  const startVerificationSequence = useCallback(async (runId: number) => {
    if (verificationStartedRef.current) return;
    verificationStartedRef.current = true;

    setVerificationChecks(
      DEMO_VERIFICATION_CHECKS.map((check) => ({
        ...check,
        status: "queued"
      }))
    );

    for (const check of DEMO_VERIFICATION_CHECKS) {
      if (runId !== runIdRef.current) return;
      await delay(320);
      setVerificationChecks((current) =>
        current.map((item) =>
          item.id === check.id ? { ...item, status: "checking" } : item
        )
      );
      await delay(Math.min(720, check.latencyMs));
      if (runId !== runIdRef.current) return;
      setVerificationChecks((current) =>
        current.map((item) => (item.id === check.id ? check : item))
      );
    }
  }, []);

  const resetState = useCallback(() => {
    runIdRef.current += 1;
    clearIntervals();
    recognitionRef.current?.stop();
    recognitionRef.current = null;
    sessionIdRef.current = "";
    engagementStartedRef.current = false;
    firedAlertsRef.current = new Set();
    verificationStartedRef.current = false;
    conversationRef.current = [];
    setStage("idle");
    setDetection(null);
    setTranscript("");
    setScore(0);
    setConversation([]);
    setDossier(null);
    setProfile(null);
    setTimeWasted(0);
    setPriorityAlerts([]);
    setVerificationChecks([]);
    setLiveListening(false);
    setLiveStatus("Standing by");
    setCallTerminated(false);
    setCallTerminationStatus("");
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }, [clearIntervals]);

  const typeTranscript = useCallback(async (text: string, runId: number) => {
    setTranscript("");
    const step = Math.max(2, Math.ceil(text.length / 120));
    for (let index = step; index <= text.length; index += step) {
      if (runId !== runIdRef.current) return;
      setTranscript(text.slice(0, index));
      await delay(28);
    }
    if (runId === runIdRef.current) setTranscript(text);
  }, []);

  const typeConversationMessage = useCallback(
    async (
      runId: number,
      role: ConversationMessage["role"],
      text: string,
      audioUrl?: string
    ) => {
      const id = `${role}-${Date.now()}-${conversationRef.current.length}`;
      const draft: ConversationMessage = { id, role, text: "", audioUrl };
      conversationRef.current = [...conversationRef.current, draft];
      setConversation(conversationRef.current);

      const step = role === "phantom" ? 2 : 3;
      for (let index = step; index <= text.length; index += step) {
        if (runId !== runIdRef.current) return;
        conversationRef.current = conversationRef.current.map((message) =>
          message.id === id ? { ...message, text: text.slice(0, index) } : message
        );
        setConversation(conversationRef.current);
        await delay(role === "phantom" ? 24 : 18);
      }

      if (runId !== runIdRef.current) return;
      conversationRef.current = conversationRef.current.map((message) =>
        message.id === id ? { ...message, text, audioUrl } : message
      );
      setConversation(conversationRef.current);
    },
    []
  );

  const startTimer = useCallback(() => {
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    timerIntervalRef.current = setInterval(() => {
      setTimeWasted((current) => current + 1);
    }, 1000);
  }, []);

  const fetchDossier = useCallback(
    async (result: DetectionResult, runId: number) => {
      try {
        const response = await fetch("/api/forensics/dossier", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            transcript: result.transcript
          })
        });
        const nextDossier = (await response.json()) as DossierResult;
        if (runId !== runIdRef.current) return;
        setDossier(nextDossier);
        setProfile(buildProfile(nextDossier, result));
      } catch {
        if (runId !== runIdRef.current) return;
        const fallback = {
          upi_handles: ["secure-kvc@okaxis"],
          phone_numbers: ["9876543210"],
          authority: "RBI fraud department",
          region: "Likely North/West India call-center pattern",
          related_cases: 38,
          registered_name: "Rakesh Kumar / mule wallet cluster",
          prior_case_count: 38,
          geo_cluster: "Delhi NCR - Jaipur - Indore corridor",
          registry_matches: DEMO_VERIFICATION_CHECKS
        };
        setDossier(fallback);
        setProfile(buildProfile(fallback, result));
      }
    },
    []
  );

  const requestPhantomReply = useCallback(
    async (scammerUtterance: string) => {
      let phantomReply = getDemoPhantomReply(conversationRef.current.length);
      let audioUrl = "mock://browser-speech/phantom";

      try {
        const response = await fetch("/api/phantom/turn", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            conversation: conversationRef.current,
            scammer_utterance: scammerUtterance
          })
        });
        const data = (await response.json()) as {
          phantom_reply_text?: string;
          phantom_audio_url?: string;
        };
        phantomReply = data.phantom_reply_text || phantomReply;
        audioUrl = data.phantom_audio_url || audioUrl;
      } catch {
        phantomReply = getDemoPhantomReply(conversationRef.current.length);
      }

      return { phantomReply, audioUrl };
    },
    []
  );

  const beginConversation = useCallback(
    async (runId: number) => {
      if (runId !== runIdRef.current) return;
      setStage("conversation");
      startTimer();

      for (let index = 0; index < DEMO_SCAMMER_TURNS.length; index += 1) {
        if (runId !== runIdRef.current) return;
        const scammerUtterance = DEMO_SCAMMER_TURNS[index];
        await delay(index === 0 ? 450 : 900);
        await typeConversationMessage(runId, "scammer", scammerUtterance);
        void publishRealtimeEvent({
          kind: "caller_turn",
          score,
          text: scammerUtterance
        });
        await delay(520);

        const { phantomReply, audioUrl } =
          await requestPhantomReply(scammerUtterance);

        await typeConversationMessage(runId, "phantom", phantomReply, audioUrl);
        void publishRealtimeEvent({
          kind: "phantom_turn",
          score,
          text: phantomReply
        });
        playAudio(phantomReply, audioUrl);
      }

      if (runId !== runIdRef.current) return;
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
      setStage("summary");
      void publishRealtimeEvent({
        kind: "summary",
        score,
        payload: { time_wasted: timeWasted }
      });
    },
    [
      playAudio,
      publishRealtimeEvent,
      requestPhantomReply,
      score,
      startTimer,
      timeWasted,
      typeConversationMessage
    ]
  );

  const handleCallerTurn = useCallback(
    async (text: string) => {
      const runId = runIdRef.current;
      if (stage !== "conversation" && stage !== "engaged") {
        setStage("conversation");
      }
      if (!timerIntervalRef.current) startTimer();

      await typeConversationMessage(runId, "scammer", text);
      void publishRealtimeEvent({
        kind: "caller_turn",
        score,
        text
      });
      if (runId !== runIdRef.current) return;

      const { phantomReply, audioUrl } = await requestPhantomReply(text);
      if (runId !== runIdRef.current) return;

      await typeConversationMessage(runId, "phantom", phantomReply, audioUrl);
      void publishRealtimeEvent({
        kind: "phantom_turn",
        score,
        text: phantomReply
      });
      playAudio(phantomReply, audioUrl);
    },
    [
      playAudio,
      publishRealtimeEvent,
      requestPhantomReply,
      score,
      stage,
      startTimer,
      typeConversationMessage
    ]
  );

  const triggerMilestones = useCallback(
    (currentScore: number, result: DetectionResult, runId: number) => {
      ([50, 65, 75] as const).forEach((threshold) => {
        if (currentScore >= threshold && !firedAlertsRef.current.has(threshold)) {
          firedAlertsRef.current.add(threshold);
          playPriorityBeep(threshold);
          setPriorityAlerts((current) => [
            ...current,
            {
              id: `alert-${threshold}-${Date.now()}`,
              score: threshold,
              label:
                threshold === 50
                  ? "Suspicious pattern"
                  : threshold === 65
                    ? "Identity mismatch"
                    : "Phantom engagement",
              createdAt: Date.now()
            }
          ]);
        }
      });

      if (currentScore >= 50) {
        void startVerificationSequence(runId);
      }

      if (
        currentScore >= 75 &&
        !engagementStartedRef.current &&
        result.should_engage
      ) {
        engagementStartedRef.current = true;
        setStage("engaged");
        void publishRealtimeEvent({
          kind: "phantom_engaged",
          score: currentScore,
          scam_type: result.scam_type,
          payload: { key_phrases: result.key_phrases }
        });
        void fetchDossier(result, runId);
        setTimeout(() => {
          void beginConversation(runId);
        }, 900);
      }
    },
    [
      beginConversation,
      fetchDossier,
      playPriorityBeep,
      publishRealtimeEvent,
      startVerificationSequence
    ]
  );

  const animateScore = useCallback(
    (target: number, result: DetectionResult, runId: number) => {
      if (scoreIntervalRef.current) clearInterval(scoreIntervalRef.current);
      let current = 0;
      scoreIntervalRef.current = setInterval(() => {
        if (runId !== runIdRef.current) {
          if (scoreIntervalRef.current) clearInterval(scoreIntervalRef.current);
          return;
        }

        current = Math.min(target, current + 2);
        setScore(current);
        triggerMilestones(current, result, runId);

        if (current >= target && scoreIntervalRef.current) {
          clearInterval(scoreIntervalRef.current);
          scoreIntervalRef.current = null;
        }
      }, 190);
    },
    [triggerMilestones]
  );

  const runDetection = useCallback(
    async (runId: number, file?: File) => {
      setStage(file ? "detecting" : "detecting");
      setDetection(null);
      setTranscript("");
      setScore(0);
      setDossier(null);
      setProfile(null);
      setConversation([]);
      setPriorityAlerts([]);
      setVerificationChecks([]);
      setLiveStatus(file ? "Analyzing uploaded call" : "Running cinematic call scenario");
      conversationRef.current = [];
      engagementStartedRef.current = false;
      firedAlertsRef.current = new Set();
      verificationStartedRef.current = false;

      const formData = new FormData();
      if (file) formData.append("audio", file);

      let result = DEMO_DETECTION;
      try {
        const response = await fetch("/api/detect", {
          method: "POST",
          body: formData
        });
        result = (await response.json()) as DetectionResult;
      } catch {
        result = DEMO_DETECTION;
      }

      if (runId !== runIdRef.current) return;
      setDetection(result);
      void typeTranscript(result.transcript, runId);
      void publishRealtimeEvent({
        kind: "transcript",
        text: result.transcript,
        scam_type: result.scam_type,
        score: result.score
      });
      void publishRealtimeEvent({
        kind: "detection",
        score: result.score,
        scam_type: result.scam_type,
        payload: {
          key_phrases: result.key_phrases,
          should_engage: result.should_engage
        }
      });
      animateScore(result.score, result, runId);
    },
    [animateScore, publishRealtimeEvent, typeTranscript]
  );

  const scoreLiveText = useCallback(
    async (text: string, runId: number) => {
      if (text.trim().length < 12) return;
      try {
        const response = await fetch("/api/detect", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            text
          })
        });
        const result = (await response.json()) as DetectionResult;
        if (runId !== runIdRef.current) return;
        setDetection(result);
        setScore(result.score);
        void publishRealtimeEvent({
          kind: "transcript",
          text,
          score: result.score,
          scam_type: result.scam_type
        });
        void publishRealtimeEvent({
          kind: "detection",
          score: result.score,
          scam_type: result.scam_type,
          payload: { key_phrases: result.key_phrases }
        });
        triggerMilestones(result.score, result, runId);
      } catch {
        if (runId !== runIdRef.current) return;
        setLiveStatus("Live scoring paused. Still listening locally.");
      }
    },
    [publishRealtimeEvent, triggerMilestones]
  );

  const startLiveProtection = useCallback(() => {
    resetState();
    setView("dashboard");
    setSurface("client");
    setStage("listening");
    setLiveListening(true);
    setLiveStatus("Listening to live call audio");
    sessionIdRef.current = `call-${Date.now()}`;
    void publishRealtimeEvent({
      kind: "session_started",
      surface: "client",
      payload: { mode: "live_protection" }
    });

    const runId = runIdRef.current;
    const browserWindow = window as BrowserWindow;
    const Recognition =
      browserWindow.SpeechRecognition ?? browserWindow.webkitSpeechRecognition;

    if (!Recognition) {
      setLiveStatus("Browser speech recognition unavailable. Running protected scenario stream.");
      playPreloadedScenarioAudio();
      setTimeout(() => {
        if (runId === runIdRef.current) void runDetection(runId);
      }, 700);
      return;
    }

    try {
      const recognition = new Recognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = "en-IN";
      recognition.onresult = (event) => {
        let nextTranscript = "";
        for (let index = 0; index < event.results.length; index += 1) {
          nextTranscript += `${event.results[index][0].transcript} `;
        }
        nextTranscript = nextTranscript.trim();
        setTranscript(nextTranscript);
        setStage("detecting");
        setLiveStatus("Live transcript scoring");

        if (liveDetectTimeoutRef.current) {
          clearTimeout(liveDetectTimeoutRef.current);
        }
        liveDetectTimeoutRef.current = setTimeout(() => {
          void scoreLiveText(nextTranscript, runId);
        }, 550);
      };
      recognition.onerror = () => {
        setLiveStatus("Mic permission or browser speech failed. Running protected scenario stream.");
        playPreloadedScenarioAudio();
        void runDetection(runId);
      };
      recognition.onend = () => {
        if (runId === runIdRef.current && liveListening) {
          setLiveStatus("Live listener paused");
        }
      };
      recognition.start();
      recognitionRef.current = recognition;
    } catch {
      setLiveStatus("Could not start live listener. Running protected scenario stream.");
      playPreloadedScenarioAudio();
      void runDetection(runId);
    }
  }, [
    liveListening,
    playPreloadedScenarioAudio,
    publishRealtimeEvent,
    resetState,
    runDetection,
    scoreLiveText
  ]);

  const startSimulation = useCallback(() => {
    resetState();
    setView("dashboard");
    setSurface(activeSurface);
    const runId = runIdRef.current;
    sessionIdRef.current = `call-${Date.now()}`;
    setStage("incoming");
    setProtectedCount((count) => Math.max(count, 12847));
    void publishRealtimeEvent({
      kind: "session_started",
      surface: activeSurface,
      payload: { mode: "cinematic_call" }
    });

    playPreloadedScenarioAudio();
    playAudio(
      "Madam, main RBI fraud department se bol raha hoon. Aapka bank account block hone wala hai. Turant verification kijiye."
    );

    setTimeout(() => {
      if (runId === runIdRef.current) void runDetection(runId);
    }, 850);
  }, [
    playAudio,
    playPreloadedScenarioAudio,
    publishRealtimeEvent,
    resetState,
    runDetection,
    activeSurface
  ]);

  const startUploadFlow = useCallback(() => {
    resetState();
    setView("dashboard");
    setSurface("developer");
  }, [resetState]);

  const analyzeUpload = useCallback(
    (file: File) => {
      resetState();
      setView("dashboard");
      setSurface("developer");
      sessionIdRef.current = `call-${Date.now()}`;
      void publishRealtimeEvent({
        kind: "session_started",
        surface: "developer",
        payload: { mode: "uploaded_call", file_name: file.name }
      });
      const runId = runIdRef.current;
      void runDetection(runId, file);
    },
    [publishRealtimeEvent, resetState, runDetection]
  );

  const downloadReport = useCallback(() => {
    if (!detection || !dossier) return;
    downloadDossierPdf({
      detection,
      dossier,
      profile,
      timeWasted
    });
  }, [detection, dossier, profile, timeWasted]);

  const cutCall = useCallback(async () => {
    runIdRef.current += 1;
    clearIntervals();
    recognitionRef.current?.stop();
    recognitionRef.current = null;
    setLiveListening(false);
    setCallTerminated(true);
    setStage("summary");
    setLiveStatus("Call terminated by user");
    setCallTerminationStatus("Terminating call...");

    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }

    try {
      const response = await fetch("/api/call", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "cut",
          call_id: `phantom-live-${Date.now()}`,
          reason: "User pressed Cut Call"
        })
      });
      const data = (await response.json()) as {
        status?: string;
        terminated_at?: string;
      };
      setCallTerminationStatus(
        data.status === "terminated"
          ? "Call cut successfully"
          : "Call cut locally"
      );
    } catch {
      setCallTerminationStatus("Call cut locally");
    }
    void publishRealtimeEvent({
      kind: "call_terminated",
      score,
      payload: { reason: "User pressed Cut Call" }
    });
  }, [clearIntervals, publishRealtimeEvent, score]);

  useEffect(() => {
    let source: EventSource | null = null;
    let polling: ReturnType<typeof setInterval> | null = null;

    const fetchFeed = async () => {
      try {
        const response = await fetch("/api/swarm/feed", { cache: "no-store" });
        const data = (await response.json()) as SwarmFeedResult;
        setSwarmEntries(data.entries);
        setProtectedCount(data.total_count);
      } catch {
        setSwarmEntries(DEMO_SWARM_ENTRIES);
      }
    };

    if (typeof window !== "undefined" && "EventSource" in window) {
      source = new EventSource("/api/swarm/feed?stream=1");
      source.addEventListener("swarm", (event) => {
        const data = JSON.parse((event as MessageEvent).data) as SwarmFeedResult;
        setSwarmEntries(data.entries);
        setProtectedCount(data.total_count);
        setSwarmConnected(true);
      });
      source.onerror = () => {
        setSwarmConnected(false);
        source?.close();
        if (!polling) {
          void fetchFeed();
          polling = setInterval(fetchFeed, 3500);
        }
      };
    } else {
      void fetchFeed();
      polling = setInterval(fetchFeed, 3500);
    }

    return () => {
      source?.close();
      if (polling) clearInterval(polling);
    };
  }, []);

  useEffect(() => {
    return () => {
      clearIntervals();
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [clearIntervals]);

  if (view === "landing") {
    return <Landing onStartSimulation={startSimulation} />;
  }

  const intelCount =
    (dossier?.upi_handles.length ?? 0) +
    (dossier?.phone_numbers.length ?? 0) +
    verificationChecks.length +
    (dossier ? 6 : 0);

  return (
    <main className="relative min-h-screen overflow-hidden px-4 py-4 sm:px-6 lg:px-8">
      <div className="cyber-grid pointer-events-none absolute inset-0" />
      <div className="relative z-10 mx-auto flex max-w-7xl flex-col gap-4">
        <header className="glass-panel flex flex-col gap-4 rounded-lg border border-white/10 px-4 py-3 shadow-xl md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-md border border-cyan-300/30 bg-cyan-300/12 shadow-cyan-glow">
              <Radio className="size-5 text-cyan-200" />
            </div>
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.22em] text-cyan-100">
                Phantom Mesh
              </p>
              <p className="text-xs text-slate-400">
                Every scam call hits a Phantom.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Badge variant={score >= 75 ? "destructive" : "outline"}>
              {stage === "summary"
                ? "Interception complete"
                  : score >= 75
                  ? "Threat Detected"
                  : activeSurface === "client"
                    ? "Client protection"
                    : "Developer integration"}
            </Badge>
            {activeSurface === "client" ? (
              <Button variant="outline" size="sm" onClick={startLiveProtection}>
                <Mic className="size-4" />
                Start Live Protection
              </Button>
            ) : (
              <Button variant="outline" size="sm" onClick={startUploadFlow}>
                <Upload className="size-4" />
                Upload Call
              </Button>
            )}
            <Button size="sm" onClick={startSimulation}>
              <RotateCcw className="size-4" />
              Cinematic Call
            </Button>
            {stage !== "idle" && !callTerminated ? (
              <Button variant="destructive" size="sm" onClick={cutCall}>
                <PhoneOff className="size-4" />
                Cut Call
              </Button>
            ) : null}
          </div>
        </header>

        <IncomingCall
          stage={stage}
          score={score}
          callTerminated={callTerminated}
          onCutCall={cutCall}
        />
        {callTerminated ? (
          <section className="glass-panel animate-enter-up rounded-lg border border-red-300/25 p-4 shadow-red-glow">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-slate-500">
                  Call control
                </p>
                <h2 className="text-2xl font-black text-white">Call disconnected</h2>
                <p className="mt-1 text-sm text-slate-400">
                  {callTerminationStatus ||
                    "The live listener, Phantom voice, timers, and simulation loops are stopped."}
                </p>
              </div>
              <Button onClick={startSimulation}>
                <RotateCcw className="size-4" />
                Run Again
              </Button>
            </div>
          </section>
        ) : null}
        <CinematicActRail score={score} stage={stage} />
        <section className="grid gap-4 lg:grid-cols-2">
          <PrivacyGate score={score} />
          <PriorityAlertStrip alerts={priorityAlerts} />
        </section>

        <section className="grid gap-4 xl:grid-cols-2">
          <DetectionPanel
            detection={detection}
            transcript={transcript}
            score={score}
            stage={stage}
            showUpload={activeSurface === "developer"}
            liveListening={liveListening}
            liveStatus={liveStatus}
            onStartLiveProtection={startLiveProtection}
            onStartSimulation={startSimulation}
            onAnalyzeUpload={analyzeUpload}
          />
          <LiveVerificationPanel checks={verificationChecks} />
          <PhantomAIPanel
            conversation={conversation}
            stage={stage}
            score={score}
            timeWasted={timeWasted}
            onPlayAudio={playAudio}
            onCallerTurn={handleCallerTurn}
          />
          <SwarmIntelligencePanel
            entries={swarmEntries}
            totalCount={protectedCount}
            connected={swarmConnected}
          />
          <ForensicDossierPanel
            detection={detection}
            dossier={dossier}
            profile={profile}
            onDownloadPdf={downloadReport}
          />
        </section>

        <AskPhantom />

        {stage === "summary" ? (
          <FinalSummary
            detection={detection}
            timeWasted={timeWasted}
            intelCount={intelCount}
            onRunAgain={startSimulation}
            onUploadAnother={startUploadFlow}
          />
        ) : null}
      </div>
    </main>
  );
}
