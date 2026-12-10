export type ExamCategory =
  | 'academic-research'
  | 'language'
  | 'healthcare'
  | 'career-civil'
  | 'interviews';

export type CompetitionTier = 'Very Low' | 'Low' | 'Low–Medium';

export interface ExaminerPanelist {
  id: string;
  name: string;
  role: string;
  focus: string;
  avatarUrl?: string;
  initials: string;
  toneColor: string;
  voicePitch?: number;
  voiceRate?: number;
}

export interface ExamPhase {
  id: string;
  order: number;
  title: string;
  nativeTitle: string;
  durationSeconds: number;
  instructions: string;
  examinerGoal: string;
}

export interface ExamScenario {
  id: string;
  title: string;
  difficulty: 'Standard' | 'Challenging';
  candidateBrief: string;
  cuePoints: string[];
  examinerSecretNotes: string;
  openingLine: string;
  demoExaminerReplies: string[];
}

export interface RubricCriterion {
  id: string;
  name: string;
  nativeName: string;
  maxPoints: number;
  description: string;
}

export interface ExamPack {
  slug: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  category: ExamCategory;
  categoryLabel: string;
  region: string;
  examLanguage: string;
  speechLocale: 'de-DE' | 'en-GB' | 'en-US' | 'es-ES';
  annualCandidates: string;
  competitionTier: CompetitionTier;
  officialBody: string;
  totalDurationMinutes: number;
  passingScorePercent: number;
  maxTotalPoints: number;
  passPassPriceEur: number;
  examinerRole: string;
  examinerPersonaPrompt: string;
  panelists: ExaminerPanelist[];
  supportsDocumentUpload?: boolean;
  documentPromptLabel?: string;
  documentPromptPlaceholder?: string;
  seoTitle: string;
  seoDescription: string;
  keywords: string[];
  phases: ExamPhase[];
  rubric: RubricCriterion[];
  scenarios: ExamScenario[];
}

export interface TranscriptTurn {
  id: string;
  role: 'examiner' | 'candidate';
  speakerName?: string;
  panelistId?: string;
  text: string;
  phaseId: string;
  timestamp: string;
}

export interface CriterionScore {
  criterionId: string;
  name: string;
  score: number;
  maxPoints: number;
  feedback: string;
}

export interface CorrectionItem {
  original: string;
  improved: string;
  reason: string;
}

export interface EvaluationResult {
  overallScore: number;
  maxScore: number;
  percentage: number;
  verdict: 'Pass' | 'Borderline' | 'Needs Work';
  officialBandLabel: string;
  summary: string;
  criteriaScores: CriterionScore[];
  corrections: CorrectionItem[];
  modelAnswer: string;
  nextDrill: string;
  aiMode: 'gemini' | 'demo';
}

export interface SavedAttempt {
  id: string;
  examSlug: string;
  examTitle: string;
  scenarioTitle: string;
  mode: 'diagnostic' | 'full';
  completedAt: string;
  durationSeconds: number;
  transcript: TranscriptTurn[];
  evaluation: EvaluationResult;
}
