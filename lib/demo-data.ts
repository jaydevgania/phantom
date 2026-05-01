import type {
  CinematicAct,
  ConversationMessage,
  DetectionResult,
  DossierResult,
  ScammerProfile,
  SwarmEntry,
  VerificationCheck
} from "@/lib/types";

export const DEMO_TRANSCRIPT =
  "Hello madam, main RBI fraud department se bol raha hoon. Aapka bank account suspicious transaction ke chakkar mein block hone wala hai. Verification ke liye turant 10,500 rupees transfer kijiye UPI ID secure-kvc@okaxis par. Aap OTP 492103 bhi bata dijiye, warna police complaint aur account freeze ho jayega. Callback number 9876543210 save kar lijiye. Aap kisi ko batayengi toh case delay ho jayega, main senior officer Sharma bol raha hoon.";

export const DEMO_DETECTION: DetectionResult = {
  transcript: DEMO_TRANSCRIPT,
  score: 92,
  scam_type: "Bank KYC / RBI impersonation",
  key_phrases: [
    "RBI fraud department",
    "account block",
    "suspicious transaction",
    "UPI ID",
    "OTP",
    "police complaint",
    "account freeze"
  ],
  should_engage: true
};

export const DEMO_SCAMMER_TURNS = [
  "Madam, jaldi kijiye. Aapka account freeze hone wala hai.",
  "Aap secure-kvc@okaxis par 10,500 bhej dijiye, phir block remove ho jayega.",
  "OTP boliye madam, system mein verification pending hai.",
  "Nahi madam, branch jaane ka time nahi hai. Phone par hi urgent verification hoga.",
  "Theek hai, main hold par rehta hoon. Aap payment app kholiye.",
  "Main aapka case senior officer ko escalate kar raha hoon, fine lag sakta hai.",
  "Aap screen par jo UPI handle dikh raha hai usko exact type kijiye.",
  "Madam, last warning hai. Payment nahi hua toh account permanently block hoga."
];

export const DEMO_PHANTOM_REPLIES = [
  "Arrey beta, chashma kahan rakh diya maine. Tum line par raho, main passbook dhoondh rahi hoon.",
  "Haan haan, lekin mere phone mein teen UPI app hain. Kaunsa kholna hai beta, blue wala ya green wala?",
  "OTP toh aaya hai, par main pehle chai gas se utaar loon. Tum cut mat karna, bahut important lag raha hai.",
  "Acha beta, RBI wale ho toh mera branch manager Sharma ji ko jaante hoge? Main unko bhi conference mein laga deti hoon.",
  "Payment karne se pehle main amount diary mein likhti hoon. Tum dobara dheere se bolo, meri hearing machine low battery dikha rahi hai.",
  "Senior officer beta? Achha, unka badge number bata do. Main apne nephew ko likhwa deti hoon, woh police mein hai.",
  "UPI handle bolte waqt thoda ruk ruk ke bolo. Main galat type kar deti hoon toh tumhara verification fail ho jayega na.",
  "Arrey network chala gaya lagta hai. Main balcony mein jaa rahi hoon, tum line pe raho beta."
];

export const CINEMATIC_ACTS: CinematicAct[] = [
  {
    id: 1,
    title: "Act I: The Hook",
    scoreFloor: 0,
    scoreCeiling: 49,
    beat: "Unknown caller claims authority and creates urgency."
  },
  {
    id: 2,
    title: "Act II: Pressure Builds",
    scoreFloor: 50,
    scoreCeiling: 64,
    beat: "Payment and OTP language appears. Priority alert fires."
  },
  {
    id: 3,
    title: "Act III: Identity Collapse",
    scoreFloor: 65,
    scoreCeiling: 74,
    beat: "Registry checks fail and the privacy gate opens."
  },
  {
    id: 4,
    title: "Act IV: Phantom Takes Over",
    scoreFloor: 75,
    scoreCeiling: 100,
    beat: "Phantom stalls the scammer while intelligence is captured."
  }
];

export const INITIAL_CONVERSATION: ConversationMessage[] = [
  {
    id: "s-0",
    role: "scammer",
    text: DEMO_SCAMMER_TURNS[0]
  },
  {
    id: "p-0",
    role: "phantom",
    text: DEMO_PHANTOM_REPLIES[0],
    audioUrl: "mock://browser-speech/phantom"
  }
];

export const DEMO_SWARM_ENTRIES: SwarmEntry[] = [
  {
    id: 12847,
    scam_type: "Bank KYC / RBI impersonation",
    key_phrases: ["account freeze", "urgent verification", "OTP"],
    payment_ask: "10,500 to secure-kvc@okaxis",
    tactics: ["authority impersonation", "urgency", "fear"]
  },
  {
    id: 12846,
    scam_type: "Courier narcotics threat",
    key_phrases: ["parcel seized", "Mumbai police", "case number"],
    payment_ask: "security deposit through UPI",
    tactics: ["legal intimidation", "isolation"]
  },
  {
    id: 12845,
    scam_type: "Electricity disconnection",
    key_phrases: ["bill pending", "power cut", "pay now"],
    payment_ask: "2,999 to billdesk-fast@upi",
    tactics: ["deadline pressure", "utility spoofing"]
  },
  {
    id: 12844,
    scam_type: "Investment doubling scheme",
    key_phrases: ["guaranteed return", "VIP slot", "today only"],
    payment_ask: "25,000 onboarding fee",
    tactics: ["greed", "scarcity"]
  },
  {
    id: 12843,
    scam_type: "Insurance refund",
    key_phrases: ["refund approved", "processing charge", "KYC"],
    payment_ask: "1,499 processing fee",
    tactics: ["refund bait", "identity harvesting"]
  }
];

export const DEMO_VERIFICATION_CHECKS: VerificationCheck[] = [
  {
    id: "rbi-roster",
    label: "Officer identity",
    registry: "RBI public contact roster",
    status: "fail",
    detail: "No RBI fraud officer named Sharma found for this callback pattern.",
    latencyMs: 410
  },
  {
    id: "cybercrime-case-graph",
    label: "Prior complaints",
    registry: "Cybercrime complaint graph",
    status: "warning",
    detail: "38 related complaints mention this UPI handle or script family.",
    latencyMs: 620
  },
  {
    id: "npci-vpa",
    label: "Payment handle",
    registry: "Mock NPCI VPA intelligence",
    status: "warning",
    detail: "UPI handle resembles mule-account naming seen in KYC scams.",
    latencyMs: 530
  },
  {
    id: "telecom-reputation",
    label: "Caller reputation",
    registry: "DoT spam telemetry mirror",
    status: "fail",
    detail: "Number cluster marked as high-risk spoofing source.",
    latencyMs: 780
  }
];

export const DEMO_DOSSIER: DossierResult = {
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

export function getDemoPhantomReply(conversationLength: number) {
  const index = Math.min(
    Math.floor(conversationLength / 2),
    DEMO_PHANTOM_REPLIES.length - 1
  );
  return DEMO_PHANTOM_REPLIES[index];
}

export function getDemoScammerTurn(index: number) {
  return DEMO_SCAMMER_TURNS[index % DEMO_SCAMMER_TURNS.length];
}

export function buildProfile(
  dossier: DossierResult,
  detection: DetectionResult
): ScammerProfile {
  const seed = `${detection.scam_type}-${dossier.region}-${dossier.related_cases}`;
  let hash = 0;
  for (let index = 0; index < seed.length; index += 1) {
    hash = (hash * 31 + seed.charCodeAt(index)) % 100000;
  }

  return {
    id: `PM-${String(hash).padStart(5, "0")}`,
    region: dossier.region,
    behaviorType:
      detection.score > 88
        ? "High-pressure authority impersonator"
        : "Scripted social engineering operator",
    confidence: Math.min(98, Math.max(76, detection.score + 3)),
    registeredName: dossier.registered_name,
    priorCaseCount: dossier.prior_case_count,
    geoCluster: dossier.geo_cluster
  };
}

export function extractDossierFromText(text: string): DossierResult {
  const upiMatches =
    text.match(/[a-zA-Z0-9.\-_]{2,}@[a-zA-Z]{2,}/g)?.map((value) => value.trim()) ??
    [];
  const phoneMatches =
    text.match(/(?:\+91[-\s]?)?[6-9]\d{9}/g)?.map((value) => value.trim()) ?? [];

  const authority = /RBI|Reserve Bank/i.test(text)
    ? "RBI fraud department"
    : /police|cyber/i.test(text)
      ? "Police / cyber cell"
      : /bank/i.test(text)
        ? "Bank verification team"
        : "Unknown authority";

  const region = /madam|beta|jaldi|kijiye|bata/i.test(text)
    ? "Likely North/West India call-center pattern"
    : "Unknown";

  return {
    upi_handles: Array.from(new Set(upiMatches)),
    phone_numbers: Array.from(new Set(phoneMatches)),
    authority,
    region,
    related_cases: Math.max(12, upiMatches.length * 17 + phoneMatches.length * 21),
    registered_name: upiMatches.length
      ? "Rakesh Kumar / mule wallet cluster"
      : "Unknown",
    prior_case_count: Math.max(
      12,
      upiMatches.length * 17 + phoneMatches.length * 21
    ),
    geo_cluster:
      region === "Unknown"
        ? "Unknown"
        : "Delhi NCR - Jaipur - Indore corridor",
    registry_matches: DEMO_VERIFICATION_CHECKS
  };
}
