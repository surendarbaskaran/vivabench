import { ExamPack, ExaminerPanelist, RubricCriterion } from '@/lib/exams/types';

export interface CustomPanelPersonaInput {
  id: string;
  name: string;
  role: string;
  behavior: string;
  focus: string;
  strictness: 'supportive' | 'balanced' | 'strict' | 'adversarial';
  voiceStyle: 'female' | 'male' | 'warm-female';
}

export interface CustomPanelRecord {
  id: string;
  organizationName?: string;
  title: string;
  topicBrief: string;
  language: string;
  speechLocale: 'en-US' | 'en-GB' | 'de-DE' | 'es-ES';
  durationMinutes: number;
  panelMode: 'practice' | 'evaluation';
  voiceOnlyLock: boolean;
  hideScoreFromCandidate: boolean;
  documentContext?: string;
  panelists: CustomPanelPersonaInput[];
  rubric: RubricCriterion[];
  createdAt?: string;
}

function avatarForVoiceStyle(style: CustomPanelPersonaInput['voiceStyle']): string {
  if (style === 'male') return '/avatars/examiner-critic.jpg';
  if (style === 'warm-female') return '/avatars/examiner-clinical.jpg';
  return '/avatars/examiner-chair.jpg';
}

function toneForStrictness(strictness: CustomPanelPersonaInput['strictness']): string {
  switch (strictness) {
    case 'adversarial':
      return '#7c2d12';
    case 'strict':
      return '#1e3a5f';
    case 'supportive':
      return '#14532d';
    default:
      return '#334155';
  }
}

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'EX';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function customPanelToExamPack(panel: CustomPanelRecord): ExamPack {
  const panelists: ExaminerPanelist[] = (panel.panelists || []).map((p, idx) => ({
    id: p.id || `p-${idx + 1}`,
    name: p.name.trim() || `Examiner ${idx + 1}`,
    role: p.role.trim() || 'Panelist',
    focus: p.focus.trim() || p.behavior.trim() || 'Oral assessment',
    avatarUrl: avatarForVoiceStyle(p.voiceStyle),
    initials: initialsOf(p.name || `E${idx + 1}`),
    toneColor: toneForStrictness(p.strictness),
    voicePitch: p.voiceStyle === 'male' ? 0.9 : 1.03,
    voiceRate: 0.97,
  }));

  const safePanelists =
    panelists.length > 0
      ? panelists
      : [
          {
            id: 'p-1',
            name: 'Lead Examiner',
            role: 'Evaluator',
            focus: 'Depth, clarity, and structure',
            avatarUrl: '/avatars/examiner-chair.jpg',
            initials: 'LE',
            toneColor: '#14532d',
          },
        ];

  const panelDescription = (panel.panelists || [])
    .map(
      (p, i) =>
        `${i + 1}. ${p.name} (${p.role}) — Attitude: ${p.strictness}. Behavior: ${p.behavior}. Focus: ${p.focus}.`
    )
    .join('\n');

  const rubric: RubricCriterion[] =
    panel.rubric && panel.rubric.length > 0
      ? panel.rubric
      : [
          {
            id: 'clarity',
            name: 'Clarity & Structure',
            nativeName: 'Clarity & Structure',
            maxPoints: 25,
            description: 'Clear, structured spoken answers addressing the prompt directly.',
          },
          {
            id: 'depth',
            name: 'Domain Depth & Accuracy',
            nativeName: 'Domain Depth & Accuracy',
            maxPoints: 35,
            description: 'Concrete evidence, technical/subject rigor, and sound reasoning.',
          },
          {
            id: 'defense',
            name: 'Handling Follow-Up Pressure',
            nativeName: 'Handling Follow-Up Pressure',
            maxPoints: 20,
            description: 'Calm composure and thoughtful adaptation to tough counter-questions.',
          },
          {
            id: 'communication',
            name: 'Communication & Presence',
            nativeName: 'Communication & Presence',
            maxPoints: 20,
            description: 'Concise delivery, fluency, and professional register.',
          },
        ];

  const maxTotalPoints = rubric.reduce((sum, r) => sum + r.maxPoints, 0) || 100;
  const first = safePanelists[0];

  return {
    slug: `custom-${panel.id}`,
    title: panel.title,
    shortTitle: panel.title,
    subtitle: panel.topicBrief,
    category: 'interviews',
    categoryLabel:
      panel.panelMode === 'evaluation' ? 'Formal Oral Evaluation' : 'Custom Persona Panel',
    region: panel.organizationName || 'Custom Panel',
    examLanguage: panel.language || 'English',
    speechLocale: panel.speechLocale || 'en-US',
    annualCandidates: 'Custom Session',
    competitionTier: 'Very Low',
    officialBody: panel.organizationName || 'Custom Examination Panel',
    totalDurationMinutes: Math.max(3, Math.min(45, panel.durationMinutes || 10)),
    passingScorePercent: 60,
    maxTotalPoints,
    passPassPriceEur: 29,
    examinerRole: `${safePanelists.length}-Member Custom Panel`,
    examinerPersonaPrompt: `You are orchestrating a custom ${safePanelists.length}-member oral panel for "${panel.title}".
TOPIC / GOAL: ${panel.topicBrief}

PANEL MEMBERS & BEHAVIORS:
${panelDescription}

Stay strictly in character as the active speaker, embody their configured strictness and behavior, and ask sharp, relevant follow-up questions.`,
    panelists: safePanelists,
    supportsDocumentUpload: true,
    seoTitle: `${panel.title} | VivaBench`,
    seoDescription: panel.topicBrief,
    keywords: ['custom oral exam', 'AI panel interview'],
    phases: [
      {
        id: 'opening',
        order: 1,
        title: 'Opening & Positioning',
        nativeTitle: 'Stage 1: Introduction & Core Overview',
        durationSeconds: Math.round((panel.durationMinutes || 10) * 20),
        instructions: panel.topicBrief,
        examinerGoal: 'Open the session in character and probe the candidate’s core thesis or experience.',
      },
      {
        id: 'deep-dive',
        order: 2,
        title: 'Panel Cross-Examination',
        nativeTitle: 'Stage 2: Deep Q&A & Pressure Testing',
        durationSeconds: Math.round((panel.durationMinutes || 10) * 40),
        instructions: 'Defend your reasoning, evidence, and edge cases under follow-up questioning from the panel.',
        examinerGoal: 'Challenge weak spots, ask for concrete examples/metrics, and test composure.',
      },
    ],
    rubric,
    scenarios: [
      {
        id: `scenario-${panel.id}`,
        title: panel.title,
        difficulty: 'Standard',
        candidateBrief: panel.topicBrief,
        cuePoints: rubric.map((r) => `${r.name}: ${r.description}`),
        examinerSecretNotes: panelDescription,
        openingLine: `Welcome to ${panel.title}. I’m ${first.name} (${first.role}). To get started, please introduce yourself and walk us through your core approach or response to this topic.`,
        demoExaminerReplies: [
          'Thank you for that overview. Let’s dig deeper into the concrete evidence behind your main point—what specific metrics or examples back that up?',
          'Let me push back on one assumption: what happens when your primary approach fails or hits an unexpected edge case?',
          'Thank you, that wraps up our panel questions. You may now finish and submit your evaluation.',
        ],
      },
    ],
  };
}
