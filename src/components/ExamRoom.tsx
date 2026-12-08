'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  CheckCircle2,
  ClipboardCheck,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  EvaluationResult,
  ExamPack,
  ExamScenario,
  SavedAttempt,
  TranscriptTurn,
} from '@/lib/exams/types';
import { consumeCredit, getUserPlan, saveAttempt } from '@/lib/storage';

interface ExamRoomProps {
  exam: ExamPack;
  initialScenarioId?: string;
  initialMode: 'diagnostic' | 'full';
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
  isFinal: boolean;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function formatTimer(seconds: number): string {
  const safe = Math.max(0, seconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function ExamRoom({
  exam,
  initialScenarioId,
  initialMode,
}: ExamRoomProps) {
  const [scenarioId, setScenarioId] = useState<string>(
    initialScenarioId && exam.scenarios.some((s) => s.id === initialScenarioId)
      ? initialScenarioId
      : exam.scenarios[0].id
  );
  const scenario: ExamScenario =
    exam.scenarios.find((s) => s.id === scenarioId) || exam.scenarios[0];

  const [mode, setMode] = useState<'diagnostic' | 'full'>(initialMode);
  const [status, setStatus] = useState<'ready' | 'running' | 'grading' | 'report'>('ready');
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [transcript, setTranscript] = useState<TranscriptTurn[]>([]);
  const [draft, setDraft] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [aiMode, setAiMode] = useState<'gemini' | 'demo' | null>(null);
  const [evaluation, setEvaluation] = useState<EvaluationResult | null>(null);
  const [creditsLeft, setCreditsLeft] = useState<number>(2);
  const [planType, setPlanType] = useState<'free' | 'exam-pass' | 'pro-monthly'>('free');

  const initialSeconds =
    mode === 'diagnostic'
      ? 120
      : exam.phases.reduce((sum, p) => sum + p.durationSeconds, 0);
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const transcriptEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const plan = getUserPlan();
    setCreditsLeft(plan.creditsRemaining);
    setPlanType(plan.planType);

    if (typeof window !== 'undefined') {
      const w = window as unknown as {
        SpeechRecognition?: SpeechRecognitionCtor;
        webkitSpeechRecognition?: SpeechRecognitionCtor;
      };
      setSpeechSupported(Boolean(w.SpeechRecognition || w.webkitSpeechRecognition));
    }
  }, []);

  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [transcript, isSending]);

  const speakText = useCallback(
    (text: string) => {
      if (!voiceEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) {
        return;
      }
      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = exam.speechLocale;
        utterance.rate = 0.98;
        window.speechSynthesis.speak(utterance);
      } catch {
        // ignore speech synthesis issues
      }
    },
    [exam.speechLocale, voiceEnabled]
  );

  // Countdown timer
  useEffect(() => {
    if (status !== 'running') return;
    if (secondsLeft <= 0) return;

    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [status, secondsLeft]);

  const startSession = () => {
    const startDuration =
      mode === 'diagnostic'
        ? 120
        : exam.phases.reduce((sum, p) => sum + p.durationSeconds, 0);

    setSecondsLeft(startDuration);
    setPhaseIndex(0);
    setEvaluation(null);
    setDraft('');

    const openingTurn: TranscriptTurn = {
      id: `turn-${Date.now()}`,
      role: 'examiner',
      text: scenario.openingLine,
      phaseId: exam.phases[0].id,
      timestamp: new Date().toISOString(),
    };

    setTranscript([openingTurn]);
    setStatus('running');
    speakText(scenario.openingLine);
  };

  const toggleRecording = () => {
    if (typeof window === 'undefined') return;

    if (isRecording && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsRecording(false);
      return;
    }

    const w = window as unknown as {
      SpeechRecognition?: SpeechRecognitionCtor;
      webkitSpeechRecognition?: SpeechRecognitionCtor;
    };
    const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Ctor) return;

    const recognition = new Ctor();
    recognition.lang = exam.speechLocale;
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onresult = (event: SpeechRecognitionEventLike) => {
      let combined = '';
      for (let i = 0; i < event.results.length; i += 1) {
        combined += event.results[i][0].transcript;
      }
      setDraft(combined.trim());
    };

    recognition.onerror = () => {
      setIsRecording(false);
    };

    recognition.onend = () => {
      setIsRecording(false);
    };

    recognitionRef.current = recognition;
    setIsRecording(true);
    recognition.start();
  };

  const handleSendTurn = async () => {
    const message = draft.trim();
    if (!message || isSending || status !== 'running') return;

    if (isRecording && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsRecording(false);
    }

    const currentPhase = exam.phases[phaseIndex] || exam.phases[0];
    const candidateTurn: TranscriptTurn = {
      id: `turn-c-${Date.now()}`,
      role: 'candidate',
      text: message,
      phaseId: currentPhase.id,
      timestamp: new Date().toISOString(),
    };

    const nextTranscript = [...transcript, candidateTurn];
    setTranscript(nextTranscript);
    setDraft('');
    setIsSending(true);

    try {
      const res = await fetch('/api/exam/turn', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          examSlug: exam.slug,
          scenarioId: scenario.id,
          phaseId: currentPhase.id,
          transcript: nextTranscript,
          candidateMessage: message,
        }),
      });

      const data = (await res.json()) as {
        reply?: string;
        shouldAdvancePhase?: boolean;
        aiMode?: 'gemini' | 'demo';
      };

      const replyText =
        data.reply || 'Thank you. Please continue with the next point.';

      if (data.aiMode) setAiMode(data.aiMode);

      let nextPhaseIdx = phaseIndex;
      if (data.shouldAdvancePhase && phaseIndex < exam.phases.length - 1) {
        nextPhaseIdx = phaseIndex + 1;
        setPhaseIndex(nextPhaseIdx);
      }

      const examinerTurn: TranscriptTurn = {
        id: `turn-e-${Date.now()}`,
        role: 'examiner',
        text: replyText,
        phaseId: exam.phases[nextPhaseIdx].id,
        timestamp: new Date().toISOString(),
      };

      setTranscript((prev) => [...prev, examinerTurn]);
      speakText(replyText);
    } catch {
      // graceful fallback
    } finally {
      setIsSending(false);
    }
  };

  const finishAndGrade = async () => {
    if (isRecording && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsRecording(false);
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }

    setStatus('grading');

    try {
      const res = await fetch('/api/exam/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          examSlug: exam.slug,
          scenarioId: scenario.id,
          transcript,
        }),
      });

      const result = (await res.json()) as EvaluationResult;
      setEvaluation(result);
      setAiMode(result.aiMode);

      const elapsed = Math.max(10, initialSeconds - secondsLeft);
      const attempt: SavedAttempt = {
        id: `att-${Date.now()}`,
        examSlug: exam.slug,
        examTitle: exam.title,
        scenarioTitle: scenario.title,
        mode,
        completedAt: new Date().toISOString(),
        durationSeconds: elapsed,
        transcript,
        evaluation: result,
      };
      saveAttempt(attempt);

      const updatedPlan = consumeCredit();
      setCreditsLeft(updatedPlan.creditsRemaining);
      setPlanType(updatedPlan.planType);

      setStatus('report');
    } catch {
      setStatus('running');
    }
  };

  const currentPhase = exam.phases[phaseIndex] || exam.phases[0];

  return (
    <div className="container sim-shell">
      {/* Top Bar */}
      <div className="card sim-topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
          <Link
            href={`/exams/${exam.slug}`}
            className="btn btn-ghost btn-sm"
            id="sim-back-to-exam"
          >
            <ArrowLeft size={15} /> Syllabus
          </Link>
          <div>
            <h1 className="font-serif" style={{ fontSize: '1.3rem', lineHeight: 1.2 }}>
              {exam.title}
            </h1>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              {exam.examinerRole} · Locale: {exam.speechLocale}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          {aiMode && (
            <span className={`tag ${aiMode === 'gemini' ? 'tag-accent' : 'tag-warn'}`}>
              {aiMode === 'gemini' ? 'Live Gemini AI' : 'Demo AI Mode'}
            </span>
          )}
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            id="sim-toggle-voice"
            onClick={() => setVoiceEnabled((v) => !v)}
          >
            {voiceEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
            {voiceEnabled ? 'Voice On' : 'Muted'}
          </button>
          <div
            className={`sim-timer ${status === 'running' && secondsLeft <= 30 ? 'urgent' : ''}`}
            id="sim-timer-display"
          >
            {formatTimer(secondsLeft)}
          </div>
        </div>
      </div>

      {/* READY STATE: Pre-Exam Briefing */}
      {status === 'ready' && (
        <div className="card-elevated" style={{ padding: 32, maxWidth: 820, margin: '0 auto' }}>
          <p className="eyebrow">Pre-Examination Briefing</p>
          <h2 className="section-title" style={{ marginBottom: 10 }}>
            Configure your oral mock session
          </h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>
            Your AI examiner will speak and respond strictly in{' '}
            <strong>{exam.examLanguage}</strong>. At the end, you’ll receive an official{' '}
            <strong>0–{exam.maxTotalPoints} point</strong> rubric breakdown.
          </p>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: 16,
              marginBottom: 24,
            }}
          >
            <div>
              <label
                htmlFor="sim-scenario-select"
                style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: 6 }}
              >
                Select Scenario
              </label>
              <select
                id="sim-scenario-select"
                value={scenarioId}
                onChange={(e) => setScenarioId(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-strong)',
                  background: '#fff',
                  fontSize: '0.9rem',
                }}
              >
                {exam.scenarios.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.title} ({s.difficulty})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="sim-mode-select"
                style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: 6 }}
              >
                Session Mode
              </label>
              <select
                id="sim-mode-select"
                value={mode}
                onChange={(e) => setMode(e.target.value as 'diagnostic' | 'full')}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-strong)',
                  background: '#fff',
                  fontSize: '0.9rem',
                }}
              >
                <option value="diagnostic">Free 2-Min Diagnostic (Fast Check)</option>
                <option value="full">
                  Full Timed Mock ({exam.totalDurationMinutes} min · {exam.phases.length} phases)
                </option>
              </select>
            </div>
          </div>

          <div
            className="card"
            style={{ padding: 18, background: 'var(--bg-subtle)', marginBottom: 24 }}
          >
            <strong style={{ display: 'block', marginBottom: 6 }}>
              Candidate Brief — {scenario.title}
            </strong>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: 12 }}>
              {scenario.candidateBrief}
            </p>
            <ul className="cue-list">
              {scenario.cuePoints.map((cue) => (
                <li key={cue}>{cue}</li>
              ))}
            </ul>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 16,
              flexWrap: 'wrap',
            }}
          >
            <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              Plan: <strong>{planType === 'pro-monthly' ? 'Pro Unlimited' : `${creditsLeft} credits left`}</strong>
              {!speechSupported && ' · Browser mic unavailable (text mode enabled)'}
            </div>
            <button
              type="button"
              className="btn btn-primary btn-lg"
              id="sim-begin-exam-btn"
              onClick={startSession}
            >
              <Mic size={17} /> Begin Oral Exam
            </button>
          </div>
        </div>
      )}

      {/* RUNNING STATE: Live Exam Room */}
      {(status === 'running' || status === 'grading') && (
        <div className="sim-layout">
          {/* Left Cue Card & Phase Stepper */}
          <aside className="card sim-sidebar">
            <div>
              <span className="stat-label">Current Phase</span>
              <strong style={{ display: 'block', marginTop: 4, fontSize: '0.98rem' }}>
                {currentPhase.nativeTitle}
              </strong>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: 6 }}>
                {currentPhase.instructions}
              </p>
            </div>

            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {exam.phases.map((p, idx) => (
                <button
                  key={p.id}
                  type="button"
                  className={`filter-tab ${idx === phaseIndex ? 'active' : ''}`}
                  style={{ padding: '5px 10px', fontSize: '0.76rem' }}
                  onClick={() => setPhaseIndex(idx)}
                >
                  Part {p.order}
                </button>
              ))}
            </div>

            <div style={{ paddingTop: 14, borderTop: '1px solid var(--border)' }}>
              <span className="stat-label" style={{ marginBottom: 8 }}>
                Required Cue Points
              </span>
              <ul className="cue-list">
                {scenario.cuePoints.map((cue) => (
                  <li key={cue}>{cue}</li>
                ))}
              </ul>
            </div>

            <div style={{ paddingTop: 14, borderTop: '1px solid var(--border)' }}>
              <button
                type="button"
                className="btn btn-primary"
                style={{ width: '100%' }}
                id="sim-finish-grade-btn"
                disabled={status === 'grading'}
                onClick={finishAndGrade}
              >
                <ClipboardCheck size={16} />
                {status === 'grading' ? 'Grading on Official Rubric...' : 'Finish & Grade Exam'}
              </button>
            </div>
          </aside>

          {/* Right Live Voice & Transcript Stage */}
          <section className="card sim-stage" aria-label="Examination dialogue">
            <div className="transcript-box">
              {transcript.map((turn) => (
                <div
                  key={turn.id}
                  className={`turn-item ${
                    turn.role === 'examiner' ? 'turn-examiner' : 'turn-candidate'
                  }`}
                >
                  <div className="turn-meta">
                    <span>{turn.role === 'examiner' ? exam.examinerRole : 'You (Candidate)'}</span>
                    {turn.role === 'examiner' && (
                      <button
                        type="button"
                        onClick={() => speakText(turn.text)}
                        style={{
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          color: 'inherit',
                          display: 'inline-flex',
                          alignItems: 'center',
                        }}
                        title="Replay examiner audio"
                      >
                        <Volume2 size={13} />
                      </button>
                    )}
                  </div>
                  <div>{turn.text}</div>
                </div>
              ))}

              {isSending && (
                <div className="turn-item turn-examiner" style={{ opacity: 0.7 }}>
                  <div className="turn-meta">{exam.examinerRole}</div>
                  <div>Listening &amp; preparing follow-up...</div>
                </div>
              )}
              <div ref={transcriptEndRef} />
            </div>

            <div className="sim-controls">
              <div className="sim-input-row">
                {speechSupported && (
                  <button
                    type="button"
                    id="sim-mic-toggle-btn"
                    className={`btn ${isRecording ? 'btn-danger mic-pulse' : 'btn-secondary'}`}
                    style={{ height: 54, padding: '0 16px' }}
                    onClick={toggleRecording}
                    disabled={isSending || status === 'grading'}
                  >
                    {isRecording ? <MicOff size={18} /> : <Mic size={18} />}
                    {isRecording ? 'Stop' : 'Speak'}
                  </button>
                )}

                <textarea
                  id="sim-candidate-input"
                  className="sim-textarea"
                  placeholder={
                    isRecording
                      ? `Listening in ${exam.examLanguage}... speak clearly, then press Send`
                      : `Speak with the mic or type your answer in ${exam.examLanguage}...`
                  }
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      void handleSendTurn();
                    }
                  }}
                  disabled={isSending || status === 'grading'}
                />

                <button
                  type="button"
                  id="sim-send-turn-btn"
                  className="btn btn-primary"
                  style={{ height: 54, padding: '0 18px' }}
                  disabled={!draft.trim() || isSending || status === 'grading'}
                  onClick={() => void handleSendTurn()}
                >
                  <Send size={16} /> Send
                </button>
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                Tip: Complete 2–3 spoken turns, then click <strong>Finish &amp; Grade Exam</strong>{' '}
                for your official 0–{exam.maxTotalPoints} rubric score report.
              </div>
            </div>
          </section>
        </div>
      )}

      {/* REPORT STATE: Official Rubric Evaluation */}
      {status === 'report' && evaluation && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 920, margin: '0 auto' }}>
          <div className="card-elevated">
            <div className="report-header">
              <div>
                <div style={{ display: 'flex', gap: 8, marginBottom: 8, flexWrap: 'wrap' }}>
                  <span
                    className={`tag ${
                      evaluation.verdict === 'Pass'
                        ? 'tag-accent'
                        : evaluation.verdict === 'Borderline'
                        ? 'tag-warn'
                        : 'tag-danger'
                    }`}
                  >
                    {evaluation.verdict} · {evaluation.officialBandLabel}
                  </span>
                  <span className="tag">
                    {evaluation.aiMode === 'gemini' ? 'Graded by Gemini AI' : 'Demo Grader'}
                  </span>
                </div>
                <h2 className="section-title" style={{ fontSize: '1.75rem' }}>
                  Official Rubric Score Report
                </h2>
                <p style={{ color: 'var(--text-secondary)', marginTop: 6, maxWidth: 560 }}>
                  {evaluation.summary}
                </p>
              </div>

              <div style={{ textAlign: 'right' }}>
                <div className="score-circle">
                  <span className="score-big" style={{ color: 'var(--accent)' }}>
                    {evaluation.overallScore}
                  </span>
                  <span style={{ fontSize: '1.1rem', color: 'var(--text-muted)' }}>
                    / {evaluation.maxScore}
                  </span>
                </div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: 4 }}>
                  {evaluation.percentage}% (Pass cutoff: {exam.passingScorePercent}%)
                </div>
              </div>
            </div>

            {/* Domain Breakdown */}
            <div style={{ padding: 28, display: 'grid', gap: 18 }}>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>
                Domain-by-Domain Breakdown
              </h3>
              {evaluation.criteriaScores.map((c) => {
                const pct = Math.min(100, Math.round((c.score / c.maxPoints) * 100));
                return (
                  <div key={c.criterionId}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: '0.92rem',
                        fontWeight: 600,
                      }}
                    >
                      <span>{c.name}</span>
                      <span className="font-mono">
                        {c.score} / {c.maxPoints}
                      </span>
                    </div>
                    <div className="progress-track">
                      <div className="progress-fill" style={{ width: `${pct}%` }} />
                    </div>
                    <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: 6 }}>
                      {c.feedback}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Line-by-Line Corrections & Model Answer */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
              gap: 20,
            }}
          >
            <div className="card" style={{ padding: 24 }}>
              <h3 style={{ fontSize: '1.02rem', fontWeight: 700, marginBottom: 14 }}>
                Targeted Phrase Upgrades
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {evaluation.corrections.map((item, idx) => (
                  <div
                    key={idx}
                    style={{
                      padding: 14,
                      borderRadius: 'var(--radius-sm)',
                      background: 'var(--bg-subtle)',
                      fontSize: '0.86rem',
                    }}
                  >
                    <div style={{ color: 'var(--danger)', marginBottom: 6 }}>
                      <strong>You said:</strong> “{item.original}”
                    </div>
                    <div style={{ color: 'var(--accent)', marginBottom: 6 }}>
                      <strong>Higher-band version:</strong> “{item.improved}”
                    </div>
                    <div style={{ color: 'var(--text-secondary)' }}>{item.reason}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="card" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <h3 style={{ fontSize: '1.02rem', fontWeight: 700, marginBottom: 10 }}>
                  A+ Model Response ({exam.examLanguage})
                </h3>
                <blockquote
                  style={{
                    padding: 14,
                    borderLeft: '3px solid var(--accent)',
                    background: 'var(--accent-soft)',
                    borderRadius: 'var(--radius-sm)',
                    fontSize: '0.88rem',
                    lineHeight: 1.55,
                  }}
                >
                  {evaluation.modelAnswer}
                </blockquote>
              </div>

              <div>
                <h3 style={{ fontSize: '0.96rem', fontWeight: 700, marginBottom: 6 }}>
                  Recommended Next Drill
                </h3>
                <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                  {evaluation.nextDrill}
                </p>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div
            className="card"
            style={{
              padding: 20,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 16,
              flexWrap: 'wrap',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.9rem' }}>
              <CheckCircle2 size={18} color="var(--accent)" /> Saved to your Progress Dashboard
            </div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-secondary"
                id="sim-retry-btn"
                onClick={() => setStatus('ready')}
              >
                <RotateCcw size={15} /> Practice Again
              </button>
              <Link href="/dashboard" className="btn btn-secondary" id="sim-go-dashboard">
                View Dashboard
              </Link>
              <Link href="/pricing" className="btn btn-primary" id="sim-unlock-pass">
                Unlock Unlimited Mocks
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
