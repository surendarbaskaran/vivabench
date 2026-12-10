# VivaBench — Product Blueprint, Architecture & Engineering Instructions

> **Single Source of Truth** for building, scaling, publishing, and marketing **VivaBench** — a modular, multi-language AI Voice & Scenario Simulator for high-stakes oral examinations.

---

## 1. Business Vision & Core Thesis

### The Problem
Millions of candidates every year face **high-stakes oral, speaking, and scenario-based exams** (language certifications for visas/citizenship, medical licensing OSCEs, vocational project defenses, civil service tribunals, aviation checkrides).
- **High stakes:** Failing costs **€200–€1,500+** in retake fees, travel, or 3–6 months of delayed visas/careers.
- **Expensive practice:** Human mock tutors cost **€60–€150/hour** and are hard to schedule.
- **Saturated vs. Ignored Markets:** Hundreds of AI startups fight over generic English **IELTS** and generic job interviews (brutal ad costs), while **massive non-English, European, Asian, and clinical oral exams have zero to low AI competition**.

### The Strategy: "Build the Engine Once, Plug In Exams One by One"
Instead of building a single-exam app, VivaBench is architected as a **Config-Driven Multi-Exam Engine**:
1. Build the core voice simulator, phase/timer state machine, Gemini AI examiner, official-rubric grading engine, progress dashboard, and dual-model checkout **once**.
2. Launch with **low-competition, high-urgency exams** where customers are actively searching for mock tests right before their exam date.
3. Market each exam track individually via **Programmatic SEO + high-intent Google/Meta ads + Free 2-Minute Diagnostic funnel**.
4. Expand to new exams, languages, and job interviews simply by adding structured **Exam Packs**.

---

## 2. Exam Tracks & Expansion Roadmap

### Wave 1 — MVP Launch Tracks (8 Tracks Included in Codebase)
Selected for **high annual candidate volume + zero-to-low AI competition + strong willingness to pay**:

| Track | Exam / Defense | Language / Locale | Est. Annual Users | Official Rubric | Document Upload | Target Pricing |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Academic Viva** | **PhD & Master’s Thesis Defense (*Viva Voce*)** | English (`en-GB`) | ~2M+ / yr | 0–100 pts (3-Professor Committee) | **Yes (Thesis PDF)** | €39 Pass / €19 mo |
| **Academic Viva** | **Research Paper & Grant Oral Defense** | English (`en-US`) | ~1.5M+ / yr | 0–100 pts (Area Chair + Reviewer #2) | **Yes (Paper PDF)** | €39 Pass / €19 mo |
| **Interviews** | **Custom Role & Technical Interview** | English (`en-US`) | 10M+ / yr | 0–100 pts (Hiring Mgr + Bar Raiser) | **Yes (CV + JD PDF)** | €29 Pass / €19 mo |
| **Language** | **Goethe-Zertifikat B1/B2 *Sprechen* & telc** | German (`de-DE`) | ~1.5M+ / yr | 0–100 pts (5 criteria, 60% pass) | Optional | €29 Pass / €19 mo |
| **Healthcare** | **PLAB 2 / UKMLA Clinical OSCE** | English UK (`en-GB`) | ~20K+ / yr | 0–12 pts (GMC 3 domains) | — | €49 Pass / €19 mo |
| **Healthcare** | **German *Fachsprachprüfung (FSP)* Medicine** | German C1 (`de-DE`) | ~15K+ / yr | 0–100 pts (*Ärztekammer* 4 domains) | — | €49 Pass / €19 mo |
| **Vocational** | **German *IHK Fachgespräch* (Ausbildung)** | German (`de-DE`) | ~350K–400K / yr | 0–100 pts (IHK 4 domains) | **Yes (Project PDF)** | €29 Pass / €19 mo |
| **Civil Service** | **Spain *Oposiciones — Exposición Oral*** | Spanish (`es-ES`) | ~300K+ / yr | 0–10 pts (LOMLOE Tribunal) | **Yes (Unit PDF)** | €39 Pass / €19 mo |

### Wave 2 — Planned Expansion Packs (Config-Only Additions)
- **UK Trinity GESE Grade 5 / SELT** (`en-GB`, ~150K–200K/yr — 10-min speaking-only UK visa/citizenship test, almost zero competition)
- **Korea OPIc & TOEIC Speaking** (`en-US` voice + Korean UI, ~1M+ sittings/yr — mandatory for Samsung/Hyundai/LG hiring)
- **French DELF/DALF & TCF/TEF Canada** (`fr-FR`, ~600K+/yr — Canada Express Entry & French universities)
- **Aviation Oral Exams** (FAA Checkride Oral & ICAO Level 4 Aviation English — very high WTP €49–€149)

---

## 3. System Architecture

### 3.1 High-Level Platform Architecture (Zero-Cost Client Voice + Text LLM)

```mermaid
flowchart TB
    User["Candidate (Desktop / Mobile Browser)"]

    subgraph NextApp["Next.js App Router (Vercel / Node.js)"]
        SEO["Programmatic SEO & Landing Pages\n/, /exams/[slug], /pricing"]
        SimUI["Interactive Voice Exam Room (/simulate/[slug])\n• Audio-Synced Human Examiner Avatar & 3-Panelist Strip\n• PDF / Thesis / CV Uploader\n• Strict Phase Timer & Cue Cards"]
        DashUI["Candidate Dashboard (/dashboard)\nAttempt History, Score Trend, Credits"]

        subgraph API["Server API Routes"]
            ExtractAPI["POST /api/exam/extract-doc\n(unpdf Serverless PDF/TXT Parser)"]
            TurnAPI["POST /api/exam/turn\n(Panelist-Aware, Document-Grounded Turn)"]
            EvalAPI["POST /api/exam/evaluate\n(Official Rubric JSON Grader)"]
            WebhookAPI["POST /api/billing/webhook\n(Phase 2: LemonSqueezy / Paddle / Stripe)"]
        end

        Registry["Modular Exam Pack Registry\nsrc/lib/exams/packs.ts\n(8 Tracks, Panelists, Phases, Rubrics)"]
    end

    subgraph External["External & Browser Services"]
        Gemini["Google Gemini Text API\n(gemini-2.5-flash)\n~$0.005–$0.02 / Full 15-Min Viva"]
        VoiceSvc["Zero-Server-Cost Client Voice\nsrc/lib/voice/tts.ts\nBrowser Neural TTS + Web Speech STT\n(Upgrade Path: Kokoro-82M WASM)"]
        Supabase["Phase 2: Supabase\n(Auth, Postgres DB)"]
        Billing["Phase 2: Merchant of Record\n(LemonSqueezy / Paddle / Stripe)"]
    end

    User --> SEO
    User --> SimUI
    User --> DashUI

    SimUI <--> VoiceSvc
    SimUI --> ExtractAPI
    SimUI --> TurnAPI
    SimUI --> EvalAPI

    TurnAPI --> Registry
    EvalAPI --> Registry
    TurnAPI --> Gemini
    EvalAPI --> Gemini

    DashUI -.-> Supabase
    WebhookAPI -.-> Billing
    WebhookAPI -.-> Supabase
```

### 3.2 Live Voice Examination Loop (Sequence)

```mermaid
sequenceDiagram
    actor Candidate
    participant ExamRoom as ExamRoom + ExaminerAvatar
    participant Extract as POST /api/exam/extract-doc
    participant Voice as Client TTS/STT (src/lib/voice/tts.ts)
    participant TurnAPI as POST /api/exam/turn
    participant EvalAPI as POST /api/exam/evaluate
    participant Gemini as Gemini Text API (gemini-2.5-flash)

    opt Document-Grounded Viva / Interview
        Candidate->>Extract: Upload Thesis / Paper / Resume PDF
        Extract-->>ExamRoom: Extracted Context Text (up to 12k chars)
    end

    Candidate->>ExamRoom: Begin Oral Defense
    ExamRoom->>Voice: Speak Opening Prompt + Drive Avatar Cadence
    ExamRoom->>ExamRoom: Start Strict Phase Countdown Timer

    loop Each Exam Turn
        Candidate->>Voice: Speak into Mic (or Type fallback)
        Voice-->>ExamRoom: Live Transcript Text
        ExamRoom->>TurnAPI: examSlug, phaseId, transcript, documentContext
        TurnAPI->>Gemini: Active Panelist Persona + Document Context + Phase Goal
        Gemini-->>TurnAPI: JSON { reply, shouldAdvancePhase, panelistId }
        TurnAPI-->>ExamRoom: Switch Active Panelist Avatar + Reply
        ExamRoom->>Voice: Play Voice Audio + Animate Avatar Cadence
    end

    Candidate->>ExamRoom: Click "Finish & Grade Exam"
    ExamRoom->>EvalAPI: Full Transcript + Document Context + Official Rubric
    EvalAPI->>Gemini: Structured JSON Rubric Grading
    Gemini-->>EvalAPI: Scores, Verdict, Phrase Upgrades, A+ Model Answer
    EvalAPI-->>ExamRoom: Render Official Rubric Report Card & Save Attempt
```

### 3.3 Modular Exam Pack Data Model

Every exam in VivaBench is a strongly typed `ExamPack` object (`src/lib/exams/types.ts`). Adding a new exam automatically powers its homepage card, SEO page, voice locale, timers, AI examiner persona, and rubric grader.

```
ExamPack
├── Metadata: slug, title, category, region, examLanguage, speechLocale (BCP-47)
├── Business: annualCandidates, competitionTier, officialBody, passPassPriceEur
├── Timing & Cutoff: totalDurationMinutes, passingScorePercent, maxTotalPoints
├── AI Persona: examinerRole, examinerPersonaPrompt
├── SEO: seoTitle, seoDescription, keywords[]
├── phases[] (ExamPhase)
│   └── id, order, title, nativeTitle, durationSeconds, instructions, examinerGoal
├── rubric[] (RubricCriterion)
│   └── id, name, nativeName, maxPoints, description
└── scenarios[] (ExamScenario)
    └── id, title, difficulty, candidateBrief, cuePoints[], examinerSecretNotes, openingLine, demoExaminerReplies[]
```

---

## 4. Technical Decisions & Unit Economics

### Why Turn-Based Voice + Gemini (`gemini-2.5-flash`)?
1. **90%+ Gross Margins:** Raw real-time audio-to-audio APIs cost ~$0.25–$0.35/minute ($2.50–$3.50 per 10-min mock). Our turn-based pipeline (`STT → Gemini Flash → TTS`) costs **~$0.03–$0.08 per 10-minute mock**, making €29 one-time passes (15 mocks) and €19/mo subscriptions highly profitable.
2. **Exact Transcripts for Official Rubric Grading:** High-stakes candidates don't just want a chat—they want exact line-by-line phrase corrections and domain-by-domain scores (`Erfüllung`, `Kohärenz`, `GMC Interpersonal Skills`, `LOMLOE Rigor`). Structured JSON mode in Gemini guarantees reliable report cards.
3. **Strict Phase & Timer Enforcement:** Real exams have rigid phase transitions (e.g., Goethe Teil 1 → Teil 2 → Teil 3). A state machine in `ExamRoom.tsx` enforces exact timing and cue cards.
4. **Zero-Friction Demo Fallback:** When `GEMINI_API_KEY` is not configured in `.env.local`, `src/lib/ai/gemini.ts` automatically runs an exam-specific Demo AI engine so local development and previews work out of the box.

### Why Vanilla CSS + Next.js App Router?
- **Programmatic SEO:** Next.js App Router statically prerenders `/exams/[slug]` with tailored `<title>`, `<meta name="description">`, and semantic HTML so Google indexes every exam track cleanly.
- **Editorial Institutional Aesthetic:** Warm alabaster ground (`#F8F6F1`), deep charcoal ink (`#14171A`), forest emerald institutional accent (`#14532D`), serif display (`Newsreader`) + geometric sans (`Plus Jakarta Sans`) + tabular mono (`JetBrains Mono`) build immediate exam-board trust.

---

## 5. Codebase Structure

```text
vivabench/
├── instructions.md                    # This complete product & architecture blueprint
├── README.md                          # Quick-start developer overview
├── .env.example                       # Environment variable template
├── package.json                       # Next.js 16, React 19, TypeScript, lucide-react
└── src/
    ├── app/
    │   ├── globals.css                # Institutional Vanilla CSS design system
    │   ├── layout.tsx                 # Root layout, Google Fonts, Navbar & Footer
    │   ├── page.tsx                   # Landing page (Hero, Specimen, Catalog, Pricing)
    │   ├── exams/[slug]/page.tsx      # Programmatic SEO Exam Detail & Syllabus pages
    │   ├── simulate/[slug]/page.tsx   # Dynamic Voice Exam Room route
    │   ├── dashboard/page.tsx         # Candidate Progress & Score History
    │   ├── pricing/page.tsx           # Dual-Model Pricing + Checkout Modal
    │   └── api/exam/
    │       ├── turn/route.ts          # POST: Generate in-character examiner reply
    │       └── evaluate/route.ts      # POST: Official rubric evaluation JSON
    ├── components/
    │   ├── Navbar.tsx                 # Top nav with Free 2-Min Mock CTA
    │   ├── Footer.tsx                 # Semantic footer with SEO links to all tracks
    │   ├── ExamCatalog.tsx            # Filterable multi-exam directory
    │   └── ExamRoom.tsx               # Live mic/TTS simulator + Rubric Report Card
    └── lib/
        ├── storage.ts                 # Client attempt & plan state (Supabase-ready)
        ├── ai/
        │   └── gemini.ts              # Gemini REST client + Demo fallback engine
        └── exams/
            ├── types.ts               # Core TypeScript schemas
            ├── packs.ts               # 5 Wave-1 exam packs (DE, EN, ES)
            └── index.ts               # Registry lookups & category labels
```

---

## 6. Monetization & Conversion Funnel

### The "Free 2-Min Diagnostic" Conversion Loop
1. **High-Intent Entry:** Candidate arrives from Google Search (`"Goethe B1 Sprechen mock test"`, `"PLAB 2 AI patient simulator"`, `"IHK Fachgespräch üben"`) or a short-form demo video ad.
2. **Zero-Friction Hook:** One click into **Free 2-Min Diagnostic** (no credit card required).
3. **Immediate "Aha" Moment:** Candidate speaks 2–3 turns with a realistic examiner in their exam language and receives a real rubric score + 2 concrete phrase fixes.
4. **High-Intent Upgrade:** Paywall offers two clean options:
   - **One-Time Exam Pass (€29–€49):** 15 full timed mocks, zero subscription anxiety—ideal for candidates with a fixed exam date next month.
   - **VivaBench Pro Monthly (€19/mo):** Unlimited full mocks across all exam tracks—ideal for ongoing learners or multi-stage candidates (e.g., Goethe B1 → B2 → FSP).

### Recommended Payment Stack
- **Merchant of Record (Recommended for Europe/Global):** **LemonSqueezy** or **Paddle** — automatically handles EU VAT, UK VAT, and global sales tax compliance.
- **Alternative:** **Stripe Checkout** (if operating with Stripe Tax enabled).

---

## 7. Publishing, SEO & Marketing Execution Plan

### Step 1: Programmatic SEO Architecture (Organic Free Traffic)
For every exam pack in `packs.ts`, expand to dedicated high-intent sub-pages:
- `/exams/[slug]` — Official exam structure, rubric breakdown, and free diagnostic CTA (built).
- `/exams/[slug]/topics` — Curated list of 20–50 real exam topics & sample prompts (planned).
- `/exams/[slug]/rubric` — Deep guide explaining how examiners award points + common failure traps (planned).

### Step 2: Paid Acquisition Playbook (Launch Track by Track)
Roll out marketing **one exam track at a time** (starting with **Goethe B1 *Sprechen*** or **PLAB 2 OSCE**):
- **Google Search Ads (Highest Intent):** Exact-match & phrase-match keywords in the exam's native/candidate language (e.g., `goethe b1 sprechen mock test`, `telc b1 mündliche prüfung üben`, `plab 2 mock station online`, `ihk fachgespräch fragen üben`). Send traffic directly to `/exams/[slug]` or `/simulate/[slug]?mode=diagnostic`.
- **Meta / TikTok Short-Form Video Ads:** 15–30 second screen recordings showing a real candidate speaking German/English to the AI examiner, getting interrupted politely, and seeing their instant `84/100 Pass` report card.
- **Community Distribution (Free):** Share free diagnostic links in Reddit (`r/German`, `r/PLAB`, `r/Ausbildung`, `r/oposiciones`), Facebook exam prep groups, and Telegram study channels.

### Step 3: Funnel Analytics KPIs
Track 5 core events (via PostHog or Plausible):
1. `exam_page_viewed`
2. `diagnostic_started`
3. `diagnostic_completed`
4. `checkout_opened`
5. `plan_purchased`

---

## 8. Production Hardening Roadmap (MVP → Live Business)

Before spending ad budget, complete these production upgrades in order:
1. **Live Gemini API Key:** Configure `GEMINI_API_KEY` in Vercel/production environment variables.
2. **Studio-Grade Voice Upgrade (Optional but High Conversion):** Upgrade browser `speechSynthesis` to neural TTS (Google Cloud Neural2 / ElevenLabs / OpenAI TTS) and add server-side Whisper/Deepgram STT so mobile Safari/Firefox users get identical studio audio quality.
3. **Supabase Auth & Database:** Replace `src/lib/storage.ts` localStorage calls with Supabase Auth (magic link + Google OAuth) and Postgres tables (`users`, `exam_attempts`, `subscriptions`, `credit_ledger`).
4. **Real Payment Webhooks:** Wire `/api/billing/checkout` and `/api/billing/webhook` to LemonSqueezy/Paddle/Stripe to grant Exam Pass credits or Pro Monthly status automatically.
5. **API Rate Limiting:** Add IP/user rate limiting (e.g., Upstash Redis) on `/api/exam/turn` and `/api/exam/evaluate` to protect Gemini API spend.
6. **Content Depth:** Expand each Wave-1 exam pack from 1–2 scenarios to **10–15 realistic scenarios** per exam.

---

## 9. Local Development & Deployment Commands

### Run Locally
```bash
git clone https://github.com/surendarbaskaran/vivabench.git
cd vivabench
cp .env.example .env.local
# Add GEMINI_API_KEY in .env.local (optional — Demo AI Mode works without it)
npm install
npm run dev
```

### Verify Production Build
```bash
npm run build
npm run start
```

### Deploy Live on Vercel
1. Import `surendarbaskaran/vivabench` at `https://vercel.com/new`.
2. Add environment variable `GEMINI_API_KEY` (and optional `GEMINI_MODEL=gemini-2.5-flash`).
3. Deploy — every push to `main` automatically deploys to production.
