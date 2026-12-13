import {
  EvaluationResult,
  ExamPack,
  ExamPhase,
  ExamScenario,
  ExaminerPanelist,
  TranscriptTurn,
} from '@/lib/exams/types';

const DEFAULT_MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

interface GeminiTurnInput {
  exam: ExamPack;
  scenario: ExamScenario;
  phase: ExamPhase;
  transcript: TranscriptTurn[];
  candidateMessage: string;
  documentContext?: string;
}

interface GeminiTurnOutput {
  reply: string;
  shouldAdvancePhase: boolean;
  panelistId: string;
  speakerName: string;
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
  )}:generateContent`;

  const payload = JSON.stringify({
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
      maxOutputTokens: 4096,
      thinkingConfig: { thinkingBudget: 0 },
      ...(jsonMode ? { responseMimeType: 'application/json' } : {}),
    },
  });

  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: payload,
      });

      if (!res.ok) {
        const errText = await res.text();
        console.error('callGeminiText HTTP error:', res.status, errText.slice(0, 200));
        if (attempt === 0 && (res.status === 429 || res.status >= 500)) {
          await new Promise((r) => setTimeout(r, 800));
          continue;
        }
        return null;
      }

      const data = (await res.json()) as {
        candidates?: Array<{
          content?: { parts?: Array<{ text?: string; thought?: boolean }> };
        }>;
      };

      const parts = data.candidates?.[0]?.content?.parts || [];
      const text = parts
        .filter((p) => !p.thought && typeof p.text === 'string')
        .map((p) => p.text || '')
        .join('')
        .replace(/^```json\s*/i, '')
        .replace(/^```\s*/i, '')
        .replace(/```$/i, '')
        .trim();

      return text || null;
    } catch (err) {
      console.error('callGeminiText exception:', err);
      if (attempt === 0) {
        await new Promise((r) => setTimeout(r, 700));
        continue;
      }
      return null;
    }
  }

  return null;
}

function selectActivePanelist(
  exam: ExamPack,
  candidateTurnCount: number
): ExaminerPanelist {
  if (!exam.panelists || exam.panelists.length === 0) {
    return {
      id: 'default',
      name: exam.examinerRole,
      role: 'Examiner',
      focus: 'Oral assessment',
      initials: 'EX',
      toneColor: '#1f5860',
    };
  }
  return exam.panelists[candidateTurnCount % exam.panelists.length];
}

export async function generateExaminerTurn(
  input: GeminiTurnInput
): Promise<GeminiTurnOutput> {
  const { exam, scenario, phase, transcript, candidateMessage, documentContext } = input;

  const rawCandidateCount = transcript.filter((t) => t.role === 'candidate').length;
  const lastTurnIsCandidate =
    transcript.length > 0 && transcript[transcript.length - 1].role === 'candidate';
  const candidateTurnsCount = lastTurnIsCandidate
    ? rawCandidateCount
    : rawCandidateCount + 1;
  const activePanelist = selectActivePanelist(exam, candidateTurnsCount);

  const historyLines = transcript
    .map(
      (t) =>
        `${t.role === 'examiner' ? t.speakerName || 'EXAMINER' : 'CANDIDATE'}: ${t.text}`
    )
    .join('\n');

  const docSection = documentContext?.trim()
    ? `\nCANDIDATE UPLOADED DOCUMENT / THESIS / RESUME CONTEXT (GROUND YOUR QUESTIONS IN THIS):\n"""\n${documentContext.trim().slice(0, 8000)}\n"""\n`
    : '';

  const systemInstruction = `${exam.examinerPersonaPrompt}

EXAM: ${exam.title} (${exam.officialBody})
LANGUAGE: Respond ONLY in ${exam.examLanguage}.
ACTIVE PANELIST SPEAKING NOW: ${activePanelist.name} (${activePanelist.role}) — Focus: ${activePanelist.focus}
SCENARIO: ${scenario.title}
CANDIDATE BRIEF: ${scenario.candidateBrief}
SECRET EXAMINER NOTES: ${scenario.examinerSecretNotes}
CURRENT PHASE (${phase.order}/${exam.phases.length}): ${phase.nativeTitle}
PHASE GOAL: ${phase.examinerGoal}${docSection}

RULES:
- Stay strictly in character as ${activePanelist.name} (${activePanelist.role}).
- Keep your spoken turn natural, sharp, and concise (2 to 4 sentences max) so it sounds great when spoken aloud by the browser TTS engine.
- If candidate uploaded a thesis/paper/CV/JD above, ask specific follow-up questions referencing exact details, claims, methods, or gaps from that document.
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
          panelistId: activePanelist.id,
          speakerName: activePanelist.name,
          aiMode: 'gemini',
        };
      }
    } catch {
      // fall through to demo engine
    }
  }

  // Smart Demo Fallback when GEMINI_API_KEY is not configured yet
  const replyIndex = Math.min(
    Math.max(0, candidateTurnsCount - 1),
    scenario.demoExaminerReplies.length - 1
  );

  let reply =
    scenario.demoExaminerReplies[replyIndex] ||
    scenario.demoExaminerReplies[0] ||
    'Thank you. Could you elaborate a little further on that point?';

  // If user uploaded a document in Demo Mode, weave in a snippet so they see document grounding working
  if (documentContext?.trim() && candidateTurnsCount === 1) {
    const snippet = documentContext.trim().slice(0, 90).replace(/\s+/g, ' ');
    reply = `Looking closely at your uploaded document (“${snippet}…”), ${reply.charAt(0).toLowerCase()}${reply.slice(1)}`;
  }

  const shouldAdvancePhase =
    candidateTurnsCount >= 1 && phase.order < exam.phases.length;

  return {
    reply,
    shouldAdvancePhase,
    panelistId: activePanelist.id,
    speakerName: activePanelist.name,
    aiMode: 'demo',
  };
}

interface GeminiVoiceTurnInput {
  exam: ExamPack;
  scenario: ExamScenario;
  phase: ExamPhase;
  transcript: TranscriptTurn[];
  audioBase64: string;
  audioMimeType: string;
  documentContext?: string;
}

interface GeminiVoiceTurnOutput extends GeminiTurnOutput {
  candidateTranscript: string;
}

export async function generateExaminerVoiceTurn(
  input: GeminiVoiceTurnInput
): Promise<GeminiVoiceTurnOutput> {
  const {
    exam,
    scenario,
    phase,
    transcript,
    audioBase64,
    audioMimeType,
    documentContext,
  } = input;

  const candidateTurnsCount = transcript.filter((t) => t.role === 'candidate').length;
  const activePanelist = selectActivePanelist(exam, candidateTurnsCount + 1);
  const apiKey = process.env.GEMINI_API_KEY;

  if (apiKey) {
    const historyLines = transcript
      .map(
        (t) =>
          `${t.role === 'examiner' ? t.speakerName || 'EXAMINER' : 'CANDIDATE'}: ${t.text}`
      )
      .join('\n');

    const docSection = documentContext?.trim()
      ? `\nCANDIDATE UPLOADED DOCUMENT / THESIS / RESUME CONTEXT (GROUND YOUR QUESTIONS IN THIS):\n"""\n${documentContext.trim().slice(0, 8000)}\n"""\n`
      : '';

    const systemInstruction = `${exam.examinerPersonaPrompt}

EXAM: ${exam.title} (${exam.officialBody})
LANGUAGE: Respond ONLY in ${exam.examLanguage}.
ACTIVE PANELIST SPEAKING NOW: ${activePanelist.name} (${activePanelist.role}) — Focus: ${activePanelist.focus}
SCENARIO: ${scenario.title}
CANDIDATE BRIEF: ${scenario.candidateBrief}
SECRET EXAMINER NOTES: ${scenario.examinerSecretNotes}
CURRENT PHASE (${phase.order}/${exam.phases.length}): ${phase.nativeTitle}
PHASE GOAL: ${phase.examinerGoal}${docSection}

RULES:
- First, accurately transcribe the candidate's spoken audio in ${exam.examLanguage} into "candidateTranscript".
- Second, stay strictly in character as ${activePanelist.name} (${activePanelist.role}) and respond concisely (2 to 4 sentences max) in "reply".
- Return ONLY valid JSON with keys: "candidateTranscript" (string), "reply" (string), and "shouldAdvancePhase" (boolean).`;

    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      DEFAULT_MODEL
    )}:generateContent`;

    const requestPayload = JSON.stringify({
      system_instruction: { parts: [{ text: systemInstruction }] },
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: `Conversation so far:\n${historyLines || '(Exam just started)'}\n\nListen carefully to the full attached candidate audio turn (it may be 1–3 minutes long). Transcribe it accurately into "candidateTranscript" and respond in character as JSON.`,
            },
            {
              inlineData: {
                mimeType: audioMimeType,
                data: audioBase64,
              },
            },
          ],
        },
      ],
      generationConfig: {
        temperature: 0.4,
        maxOutputTokens: 4096,
        thinkingConfig: { thinkingBudget: 0 },
        responseMimeType: 'application/json',
      },
    });

    let lastStatus = 0;
    let lastErrSnippet = '';

    for (let attempt = 0; attempt < 2; attempt += 1) {
      try {
        const res = await fetch(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': apiKey,
          },
          body: requestPayload,
        });

        lastStatus = res.status;

        if (res.ok) {
          const data = (await res.json()) as {
            candidates?: Array<{
              content?: { parts?: Array<{ text?: string; thought?: boolean }> };
            }>;
          };
          const raw = data.candidates?.[0]?.content?.parts
            ?.filter((p) => !p.thought && typeof p.text === 'string')
            .map((p) => p.text || '')
            .join('')
            .replace(/^```json\s*/i, '')
            .replace(/^```\s*/i, '')
            .replace(/```$/i, '')
            .trim();

          if (raw) {
            try {
              const parsed = JSON.parse(raw) as {
                candidateTranscript?: string;
                reply?: string;
                shouldAdvancePhase?: boolean;
              };
              if (parsed.reply) {
                return {
                  candidateTranscript:
                    parsed.candidateTranscript?.trim() || '(Spoken audio response)',
                  reply: parsed.reply,
                  shouldAdvancePhase: Boolean(parsed.shouldAdvancePhase),
                  panelistId: activePanelist.id,
                  speakerName: activePanelist.name,
                  aiMode: 'gemini',
                };
              }
            } catch (parseErr) {
              console.error('Gemini voice-turn JSON parse error:', parseErr, raw.slice(0, 200));
            }
          }
        } else {
          lastErrSnippet = (await res.text()).slice(0, 180);
          console.error('Gemini voice-turn HTTP error:', res.status, lastErrSnippet);
          // Retry once on transient rate limit or 5xx
          if (attempt === 0 && (res.status === 429 || res.status >= 500)) {
            await new Promise((r) => setTimeout(r, 900));
            continue;
          }
        }
      } catch (err) {
        console.error('Gemini native voice turn failed:', err);
        if (attempt === 0) {
          await new Promise((r) => setTimeout(r, 700));
          continue;
        }
      }
      break;
    }

    // If API key IS configured but Gemini failed on this audio clip, throw a clear error
    // instead of silently pretending GEMINI_API_KEY is missing!
    throw new Error(
      lastStatus === 429
        ? 'Gemini rate limit reached briefly — please wait a few seconds and speak again.'
        : `Gemini could not process that audio clip (status ${lastStatus || 'network'}). Try a slightly shorter turn (under 2 minutes) or tap Speak again.`
    );
  }

  // Fallback ONLY when GEMINI_API_KEY is truly not configured
  const replyIndex = Math.min(
    candidateTurnsCount,
    scenario.demoExaminerReplies.length - 1
  );
  return {
    candidateTranscript:
      '(Voice clip recorded — add a valid GEMINI_API_KEY in Vercel to enable live Gemini audio transcription)',
    reply:
      scenario.demoExaminerReplies[replyIndex] ||
      scenario.demoExaminerReplies[0] ||
      'Thank you. Could you elaborate a little further on that point?',
    shouldAdvancePhase: candidateTurnsCount >= 1 && phase.order < exam.phases.length,
    panelistId: activePanelist.id,
    speakerName: activePanelist.name,
    aiMode: 'demo',
  };
}

export async function evaluateExamTranscript(
  exam: ExamPack,
  scenario: ExamScenario,
  transcript: TranscriptTurn[],
  documentContext?: string
): Promise<EvaluationResult> {
  const formattedTranscript = transcript
    .map(
      (t) =>
        `[${t.phaseId}] ${t.role === 'examiner' ? t.speakerName || 'EXAMINER' : 'CANDIDATE'}: ${t.text}`
    )
    .join('\n');

  const rubricSpec = exam.rubric
    .map(
      (r) =>
        `- ${r.id} ("${r.name}" / "${r.nativeName}", max ${r.maxPoints} pts): ${r.description}`
    )
    .join('\n');

  const docNote = documentContext?.trim()
    ? `\nCANDIDATE UPLOADED DOCUMENT EXCERPT:\n${documentContext.trim().slice(0, 4000)}\n`
    : '';

  const systemInstruction = `You are a senior certified examiner for ${exam.title} (${exam.officialBody}).
Evaluate the candidate's oral exam transcript strictly against the official rubric below.
Be honest, constructive, and specific. Quote actual candidate phrases in corrections.
Provide feedback in English for universal clarity, while keeping "original", "improved", and "modelAnswer" in ${exam.examLanguage}.

OFFICIAL RUBRIC (Total max: ${exam.maxTotalPoints}, Passing: ${exam.passingScorePercent}%):
${rubricSpec}${docNote}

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

  const ratio =
    wordCount === 0
      ? 0.25
      : Math.min(0.86, Math.max(0.48, 0.48 + (wordCount / 140) * 0.38));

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
          ? `Solid coverage of ${criterion.name.toLowerCase()}. To push higher, add tighter evidence and explicitly check off all cue points.`
          : `Needs more depth on ${criterion.name.toLowerCase()}. Expand your spoken turns with concrete justification and address the panel's follow-up directly.`,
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
        'Our core contribution addresses this exact methodological gap: by controlling for confounding baselines and reporting confidence intervals, we isolate the causal effect clearly while acknowledging scope limits.',
      modelAnswer:
        'While our study demonstrates statistically significant gains across the primary cohort, external generalizability to unseen populations remains a bounded limitation. A prospective multi-site replication is the clearest next step.',
      bandPass: 'Pass — Defensible Oral Standard',
      bandFail: 'Minor / Major Revisions Needed',
    },
    'en-US': {
      improved:
        'Specifically, I owned the core architectural trade-off: we benchmarked two competing designs, chose the lower-latency path, and cut p99 latency by 68% within one quarter.',
      modelAnswer:
        'First, I align on the measurable bottleneck. Second, I present the ablation or trade-off matrix that justified our chosen approach. Finally, I highlight the primary risk and our mitigation plan.',
      bandPass: 'Strong Hire / Clear Pass',
      bandFail: 'Borderline — Add Concrete Evidence & Metrics',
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

  const hasApiKey = Boolean(process.env.GEMINI_API_KEY);
  const keyHint = hasApiKey
    ? ''
    : ' Add GEMINI_API_KEY in your environment for live Gemini transcript grading.';

  return {
    overallScore,
    maxScore: exam.maxTotalPoints,
    percentage,
    verdict,
    officialBandLabel: verdict === 'Pass' ? tpl.bandPass : tpl.bandFail,
    summary:
      wordCount < 25
        ? `You spoke ${wordCount} words across ${candidateTurns.length} turn(s). In ${exam.shortTitle}, panels expect sustained, structured spoken responses.${keyHint}`
        : `You delivered ${wordCount} words across ${candidateTurns.length} turn(s), demonstrating clear structure for ${exam.shortTitle}.${keyHint}`,
    criteriaScores,
    corrections: [
      {
        original:
          firstUtterance.length > 140
            ? `${firstUtterance.slice(0, 140)}...`
            : firstUtterance,
        improved: tpl.improved,
        reason:
          'Leading with a direct thesis statement backed by concrete evidence immediately elevates examiner confidence.',
      },
    ],
    modelAnswer: tpl.modelAnswer,
    nextDrill: `Re-run "${scenario.title}" and explicitly cover all ${scenario.cuePoints.length} cue points while keeping each spoken turn structured (claim → evidence → limitation).`,
    aiMode: 'demo',
  };
}
