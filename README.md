# VivaBench — Modular AI Voice Simulator for High-Stakes Oral Exams

VivaBench is a multi-exam AI voice simulation platform built to launch fast in **low-competition, high-urgency oral exam niches** and scale by plugging in new Exam Packs.

## Launch Exam Packs Included
1. **Goethe-Zertifikat B1 *Sprechen*** (`de-DE` · 100-pt official rubric · 3 phases)
2. **PLAB 2 / UKMLA Clinical OSCE** (`en-GB` · GMC 3-domain rubric · timed NHS consultations)
3. **German *Fachsprachprüfung (FSP)* Medicine** (`de-DE` · Ärztekammer rubric · Anamnese + Oberarzt handover)
4. **German *IHK Fachgespräch* (Ausbildung)** (`de-DE` · IHK 100-pt rubric · project defense + committee Q&A)
5. **Spain *Oposiciones — Exposición Oral*** (`es-ES` · LOMLOE tribunal 10-pt rubric · defense + debate)

## Quick Start
```bash
cp .env.example .env.local
# Add GEMINI_API_KEY in .env.local (optional — works in Demo AI Mode without a key)
npm install
npm run dev
```

## Adding a New Exam Pack
Add a new typed `ExamPack` object in `src/lib/exams/packs.ts`. It automatically generates:
- A card in the homepage exam catalog
- A programmatic SEO landing page at `/exams/[slug]`
- A live voice/text simulator room at `/simulate/[slug]`
- Official rubric grading via `/api/exam/evaluate`
