import {
  EvaluationResult,
  ExamPack,
  ExamPhase,
  ExamScenario,
  TranscriptTurn,
} from '@/lib/exams/types';

const DEFAULT_MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

interface GeminiTurnInput {
  exam: ExamPack;
  scenario: ExamScenario;
  phase: ExamPhase;
  transcript: TranscriptTurn[];
  candidateMessage: string;
}

interface GeminiTurnOutput {
  reply: string;
  shouldAdvancePhase: boolean;
  aiMode: 'gemini' | 'demo';
}

async function callGeminiText(
  systemInstruction: string,
  userPrompt: string,
  jsonMode = false
): Promise<string | null> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    DEFAULT_MODEL
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const body: Record<string, unknown> = {
    system_instruction: {
      parts: [{ text: systemInstruction }],
    },
    contents: [
      {
        role: 'user',
        parts: [{ text: userPrompt }],
      },
    ],
    generationConfig: {
      temperature: jsonMode ? 0.2 : 0.65,
      ...(jsonMode ? { responseMimeType: 'application/json' } : {}),
    },
  };

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      return null;
    }

    const data = (await res.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
    };

    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
    return text ? text.trim() : null;
  } catch {
    return null;
  }
}

export async function generateExaminerTurn(
  input: GeminiTurnInput
): Promise<GeminiTurnOutput> {
  const { exam, scenario, phase, transcript, candidateMessage } = input;

  const historyLines = transcript
    .map((t) => `${t.role === 'examiner' ? 'EXAMINER' : 'CANDIDATE'}: ${t.text}`)
    .join('\n');

  const systemInstruction = `${exam.examinerPersonaPrompt}

EXAM: ${exam.title} (${exam.officialBody})
LANGUAGE: Respond ONLY in ${exam.examLanguage}.
SCENARIO: ${scenario.title}
CANDIDATE BRIEF: ${scenario.candidateBrief}
SECRET EXAMINER NOTES: ${scenario.examinerSecretNotes}
CURRENT PHASE (${phase.order}/${exam.phases.length}): ${phase.nativeTitle}
PHASE GOAL: ${phase.examinerGoal}

RULES:
- Stay strictly in character as ${exam.examinerRole}.
- Keep your spoken turn natural and concise (2 to 4 sentences max) so it sounds great when read aloud via TTS.
- Do NOT break character or give coaching feedback during the exam.
- Return valid JSON with keys: "reply" (string) and "shouldAdvancePhase" (boolean, true only if this phase's objective has been sufficiently covered after 2+ candidate turns).`;

  const userPrompt = `Conversation so far:
${historyLines || '(Exam just started)'}

Latest candidate utterance:
CANDIDATE: ${candidateMessage}

Respond as JSON: {"reply": "...", "shouldAdvancePhase": false}`;

  const raw = await callGeminiText(systemInstruction, userPrompt, true);

  if (raw) {
    try {
      const parsed = JSON.parse(raw) as {
        reply?: string;
        shouldAdvancePhase?: boolean;
      };
      if (parsed.reply) {
        return {
          reply: parsed.reply,
          shouldAdvancePhase: Boolean(parsed.shouldAdvancePhase),
          aiMode: 'gemini',
        };
      }
    } catch {
      // fall through to demo engine
    }
  }

  // Smart Demo Fallback when GEMINI_API_KEY is not configured yet
  const candidateTurnsCount = transcript.filter(
    (t) => t.role === 'candidate'
  ).length;
  const replyIndex = Math.min(
    candidateTurnsCount,
    scenario.demoExaminerReplies.length - 1
  );
  const reply =
    scenario.demoExaminerReplies[replyIndex] ||
    scenario.demoExaminerReplies[0] ||
    'Thank you. Could you elaborate a little further on that point?';

  const shouldAdvancePhase =
    candidateTurnsCount >= 1 && phase.order < exam.phases.length;

  return {
    reply,
    shouldAdvancePhase,
    aiMode: 'demo',
  };
}

export async function evaluateExamTranscript(
  exam: ExamPack,
  scenario: ExamScenario,
  transcript: TranscriptTurn[]
): Promise<EvaluationResult> {
  const formattedTranscript = transcript
    .map((t) => `[${t.phaseId}] ${t.role.toUpperCase()}: ${t.text}`)
    .join('\n');

  const rubricSpec = exam.rubric
    .map(
      (r) =>
        `- ${r.id} ("${r.name}" / "${r.nativeName}", max ${r.maxPoints} pts): ${r.description}`
    )
    .join('\n');

  const systemInstruction = `You are a senior certified examiner for ${exam.title} (${exam.officialBody}).
Evaluate the candidate's oral exam transcript strictly against the official rubric below.
Be honest, constructive, and specific. Quote actual candidate phrases in corrections.
Provide feedback in English for universal clarity, while keeping "original", "improved", and "modelAnswer" in ${exam.examLanguage}.

OFFICIAL RUBRIC (Total max: ${exam.maxTotalPoints}, Passing: ${exam.passingScorePercent}%):
${rubricSpec}

Return ONLY valid JSON matching this exact schema:
{
  "overallScore": number,
  "officialBandLabel": string,
  "summary": string,
  "criteriaScores": [
    { "criterionId": string, "name": string, "score": number, "maxPoints": number, "feedback": string }
  ],
  "corrections": [
    { "original": string, "improved": string, "reason": string }
  ],
  "modelAnswer": string,
  "nextDrill": string
}`;

  const userPrompt = `SCENARIO: ${scenario.title}
REQUIRED CUE POINTS: ${scenario.cuePoints.join(' | ')}

TRANSCRIPT:
${formattedTranscript || '(No candidate responses recorded)'}`;

  const raw = await callGeminiText(systemInstruction, userPrompt, true);

  if (raw) {
    try {
      const parsed = JSON.parse(raw) as Partial<EvaluationResult>;
      if (
        typeof parsed.overallScore === 'number' &&
        Array.isArray(parsed.criteriaScores)
      ) {
        const clampedScore = Math.max(
          0,
          Math.min(exam.maxTotalPoints, Math.round(parsed.overallScore * 10) / 10)
        );
        const percentage = Math.round((clampedScore / exam.maxTotalPoints) * 100);
        const verdict: EvaluationResult['verdict'] =
          percentage >= exam.passingScorePercent + 5
            ? 'Pass'
            : percentage >= exam.passingScorePercent - 5
            ? 'Borderline'
            : 'Needs Work';

        return {
          overallScore: clampedScore,
          maxScore: exam.maxTotalPoints,
          percentage,
          verdict,
          officialBandLabel:
            parsed.officialBandLabel ||
            (verdict === 'Pass' ? 'Passing Standard' : 'Below Passing Cutoff'),
          summary:
            parsed.summary ||
            'Evaluation completed against the official examination rubric.',
          criteriaScores: parsed.criteriaScores,
          corrections: parsed.corrections || [],
          modelAnswer: parsed.modelAnswer || '',
          nextDrill:
            parsed.nextDrill ||
            'Practice structured transitions and addressing every cue point under time pressure.',
          aiMode: 'gemini',
        };
      }
    } catch {
      // fall through to deterministic demo grader
    }
  }

  // Deterministic Smart Heuristic Fallback (Demo Mode)
  const candidateTurns = transcript.filter((t) => t.role === 'candidate');
  const combinedText = candidateTurns.map((t) => t.text).join(' ').trim();
  const wordCount = combinedText ? combinedText.split(/\s+/).length : 0;

  // Score scales realistically with response substance (0 words -> 25%, ~60+ words -> ~74-84%)
  const ratio =
    wordCount === 0
      ? 0.25
      : Math.min(0.86, Math.max(0.45, 0.45 + (wordCount / 140) * 0.41));

  const criteriaScores = exam.rubric.map((criterion, idx) => {
    const variance = idx % 2 === 0 ? 0.04 : -0.03;
    const rawScore = Math.max(
      0,
      Math.min(
        criterion.maxPoints,
        Math.round(criterion.maxPoints * (ratio + variance) * 10) / 10
      )
    );
    return {
      criterionId: criterion.id,
      name: criterion.name,
      score:
        exam.maxTotalPoints >= 50 ? Math.round(rawScore) : Math.round(rawScore * 10) / 10,
      maxPoints: criterion.maxPoints,
      feedback:
        rawScore / criterion.maxPoints >= 0.7
          ? `Solid coverage of ${criterion.name.toLowerCase()}. To push higher, add tighter exam-specific connectors and explicitly check off all cue points.`
          : `Needs more depth on ${criterion.name.toLowerCase()}. Expand your spoken turns with concrete justification and address the examiner's follow-up directly.`,
    };
  });

  const overallScore =
    exam.maxTotalPoints >= 50
      ? Math.round(criteriaScores.reduce((acc, c) => acc + c.score, 0))
      : Math.round(criteriaScores.reduce((acc, c) => acc + c.score, 0) * 10) / 10;

  const percentage = Math.round((overallScore / exam.maxTotalPoints) * 100);
  const verdict: EvaluationResult['verdict'] =
    percentage >= exam.passingScorePercent + 5
      ? 'Pass'
      : percentage >= exam.passingScorePercent - 5
      ? 'Borderline'
      : 'Needs Work';

  const firstUtterance =
    candidateTurns[0]?.text || '(Short or skipped opening response)';

  const demoTemplates: Record<
    string,
    { improved: string; modelAnswer: string; bandPass: string; bandFail: string }
  > = {
    'de-DE': {
      improved:
        'Ich schlage vor, dass wir die Details zuerst strukturiert klären, weil wir so alle wichtigen Punkte rechtzeitig abdecken können.',
      modelAnswer:
        'Zusammenfassend lässt sich sagen, dass beide Seiten wichtige Argumente haben. Aus meiner Sicht überwiegen jedoch die Vorteile, sofern man klare Rahmenbedingungen festlegt und regelmäßig Rücksprache hält.',
      bandPass: 'Bestanden (Gut / Befriedigend)',
      bandFail: 'Noch nicht bestanden (unter Bestehensgrenze)',
    },
    'en-GB': {
      improved:
        'Thank you for sharing that with me—I can hear how worried you’ve been, especially given your sister’s history. I’d like to ask a couple of quick screening questions and then explain our next steps clearly.',
      modelAnswer:
        'Because your bowel habits have changed for six weeks and you’ve noticed some weight loss and bleeding, I’d like to arrange a stool test (FIT) and an urgent two-week specialist referral to rule out anything serious. If you develop severe pain, dizziness, or heavy bleeding before then, please seek urgent help straight away.',
      bandPass: 'Clear Pass (GMC Safe Consultation)',
      bandFail: 'Borderline / Fail (Missed Red Flags or Safety-Netting)',
    },
    'es-ES': {
      improved:
        'De acuerdo con el marco normativo de la LOMLOE, esta situación de aprendizaje integra medidas DUA desde el diseño inicial para garantizar la inclusión sin reducir el rigor curricular.',
      modelAnswer:
        'Para garantizar la objetividad en el trabajo cooperativo, combino una rúbrica de producto grupal con una lista de cotejo individual y un registro de autoevaluación, vinculando cada indicador directamente a los criterios de evaluación oficiales.',
      bandPass: 'Apto — Defensa Sólida ante Tribunal',
      bandFail: 'No Apto — Reforzar Marco Normativo y DUA',
    },
  };

  const tpl = demoTemplates[exam.speechLocale] || demoTemplates['en-GB'];

  return {
    overallScore,
    maxScore: exam.maxTotalPoints,
    percentage,
    verdict,
    officialBandLabel: verdict === 'Pass' ? tpl.bandPass : tpl.bandFail,
    summary:
      wordCount < 25
        ? `You spoke ${wordCount} words across ${candidateTurns.length} turn(s). In ${exam.shortTitle}, examiners require sustained, structured turns addressing every cue point. Add your GEMINI_API_KEY in .env.local to enable live Gemini deep-transcript grading.`
        : `You delivered ${wordCount} words across ${candidateTurns.length} turn(s), demonstrating clear structure for ${exam.shortTitle}. Connect your GEMINI_API_KEY in .env.local for real-time AI pronunciation, syntax, and nuanced rubric evaluation.`,
    criteriaScores,
    corrections: [
      {
        original:
          firstUtterance.length > 140
            ? `${firstUtterance.slice(0, 140)}...`
            : firstUtterance,
        improved: tpl.improved,
        reason:
          'Using explicit exam signposting and formal register immediately elevates your score on coherence and interaction.',
      },
    ],
    modelAnswer: tpl.modelAnswer,
    nextDrill: `Re-run "${scenario.title}" and explicitly cover all ${scenario.cuePoints.length} cue points while keeping each spoken turn between 30–60 seconds.`,
    aiMode: 'demo',
  };
}
