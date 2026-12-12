'use client';

/**
 * Unified Gemini Native TTS + Browser Fallback Voice Engine
 * - Uses HTML5 <audio> directly (never routing through a suspended AudioContext
 *   that can mute playback on Safari/iOS/Chrome) while driving organic cadence
 *   bars synced to the live audio playback state.
 * - Falls back automatically to the browser's highest-quality local voice if
 *   GEMINI_API_KEY is missing or Gemini TTS returns 503.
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
let activeAudio: HTMLAudioElement | null = null;
let activeAudioUrl: string | null = null;
let activeAbort: AbortController | null = null;

function stopTimers() {
  if (cadenceTimer !== null && typeof window !== 'undefined') {
    window.clearInterval(cadenceTimer);
    cadenceTimer = null;
  }
}

function startCadenceLoop(onCadence?: (level: number) => void) {
  stopTimers();
  if (typeof window === 'undefined' || !onCadence) return;
  let phase = 0;
  cadenceTimer = window.setInterval(() => {
    phase += 0.6;
    const level = Math.max(
      0.22,
      Math.min(0.95, 0.56 + Math.sin(phase) * 0.27 + Math.cos(phase * 2.3) * 0.14)
    );
    onCadence(level);
  }, 85);
}

/**
 * Call inside a user click handler (e.g. "Begin Oral Defense") so mobile Safari/Chrome
 * unlock HTMLAudioElement playback for subsequent async Gemini TTS audio replies.
 */
export function unlockAudioPlayback() {
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx) {
      const ctx = new AudioCtx();
      if (ctx.state === 'suspended') {
        void ctx.resume().then(() => ctx.close().catch(() => {}));
      } else {
        void ctx.close().catch(() => {});
      }
    }
  } catch {
    // ignore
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

    utterance.onstart = () => {
      onStart?.();
      startCadenceLoop(onCadence);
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

export async function speakWithGeminiOrFallback(
  options: SpeakOptions
): Promise<'groq' | 'gemini' | 'browser'> {
  const {
    text,
    locale,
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
      body: JSON.stringify({ text, voiceHint, locale }),
      signal: controller.signal,
    });

    if (!res.ok) {
      speakWithBrowserTTS(options);
      return 'browser';
    }

    const providerHeader = res.headers.get('X-TTS-Provider');
    const provider: 'groq' | 'gemini' = providerHeader === 'groq' ? 'groq' : 'gemini';

    const blob = await res.blob();
    if (controller.signal.aborted || blob.size < 100) {
      if (!controller.signal.aborted) speakWithBrowserTTS(options);
      return 'browser';
    }

    const url = URL.createObjectURL(blob);
    activeAudioUrl = url;

    const audio = new Audio(url);
    audio.preload = 'auto';
    activeAudio = audio;

    audio.onplay = () => {
      onStart?.();
      startCadenceLoop(onCadence);
    };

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
    return provider;
  } catch (err) {
    if ((err as { name?: string })?.name === 'AbortError') {
      return 'groq';
    }
    speakWithBrowserTTS(options);
    return 'browser';
  }
}
