'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  CheckCircle2,
  ClipboardCheck,
  FileUp,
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
import { consumeCredit, getUserPlan, saveAttempt, setUserPlan } from '@/lib/storage';
import {
  speakWithGeminiOrFallback,
  stopSpeaking,
  unlockAudioPlayback,
} from '@/lib/voice/tts';
import ExaminerAvatar from '@/components/ExaminerAvatar';
import BrandLoader from '@/components/BrandLoader';
import { trackEvent } from '@/lib/analytics';

interface ExamRoomProps {
  exam: ExamPack;
  initialScenarioId?: string;
  initialMode: 'diagnostic' | 'full';
  panelId?: string;
  voiceOnlyLock?: boolean;
  initialDocumentContext?: string;
  isAssessmentMode?: boolean;
  onCustomFinish?: (payload: {
    transcript: TranscriptTurn[];
    durationSeconds: number;
    documentContext: string;
  }) => Promise<{ evaluation?: EvaluationResult | null; hideScore?: boolean }>;
}

function formatTimer(seconds: number): string {
  const safe = Math.max(0, seconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function getVoiceHintForPanelist(avatarUrl?: string): 'female' | 'male' | 'warm-female' {
  if (avatarUrl?.includes('critic')) return 'male';
  if (avatarUrl?.includes('clinical')) return 'warm-female';
  return 'female';
}

export default function ExamRoom({
  exam,
  initialScenarioId,
  initialMode,
  panelId,
  voiceOnlyLock = false,
  initialDocumentContext = '',
  isAssessmentMode = false,
  onCustomFinish,
}: ExamRoomProps) {
  const [scenarioId, setScenarioId] = useState<string>(
    initialScenarioId && exam.scenarios.some((s) => s.id === initialScenarioId)
      ? initialScenarioId
      : exam.scenarios[0].id
  );
  const scenario: ExamScenario =
    exam.scenarios.find((s) => s.id === scenarioId) || exam.scenarios[0];

  const [mode, setMode] = useState<'diagnostic' | 'full'>(initialMode);
  const [status, setStatus] = useState<
    'ready' | 'running' | 'grading' | 'report' | 'submitted'
  >('ready');
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [transcript, setTranscript] = useState<TranscriptTurn[]>([]);
  const [draft, setDraft] = useState('');
  const [documentContext, setDocumentContext] = useState(initialDocumentContext);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const [activePanelistId, setActivePanelistId] = useState<string>(
    exam.panelists[0]?.id || 'default'
  );
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speakingLevel, setSpeakingLevel] = useState(0);
  const [voiceEngineLabel, setVoiceEngineLabel] = useState<
    'Groq Orpheus Voice' | 'Gemini Native Voice' | 'Browser Voice'
  >('Groq Orpheus Voice');

  const [isSending, setIsSending] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [micError, setMicError] = useState<string | null>(null);
  const [creditExhausted, setCreditExhausted] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [aiMode, setAiMode] = useState<'gemini' | 'demo' | null>(null);
  const [evaluation, setEvaluation] = useState<EvaluationResult | null>(null);
  const [creditsLeft, setCreditsLeft] = useState<number>(4);
  const [planType, setPlanType] = useState<'free' | 'exam-pass' | 'pro-monthly'>('free');

  const initialSeconds =
    mode === 'diagnostic'
      ? 120
      : exam.phases.reduce((sum, p) => sum + p.durationSeconds, 0);
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const transcriptEndRef = useRef<HTMLDivElement | null>(null);

  const finishAndGradeRef = useRef<() => Promise<void>>(async () => {});

  useEffect(() => {
    let active = true;
    void fetch('/api/user/me')
      .then((r) => (r.ok ? r.json() : null))
      .then(
        (data: {
          authenticated?: boolean;
          profile?: {
            plan_type: 'free' | 'exam-pass' | 'pro-monthly';
            credits_remaining: number;
          };
        } | null) => {
          if (!active) return;
          if (data?.authenticated && data.profile) {
            setCreditsLeft(data.profile.credits_remaining);
            setPlanType(data.profile.plan_type);
            setUserPlan({
              planType: data.profile.plan_type,
              creditsRemaining: data.profile.credits_remaining,
              updatedAt: new Date().toISOString(),
            });
          } else {
            const localPlan = getUserPlan();
            setCreditsLeft(localPlan.creditsRemaining);
            setPlanType(localPlan.planType);
          }
        }
      )
      .catch(() => {
        if (!active) return;
        const localPlan = getUserPlan();
        setCreditsLeft(localPlan.creditsRemaining);
        setPlanType(localPlan.planType);
      });

    return () => {
      active = false;
      stopSpeaking();
      mediaStreamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [transcript, isSending]);

  useEffect(() => {
    if (!isRecording) return;
    const id = window.setInterval(() => {
      setRecordingSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [isRecording]);

  const speakTurn = useCallback(
    (text: string, panelistId?: string) => {
      if (!voiceEnabled) return;
      const panelist =
        exam.panelists.find((p) => p.id === panelistId) || exam.panelists[0];

      void speakWithGeminiOrFallback({
        text,
        locale: exam.speechLocale,
        voiceHint: getVoiceHintForPanelist(panelist?.avatarUrl),
        pitch: panelist?.voicePitch ?? 1.0,
        rate: panelist?.voiceRate ?? 0.97,
        preferGeminiTTS: true,
        onStart: () => setIsSpeaking(true),
        onCadence: (lvl) => setSpeakingLevel(lvl),
        onEnd: () => {
          setIsSpeaking(false);
          setSpeakingLevel(0);
        },
      }).then((engine) => {
        setVoiceEngineLabel(
          engine === 'groq'
            ? 'Groq Orpheus Voice'
            : engine === 'gemini'
            ? 'Gemini Native Voice'
            : 'Browser Voice'
        );
      });
    },
    [exam.panelists, exam.speechLocale, voiceEnabled]
  );

  // Countdown timer + formal assessment auto-submit on expiry
  useEffect(() => {
    if (status !== 'running') return;

    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          if (isAssessmentMode) {
            void finishAndGradeRef.current();
          } else {
            setMicError(
              'Session timer reached 00:00 — click "Finish & Grade Exam" to get your rubric report.'
            );
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [status, isAssessmentMode]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputEl = e.target;
    const file = inputEl.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setUploadStatus('Reading document (up to 20 MB — PDF, Word .docx, TXT, or Image)...');

    try {
      const { uploadAndExtractDocument } = await import('@/lib/uploadDocument');
      const data = await uploadAndExtractDocument(file, (msg) => setUploadStatus(msg));

      if (!data.text) {
        setUploadStatus(data.error || 'Could not extract text. Please paste it below.');
      } else {
        setDocumentContext(data.text);
        setUploadedFileName(data.fileName || file.name);
        const methodNote =
          data.method === 'gemini-ocr'
            ? ' via Gemini OCR'
            : data.method === 'docx'
            ? ' via Word parser'
            : '';
        setUploadStatus(
          `Loaded ${data.fileName}${methodNote} (${Math.round((data.charCount || 0) / 100) / 10}k chars) — panel will grill you on this document.`
        );
        trackEvent('doc_uploaded', {
          examSlug: exam.slug,
          metadata: { method: data.method, charCount: data.charCount, fileSize: file.size },
        });
      }
    } catch {
      setUploadStatus('Upload failed. You can paste your text directly below.');
    } finally {
      inputEl.value = '';
      setIsUploading(false);
    }
  };

  const startSession = () => {
    unlockAudioPlayback();
    const startDuration =
      mode === 'diagnostic'
        ? 120
        : exam.phases.reduce((sum, p) => sum + p.durationSeconds, 0);

    const firstPanelist = exam.panelists[0];
    setSecondsLeft(startDuration);
    setPhaseIndex(0);
    setEvaluation(null);
    setDraft('');
    setMicError(null);
    setCreditExhausted(false);
    setActivePanelistId(firstPanelist?.id || 'default');

    const openingTurn: TranscriptTurn = {
      id: `turn-${Date.now()}`,
      role: 'examiner',
      speakerName: firstPanelist?.name || exam.examinerRole,
      panelistId: firstPanelist?.id,
      text: scenario.openingLine,
      phaseId: exam.phases[0].id,
      timestamp: new Date().toISOString(),
    };

    setTranscript([openingTurn]);
    setStatus('running');
    trackEvent('session_started', {
      examSlug: exam.slug,
      metadata: {
        mode,
        hasDocument: Boolean(documentContext.trim()),
        isAssessmentMode,
      },
    });
    speakTurn(scenario.openingLine, firstPanelist?.id);
  };

  const submitVoiceBlob = async (audioBlob: Blob) => {
    setIsSending(true);
    setMicError(null);

    const currentPhase = exam.phases[phaseIndex] || exam.phases[0];

    try {
      const formData = new FormData();
      const ext = audioBlob.type.includes('mp4') ? 'm4a' : 'webm';
      formData.append('audio', audioBlob, `candidate-turn.${ext}`);
      formData.append('examSlug', exam.slug);
      if (panelId) formData.append('panelId', panelId);
      formData.append('scenarioId', scenario.id);
      formData.append('phaseId', currentPhase.id);
      formData.append('transcript', JSON.stringify(transcript));
      if (documentContext.trim()) {
        formData.append('documentContext', documentContext.trim());
      }

      const res = await fetch('/api/exam/voice-turn', {
        method: 'POST',
        body: formData,
      });

      const data = (await res.json()) as {
        candidateTranscript?: string;
        reply?: string;
        shouldAdvancePhase?: boolean;
        panelistId?: string;
        speakerName?: string;
        aiMode?: 'gemini' | 'demo';
        code?: string;
        error?: string;
      };

      if (res.status === 402 || data.code === 'CREDITS_EXHAUSTED') {
        setCreditExhausted(true);
        setMicError(data.error || 'Mock exam credits exhausted.');
        trackEvent('credit_gate_hit', { examSlug: exam.slug });
        return;
      }

      if (!res.ok) {
        setMicError(data.error || 'Voice processing failed. Please try again.');
        return;
      }

      trackEvent('voice_turn_sent', {
        examSlug: exam.slug,
        metadata: { bytes: audioBlob.size, aiMode: data.aiMode },
      });

      if (data.aiMode) setAiMode(data.aiMode);
      if (data.panelistId) setActivePanelistId(data.panelistId);

      let nextPhaseIdx = phaseIndex;
      if (data.shouldAdvancePhase && phaseIndex < exam.phases.length - 1) {
        nextPhaseIdx = phaseIndex + 1;
        setPhaseIndex(nextPhaseIdx);
      }

      const candidateTurn: TranscriptTurn = {
        id: `turn-c-${Date.now()}`,
        role: 'candidate',
        text: data.candidateTranscript || '(Spoken audio response)',
        phaseId: currentPhase.id,
        timestamp: new Date().toISOString(),
      };

      const replyText =
        data.reply || 'Thank you. Please continue with the next point.';

      const examinerTurn: TranscriptTurn = {
        id: `turn-e-${Date.now() + 1}`,
        role: 'examiner',
        speakerName: data.speakerName || exam.examinerRole,
        panelistId: data.panelistId,
        text: replyText,
        phaseId: exam.phases[nextPhaseIdx].id,
        timestamp: new Date().toISOString(),
      };

      setTranscript((prev) => [...prev, candidateTurn, examinerTurn]);
      speakTurn(replyText, data.panelistId);
    } catch {
      setMicError('Could not send audio turn. Please try speaking again or type below.');
    } finally {
      setIsSending(false);
    }
  };

  const toggleNativeVoiceRecording = async () => {
    setMicError(null);

    if (isRecording && mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      setRecordingSeconds(0);
      return;
    }

    unlockAudioPlayback();
    stopSpeaking();
    setIsSpeaking(false);

    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia
    ) {
      setMicError('Microphone access requires HTTPS or localhost in your browser.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;

      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/webm')
        ? 'audio/webm'
        : MediaRecorder.isTypeSupported('audio/mp4')
        ? 'audio/mp4'
        : '';

      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType, audioBitsPerSecond: 32000 })
        : new MediaRecorder(stream, { audioBitsPerSecond: 32000 });

      audioChunksRef.current = [];

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) {
          audioChunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        mediaStreamRef.current = null;
        const blob = new Blob(audioChunksRef.current, {
          type: recorder.mimeType || 'audio/webm',
        });
        if (blob.size > 200) {
          void submitVoiceBlob(blob);
        } else {
          setMicError('Recording was too short—tap Speak and talk for at least 1–2 seconds.');
        }
      };

      mediaRecorderRef.current = recorder;
      setRecordingSeconds(0);
      recorder.start(250);
      setIsRecording(true);
    } catch {
      setMicError(
        'Microphone permission was denied. Allow mic access in your browser bar or type below.'
      );
      setIsRecording(false);
      setRecordingSeconds(0);
    }
  };

  const handleSendTextTurn = async () => {
    const message = draft.trim();
    if (!message || isSending || status !== 'running' || voiceOnlyLock) return;

    if (isRecording && mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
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
    setMicError(null);

    try {
      const res = await fetch('/api/exam/turn', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          examSlug: exam.slug,
          panelId,
          scenarioId: scenario.id,
          phaseId: currentPhase.id,
          transcript: nextTranscript,
          candidateMessage: message,
          documentContext: documentContext.trim() || undefined,
        }),
      });

      const data = (await res.json()) as {
        reply?: string;
        shouldAdvancePhase?: boolean;
        panelistId?: string;
        speakerName?: string;
        aiMode?: 'gemini' | 'demo';
        code?: string;
        error?: string;
      };

      if (res.status === 402 || data.code === 'CREDITS_EXHAUSTED') {
        setCreditExhausted(true);
        setMicError(data.error || 'Mock exam credits exhausted.');
        trackEvent('credit_gate_hit', { examSlug: exam.slug });
        return;
      }

      if (!res.ok) {
        setMicError(data.error || 'Could not get examiner response.');
        return;
      }

      trackEvent('text_turn_sent', {
        examSlug: exam.slug,
        metadata: { chars: message.length, aiMode: data.aiMode },
      });

      const replyText =
        data.reply || 'Thank you. Please continue with the next point.';

      if (data.aiMode) setAiMode(data.aiMode);
      if (data.panelistId) setActivePanelistId(data.panelistId);

      let nextPhaseIdx = phaseIndex;
      if (data.shouldAdvancePhase && phaseIndex < exam.phases.length - 1) {
        nextPhaseIdx = phaseIndex + 1;
        setPhaseIndex(nextPhaseIdx);
      }

      const examinerTurn: TranscriptTurn = {
        id: `turn-e-${Date.now()}`,
        role: 'examiner',
        speakerName: data.speakerName || exam.examinerRole,
        panelistId: data.panelistId,
        text: replyText,
        phaseId: exam.phases[nextPhaseIdx].id,
        timestamp: new Date().toISOString(),
      };

      setTranscript((prev) => [...prev, examinerTurn]);
      speakTurn(replyText, data.panelistId);
    } catch {
      setMicError('Network issue sending your answer. Please retry.');
    } finally {
      setIsSending(false);
    }
  };

  const finishAndGrade = async () => {
    if (isRecording && mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
    stopSpeaking();
    setIsSpeaking(false);

    setStatus('grading');

    try {
      const elapsed = Math.max(10, initialSeconds - secondsLeft);

      if (onCustomFinish) {
        const customRes = await onCustomFinish({
          transcript,
          durationSeconds: elapsed,
          documentContext: documentContext.trim(),
        });
        trackEvent('assessment_submitted', {
          examSlug: exam.slug,
          metadata: { durationSeconds: elapsed, turns: transcript.length },
        });
        if (customRes.hideScore || !customRes.evaluation) {
          setStatus('submitted');
        } else {
          setEvaluation(customRes.evaluation);
          setAiMode(customRes.evaluation.aiMode);
          setStatus('report');
        }
        return;
      }

      const res = await fetch('/api/exam/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          examSlug: exam.slug,
          panelId,
          scenarioId: scenario.id,
          mode,
          durationSeconds: elapsed,
          transcript,
          documentContext: documentContext.trim() || undefined,
        }),
      });

      const result = (await res.json()) as EvaluationResult;
      setEvaluation(result);
      setAiMode(result.aiMode);

      const attempt: SavedAttempt = {
        id: `att-${Date.now()}`,
        examSlug: exam.slug,
        examTitle: exam.title,
        scenarioTitle: uploadedFileName
          ? `${scenario.title} (${uploadedFileName})`
          : scenario.title,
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

      trackEvent('session_completed', {
        examSlug: exam.slug,
        metadata: {
          mode,
          durationSeconds: elapsed,
          percentage: result.percentage,
          verdict: result.verdict,
        },
      });

      setStatus('report');
    } catch {
      setStatus('running');
    }
  };

  useEffect(() => {
    finishAndGradeRef.current = finishAndGrade;
  });

  const currentPhase = exam.phases[phaseIndex] || exam.phases[0];
  const displayedSeconds = status === 'ready' ? initialSeconds : secondsLeft;

  return (
    <div className="container sim-shell">
      {/* Top Bar */}
      <div className="card sim-topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
          {!isAssessmentMode && (
            <Link
              href={panelId ? '/studio' : `/exams/${exam.slug}`}
              className="btn btn-ghost btn-sm"
              id="sim-back-to-exam"
            >
              <ArrowLeft size={15} /> {panelId ? 'Persona Studio' : 'Syllabus'}
            </Link>
          )}
          <div>
            <h1 className="font-display" style={{ fontSize: '1.28rem', fontWeight: 700, lineHeight: 1.2 }}>
              {exam.title}
            </h1>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              {exam.examinerRole} · {voiceEngineLabel} ({exam.speechLocale})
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
            onClick={() => {
              if (voiceEnabled) {
                stopSpeaking();
                setIsSpeaking(false);
              }
              setVoiceEnabled((v) => !v);
            }}
          >
            {voiceEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
            {voiceEnabled ? 'Voice On' : 'Muted'}
          </button>
          <div
            className={`sim-timer ${status === 'running' && displayedSeconds <= 30 ? 'urgent' : ''}`}
            id="sim-timer-display"
          >
            {formatTimer(displayedSeconds)}
          </div>
        </div>
      </div>

      {/* READY STATE: Pre-Exam Briefing + PDF/Word/TXT/Image Upload */}
      {status === 'ready' && (
        <div className="card-elevated" style={{ padding: 32, maxWidth: 860, margin: '0 auto' }}>
          <p className="eyebrow">Pre-Examination Briefing</p>
          <h2 className="section-title" style={{ marginBottom: 10 }}>
            {isAssessmentMode
              ? 'Ready to begin your formal oral evaluation'
              : 'Configure your oral defense session'}
          </h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 22 }}>
            Powered by <strong>Gemini Native Voice &amp; Audio</strong> (works on every browser &amp;
            phone) in <strong>{exam.examLanguage}</strong>, with official{' '}
            <strong>0–{exam.maxTotalPoints}</strong> rubric grading.
          </p>

          {!isAssessmentMode && (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                gap: 16,
                marginBottom: 22,
              }}
            >
              <div>
                <label
                  htmlFor="sim-scenario-select"
                  style={{ display: 'block', fontSize: '0.84rem', fontWeight: 700, marginBottom: 6 }}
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
                    background: 'var(--bg-surface)',
                    fontSize: '0.92rem',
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
                  style={{ display: 'block', fontSize: '0.84rem', fontWeight: 700, marginBottom: 6 }}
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
                    background: 'var(--bg-surface)',
                    fontSize: '0.92rem',
                  }}
                >
                  <option value="diagnostic">Free 2-Min Diagnostic (Fast Check)</option>
                  <option value="full">
                    Full Timed Mock ({exam.totalDurationMinutes} min · {exam.phases.length} stages)
                  </option>
                </select>
              </div>
            </div>
          )}

          {/* Document / Thesis / Resume / Word .docx / Scanned PDF / Image OCR Upload */}
          {exam.supportsDocumentUpload && (
            <div className="doc-upload-box">
              <div className="doc-upload-header">
                <div>
                  <strong style={{ fontSize: '0.94rem', display: 'block' }}>
                    {exam.documentPromptLabel || 'Upload Document (PDF / Word .docx / TXT / Image)'}
                  </strong>
                  <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    Supports PDFs, Word (.docx), plain text (.txt/.md), scanned PDFs &amp; photos (via Gemini OCR) up to 20 MB, or pasted text.
                  </span>
                </div>
                <label
                  htmlFor="sim-doc-file-input"
                  className="btn btn-secondary btn-sm"
                  style={{ cursor: 'pointer' }}
                >
                  <FileUp size={15} />
                  {isUploading
                    ? 'Parsing...'
                    : uploadedFileName
                    ? 'Replace File'
                    : 'Upload PDF / Word / TXT'}
                </label>
                <input
                  id="sim-doc-file-input"
                  type="file"
                  accept=".pdf,.docx,.txt,.md,.png,.jpg,.jpeg,.webp"
                  onChange={(e) => void handleFileUpload(e)}
                  style={{ display: 'none' }}
                />
              </div>

              {uploadStatus && (
                <div
                  style={{
                    fontSize: '0.84rem',
                    fontWeight: 600,
                    color: uploadStatus.startsWith('Loaded') ? 'var(--accent)' : 'var(--danger)',
                  }}
                >
                  {uploadStatus}
                </div>
              )}

              <textarea
                id="sim-doc-context-input"
                className="sim-textarea"
                style={{ minHeight: 84 }}
                placeholder={
                  exam.documentPromptPlaceholder ||
                  'Or paste your thesis abstract, research paper, or job description + CV here...'
                }
                value={documentContext}
                onChange={(e) => setDocumentContext(e.target.value)}
              />
            </div>
          )}

          <div
            className="card"
            style={{ padding: 18, background: 'var(--bg-subtle)', marginBottom: 24 }}
          >
            <strong style={{ display: 'block', marginBottom: 6 }}>
              Candidate Brief — {scenario.title}
            </strong>
            <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', marginBottom: 12 }}>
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
            <div style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
              Plan:{' '}
              <strong>
                {planType === 'pro-monthly' ? 'Pro Unlimited' : `${creditsLeft} credits left`}
              </strong>{' '}
              · Native Mic + Gemini Audio ready
            </div>
            <button
              type="button"
              className="btn btn-primary btn-lg"
              id="sim-begin-exam-btn"
              onClick={startSession}
            >
              <Mic size={17} /> Begin Oral Defense
            </button>
          </div>
        </div>
      )}

      {/* RUNNING STATE: Live Exam Room with Audio-Synced Human Examiner Avatar */}
      {(status === 'running' || status === 'grading') && (
        <div className="sim-layout">
          <aside className="card sim-sidebar">
            <div>
              <span className="stat-label">Current Stage</span>
              <strong style={{ display: 'block', marginTop: 4, fontSize: '1rem' }}>
                {currentPhase.nativeTitle}
              </strong>
              <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginTop: 6 }}>
                {currentPhase.instructions}
              </p>
            </div>

            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {exam.phases.map((p, idx) => (
                <button
                  key={p.id}
                  type="button"
                  className={`filter-tab ${idx === phaseIndex ? 'active' : ''}`}
                  style={{ padding: '5px 10px', fontSize: '0.78rem' }}
                  onClick={() => setPhaseIndex(idx)}
                >
                  Part {p.order}
                </button>
              ))}
            </div>

            {documentContext.trim() && (
              <div
                style={{
                  padding: '10px 12px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--accent-soft)',
                  border: '1px solid var(--accent-border)',
                  fontSize: '0.8rem',
                  color: 'var(--accent)',
                  fontWeight: 600,
                }}
              >
                Document Grounded: {uploadedFileName || 'Custom Pasted Text'}
              </div>
            )}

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

          <section className="card sim-stage" aria-label="Examination dialogue">
            <ExaminerAvatar
              panelists={exam.panelists}
              activePanelistId={activePanelistId}
              isSpeaking={isSpeaking}
              isListening={isRecording}
              isThinking={isSending || status === 'grading'}
              speakingLevel={speakingLevel}
            />

            {status === 'grading' ? (
              <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <BrandLoader label="Scoring your oral defense against the official rubric..." />
              </div>
            ) : (
              <div className="transcript-box">
                {transcript.map((turn) => (
                  <div
                    key={turn.id}
                    className={`turn-item ${
                      turn.role === 'examiner' ? 'turn-examiner' : 'turn-candidate'
                    }`}
                  >
                    <div className="turn-meta">
                      <span>
                        {turn.role === 'examiner'
                          ? turn.speakerName || exam.examinerRole
                          : 'You (Candidate)'}
                      </span>
                      {turn.role === 'examiner' && (
                        <button
                          type="button"
                          onClick={() => speakTurn(turn.text, turn.panelistId)}
                          style={{
                            background: 'none',
                            border: 'none',
                            cursor: 'pointer',
                            color: 'inherit',
                            display: 'inline-flex',
                            alignItems: 'center',
                          }}
                          title="Replay examiner voice"
                        >
                          <Volume2 size={14} />
                        </button>
                      )}
                    </div>
                    <div>{turn.text}</div>
                  </div>
                ))}

                {isSending && (
                  <div className="turn-item turn-examiner" style={{ opacity: 0.75 }}>
                    <div className="turn-meta">Examination Panel</div>
                    <div>Listening to your voice &amp; preparing follow-up...</div>
                  </div>
                )}
                <div ref={transcriptEndRef} />
              </div>
            )}

            <div className="sim-controls">
              {creditExhausted && (
                <div
                  style={{
                    padding: '12px 14px',
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--warn-soft)',
                    border: '1px solid var(--warn)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                    flexWrap: 'wrap',
                    fontSize: '0.86rem',
                  }}
                >
                  <span>
                    <strong>Credits Exhausted:</strong> You have used your available mock credits.
                  </span>
                  <Link href="/pricing" className="btn btn-primary btn-sm">
                    Upgrade Plan
                  </Link>
                </div>
              )}
              {micError && !creditExhausted && (
                <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--danger)' }}>
                  {micError}
                </div>
              )}
              <div className="sim-input-row">
                <button
                  type="button"
                  id="sim-mic-toggle-btn"
                  className={`btn ${isRecording ? 'btn-danger mic-pulse' : 'btn-primary'}`}
                  style={{
                    height: 54,
                    padding: '0 18px',
                    width: voiceOnlyLock ? '100%' : undefined,
                  }}
                  onClick={() => void toggleNativeVoiceRecording()}
                  disabled={isSending || status === 'grading' || creditExhausted}
                >
                  {isRecording ? <MicOff size={18} /> : <Mic size={18} />}
                  {isRecording
                    ? `Stop & Send (${formatTimer(recordingSeconds)})`
                    : voiceOnlyLock
                    ? 'Tap to Speak (Voice-Only Evaluation)'
                    : 'Speak'}
                </button>

                {!voiceOnlyLock && (
                  <>
                    <textarea
                      id="sim-candidate-input"
                      className="sim-textarea"
                      placeholder={
                        isRecording
                          ? `Recording your voice in ${exam.examLanguage}... tap "Stop & Send" when done`
                          : `Tap Speak for Gemini Native Voice, or type in ${exam.examLanguage}...`
                      }
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          void handleSendTextTurn();
                        }
                      }}
                      disabled={isSending || status === 'grading' || isRecording || creditExhausted}
                    />

                    <button
                      type="button"
                      id="sim-send-turn-btn"
                      className="btn btn-secondary"
                      style={{ height: 54, padding: '0 16px' }}
                      disabled={
                        !draft.trim() ||
                        isSending ||
                        status === 'grading' ||
                        isRecording ||
                        creditExhausted
                      }
                      onClick={() => void handleSendTextTurn()}
                    >
                      <Send size={16} /> Send
                    </button>
                  </>
                )}
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                <strong>Native Voice Mode:</strong> Tap <strong>Speak</strong> → answer aloud →
                tap <strong>Stop &amp; Send</strong>. Gemini transcribes your audio and replies
                aloud.
                {voiceOnlyLock ? ' (Typed responses disabled by evaluator.)' : ''}
              </div>
            </div>
          </section>
        </div>
      )}

      {/* SUBMITTED STATE: Formal Evaluation with Hidden Candidate Score */}
      {status === 'submitted' && (
        <div
          className="card-elevated"
          style={{ padding: 36, maxWidth: 680, margin: '0 auto', textAlign: 'center' }}
        >
          <div style={{ display: 'inline-flex', marginBottom: 14 }}>
            <CheckCircle2 size={44} color="var(--accent)" />
          </div>
          <h2 className="section-title" style={{ fontSize: '1.7rem', marginBottom: 10 }}>
            Oral Evaluation Submitted
          </h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 22, lineHeight: 1.65 }}>
            Thank you for completing <strong>{exam.title}</strong>. Your full spoken transcript
            and structured AI rubric evaluation have been securely transmitted to the evaluator for
            review.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
            <Link href="/" className="btn btn-secondary">
              Return to VocaBench Home
            </Link>
            <Link href="/privacy" className="btn btn-ghost">
              Privacy Notice
            </Link>
          </div>
        </div>
      )}

      {/* REPORT STATE: Official Rubric Evaluation */}
      {status === 'report' && evaluation && (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 20,
            maxWidth: 920,
            margin: '0 auto',
          }}
        >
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
                <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: 4 }}>
                  {evaluation.percentage}% (Pass cutoff: {exam.passingScorePercent}%)
                </div>
              </div>
            </div>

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
                        fontSize: '0.94rem',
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
                    <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginTop: 6 }}>
                      {c.feedback}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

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
                      fontSize: '0.88rem',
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

            <div
              className="card"
              style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}
            >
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
                    fontSize: '0.9rem',
                    lineHeight: 1.58,
                  }}
                >
                  {evaluation.modelAnswer}
                </blockquote>
              </div>

              <div>
                <h3 style={{ fontSize: '0.96rem', fontWeight: 700, marginBottom: 6 }}>
                  Recommended Next Drill
                </h3>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                  {evaluation.nextDrill}
                </p>
              </div>
            </div>
          </div>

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
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.92rem' }}>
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
