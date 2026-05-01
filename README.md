# Phantom Mesh

Every scam call hits a Phantom.

Phantom Mesh is a hackathon-ready prototype for AI scam-call interception. It detects a suspicious call, deploys a Hinglish AI persona, streams swarm intelligence, extracts forensic artifacts, and generates a PDF dossier.

## MVP Surfaces

- **Client Protection System**: live call monitoring through browser speech recognition, no upload flow, privacy gate, priority beeps, verification checks, Phantom engagement, and Ask Phantom.
- **Developer Console**: demo controls, upload analysis, simulation tools, swarm feed, forensic dossier, and system telemetry.

## Stack

- Next.js 14 App Router
- TypeScript
- Tailwind CSS
- shadcn/ui-style local components
- Next.js API routes
- Supabase PostgreSQL schema
- SSE through `/api/swarm/feed?stream=1`
- Mock-first Sarvam, OpenAI, and ElevenLabs fallbacks

## Run Locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Demo Flow

1. Keep Demo Mode ON.
2. Click **Cinematic Simulation**.
3. The app automatically runs the four-act interception story: incoming call, priority beeps at score 50/65/75, privacy gate at 60, registry checks, Phantom engagement, dossier generation, and final summary.

No extra clicks are needed after the simulation begins.

## Client Live Mode

Click **Start Live Protection**. The client system uses browser speech recognition for real-time transcript scoring without uploads. Browser apps cannot directly intercept carrier phone audio; for production, this layer would connect to a mobile app, SIP trunk, or telco call-routing integration.

## Ask Phantom

Ask Phantom is intentionally narrow. It only answers scam-identification questions about calls/messages and refuses broader government-scheme assistance.

## Optional Real API Mode

Copy `.env.example` to `.env.local` and add whichever keys are available:

- Sarvam: `SARVAM_API_KEY` and `SARVAM_STT_ENDPOINT`
- OpenAI: `OPENAI_API_KEY`
- ElevenLabs: `ELEVENLABS_API_KEY` and `ELEVENLABS_VOICE_ID`
- Supabase: `NEXT_PUBLIC_SUPABASE_URL` plus `SUPABASE_SERVICE_ROLE_KEY` or `NEXT_PUBLIC_SUPABASE_ANON_KEY`

Turn Demo Mode OFF in the UI. If any provider is missing or slow, the app falls back to deterministic mock data.

## Database

Run `supabase/schema.sql` in Supabase SQL editor. The schema is intentionally tiny for the demo:

- `swarm_intel`
- `forensic_dossier`

## API Routes

- `POST /api/detect`
- `POST /api/phantom/turn`
- `GET /api/swarm/feed`
- `POST /api/forensics/dossier`
- `POST /api/onboard`
- `GET /api/operator`
- `POST /api/operator`

## MVP Addendum

New judge-friendly routes:

- `/onboard`: visual user onboarding with phone number, OTP, terms, permissions, and activation.
- `/dashboard`: activated client protection dashboard.
- `/operator`: fake-gated operator console. Demo password is `phantom2026`.

What is dummy:

- No SMS is sent. `/api/onboard` accepts any 10 digit phone number and any 4 digit OTP.
- No account, phone number, OTP, or permission setting is persisted.
- Operator login is fake. `/api/operator` checks only the visible demo password.
- Mesh metrics, model status, confusion matrix, retrain, push update, and rollback are generated mock responses.
- The browser cannot truly intercept carrier calls. Client live mode uses browser speech recognition or a demo stream. Production would need a mobile app, SIP trunk, or telco integration.
- Forensic registry lookups are realistic mock data, not real police/government queries.

Judge talking points:

- “The MVP has both a consumer onboarding path and an operator control plane.”
- “The backend contracts are already separated: onboarding, operator ops, detection, Phantom response, swarm, and dossier.”
- “Demo mode is intentionally deterministic so the product works reliably on stage.”
- “The privacy gate makes the safety story visible: raw audio is off by default, and even this prototype persists nothing.”
- “The next production step is replacing mock adapters with SMS, call-routing, registry, and model-training providers.”
