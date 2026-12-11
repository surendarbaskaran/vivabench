'use client';

/**
 * Unified Gemini Native TTS + Browser Fallback Voice Engine
 * 1. Primary: Calls POST /api/exam/speak (Gemini 2.5 Flash Native TTS -> 24kHz WAV)
 *    and drives ExaminerAvatar cadence bars using real Web Audio API amplitude analysis.
 * 2. Fallback: Automatically uses the browser's highest-quality local voice if
 *    GEMINI_API_KEY is not configured or Gemini TTS returns 503.
 */

export interface SpeakOptions {
  text: string;
  locale: string;
  voiceHint?: 'female' | 'male' | 'warm-female';
  pitch?: number;
  rate?: number;
  preferGeminiTTS?: boolean;
  onStart?: () => void;
  onCadence?: (level: number) => void;
  onEnd?: () => void;
}

let cadenceTimer: number | null = null;
let rafId: number | null = null;
let activeAudio: HTMLAudioElement | null = null;
let activeAudioUrl: string | null = null;
let activeAbort: AbortController | null = null;
let activeAudioCtx: AudioContext | null = null;

function stopTimers() {
  if (cadenceTimer !== null && typeof window !== 'undefined') {
    window.clearInterval(cadenceTimer);
    cadenceTimer = null;
  }
  if (rafId !== null && typeof window !== 'undefined') {
    window.cancelAnimationFrame(rafId);
    rafId = null;
  }
}

export function stopSpeaking() {
  stopTimers();
  if (activeAbort) {
    activeAbort.abort();
    activeAbort = null;
  }
  if (activeAudio) {
    activeAudio.pause();
    activeAudio.src = '';
    activeAudio = null;
  }
  if (activeAudioUrl) {
    URL.revokeObjectURL(activeAudioUrl);
    activeAudioUrl = null;
  }
  if (activeAudioCtx) {
    activeAudioCtx.close().catch(() => {});
    activeAudioCtx = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

function pickBestVoice(locale: string): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  const langPrefix = locale.split('-')[0].toLowerCase();
  const exact = voices.filter((v) => v.lang.toLowerCase() === locale.toLowerCase());
  const prefix = voices.filter((v) => v.lang.toLowerCase().startsWith(langPrefix));
  const pool = exact.length > 0 ? exact : prefix;
  if (!pool.length) return null;

  const preferredKeywords = [
    'natural',
    'neural',
    'google',
    'enhanced',
    'premium',
    'samantha',
    'daniel',
    'anna',
    'monica',
  ];
  for (const kw of preferredKeywords) {
    const match = pool.find((v) => v.name.toLowerCase().includes(kw));
    if (match) return match;
  }
  return pool[0];
}

export function speakWithBrowserTTS(options: SpeakOptions) {
  const { text, locale, pitch = 1.0, rate = 0.97, onStart, onCadence, onEnd } = options;

  stopSpeaking();

  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onEnd?.();
    return;
  }

  try {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = locale;
    utterance.pitch = pitch;
    utterance.rate = rate;

    const bestVoice = pickBestVoice(locale);
    if (bestVoice) utterance.voice = bestVoice;

    let phase = 0;

    utterance.onstart = () => {
      onStart?.();
      stopTimers();
      cadenceTimer = window.setInterval(() => {
        phase += 0.55;
        const level = Math.max(
          0.2,
          Math.min(0.95, 0.55 + Math.sin(phase) * 0.28 + Math.cos(phase * 2.1) * 0.14)
        );
        onCadence?.(level);
      }, 90);
    };

    utterance.onboundary = () => onCadence?.(0.92);

    utterance.onend = () => {
      stopTimers();
      onCadence?.(0);
      onEnd?.();
    };

    utterance.onerror = () => {
      stopTimers();
      onCadence?.(0);
      onEnd?.();
    };

    window.speechSynthesis.speak(utterance);
  } catch {
    stopTimers();
    onCadence?.(0);
    onEnd?.();
  }
}

export async function speakWithGeminiOrFallback(options: SpeakOptions): Promise<'gemini' | 'browser'> {
  const {
    text,
    voiceHint = 'female',
    preferGeminiTTS = true,
    onStart,
    onCadence,
    onEnd,
  } = options;

  stopSpeaking();

  if (!preferGeminiTTS || typeof window === 'undefined') {
    speakWithBrowserTTS(options);
    return 'browser';
  }

  const controller = new AbortController();
  activeAbort = controller;

  try {
    const res = await fetch('/api/exam/speak', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, voiceHint }),
      signal: controller.signal,
    });

    if (!res.ok) {
      speakWithBrowserTTS(options);
      return 'browser';
    }

    const blob = await res.blob();
    if (controller.signal.aborted) return 'gemini';

    const url = URL.createObjectURL(blob);
    activeAudioUrl = url;

    const audio = new Audio(url);
    activeAudio = audio;

    // Connect real audio analyser for organic lip-sync cadence bars
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        activeAudioCtx = ctx;
        const source = ctx.createMediaElementSource(audio);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 256;
        source.connect(analyser);
        analyser.connect(ctx.destination);

        const dataArray = new Uint8Array(analyser.frequencyBinCount);
        const pump = () => {
          if (!activeAudio || activeAudio.paused || activeAudio.ended) return;
          analyser.getByteFrequencyData(dataArray);
          let sum = 0;
          for (let i = 0; i < dataArray.length; i += 1) sum += dataArray[i];
          const avg = sum / dataArray.length / 255;
          onCadence?.(Math.min(1, Math.max(0.18, avg * 2.8)));
          rafId = window.requestAnimationFrame(pump);
        };
        audio.onplay = () => {
          onStart?.();
          pump();
        };
      } else {
        audio.onplay = () => onStart?.();
      }
    } catch {
      audio.onplay = () => onStart?.();
    }

    audio.onended = () => {
      stopTimers();
      onCadence?.(0);
      onEnd?.();
    };

    audio.onerror = () => {
      stopTimers();
      onCadence?.(0);
      speakWithBrowserTTS(options);
    };

    await audio.play();
    return 'gemini';
  } catch (err) {
    if ((err as { name?: string })?.name === 'AbortError') {
      return 'gemini';
    }
    speakWithBrowserTTS(options);
    return 'browser';
  }
}
