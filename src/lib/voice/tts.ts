'use client';

/**
 * Zero-Server-Cost Client-Side TTS Engine
 * - Picks the highest-quality local/neural voice installed in the user's browser
 *   (Google Neural, Microsoft Online/Natural, Apple Enhanced/Siri voices) for de-DE / en-GB / en-US / es-ES.
 * - Emits live cadence frames so the ExaminerAvatar animates naturally in sync with speech.
 * - Designed with a clean interface to plug in On-Device Kokoro-82M / Piper ONNX WASM
 *   without changing any UI components.
 */

export interface SpeakOptions {
  text: string;
  locale: string;
  pitch?: number;
  rate?: number;
  onStart?: () => void;
  onCadence?: (level: number) => void;
  onEnd?: () => void;
}

let cadenceTimer: number | null = null;

function stopCadence() {
  if (cadenceTimer !== null && typeof window !== 'undefined') {
    window.clearInterval(cadenceTimer);
    cadenceTimer = null;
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

  // Prefer Neural / Natural / Google / Enhanced local voices
  const preferredKeywords = ['natural', 'neural', 'google', 'enhanced', 'premium', 'samantha', 'daniel', 'anna', 'monica'];
  for (const kw of preferredKeywords) {
    const match = pool.find((v) => v.name.toLowerCase().includes(kw));
    if (match) return match;
  }
  return pool[0];
}

export function stopSpeaking() {
  stopCadence();
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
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
    if (bestVoice) {
      utterance.voice = bestVoice;
    }

    let phase = 0;

    utterance.onstart = () => {
      onStart?.();
      stopCadence();
      cadenceTimer = window.setInterval(() => {
        phase += 0.55;
        // Organic speech-like amplitude envelope between 0.25 and 0.95
        const level = Math.max(
          0.2,
          Math.min(0.95, 0.55 + Math.sin(phase) * 0.28 + Math.cos(phase * 2.1) * 0.14)
        );
        onCadence?.(level);
      }, 90);
    };

    utterance.onboundary = () => {
      // Boost pulse on each spoken word boundary
      onCadence?.(0.92);
    };

    utterance.onend = () => {
      stopCadence();
      onCadence?.(0);
      onEnd?.();
    };

    utterance.onerror = () => {
      stopCadence();
      onCadence?.(0);
      onEnd?.();
    };

    window.speechSynthesis.speak(utterance);
  } catch {
    stopCadence();
    onCadence?.(0);
    onEnd?.();
  }
}
