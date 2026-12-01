import type { BracketStatus } from './analytical';

const HIGH_FREQ_HZ = 880;
const LOW_FREQ_HZ = 660;
const TONE_DURATION_MS = 180;

let audioCtx: AudioContext | null = null;
let bellIntervalId: number | null = null;
let useHighTone = true;

function getAudioContext(): AudioContext | null {
  try {
    if (typeof window === 'undefined') return null;
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return null;
    if (!audioCtx) {
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === 'suspended') {
      void audioCtx.resume();
    }
    return audioCtx;
  } catch {
    return null;
  }
}

export function unlockAudio(): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
  } catch {
    // Ignore unlock errors
  }
}

function playSingleTone(freqHz: number): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    if (ctx.state === 'suspended') {
      void ctx.resume();
      return;
    }

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freqHz, now);

    // Gentle attack/release envelope to avoid speaker clicks
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.08, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + TONE_DURATION_MS / 1000);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + TONE_DURATION_MS / 1000);
  } catch {
    // Ignore audio playback errors (e.g., autoplay policy)
  }
}

export function startBellAlarm(): void {
  try {
    if (bellIntervalId !== null) return;
    useHighTone = true;
    playSingleTone(HIGH_FREQ_HZ);
    useHighTone = false;

    bellIntervalId = window.setInterval(() => {
      try {
        playSingleTone(useHighTone ? HIGH_FREQ_HZ : LOW_FREQ_HZ);
        useHighTone = !useHighTone;
      } catch {
        // Ignore interval errors
      }
    }, TONE_DURATION_MS);
  } catch {
    // Ignore timer errors
  }
}

export function stopBellAlarm(): void {
  try {
    if (bellIntervalId !== null) {
      window.clearInterval(bellIntervalId);
      bellIntervalId = null;
    }
  } catch {
    // Ignore timer cleanup errors
  }
}

export function formatVoiceMessage(
  status: BracketStatus,
  deflectionMm: number,
  fos: number,
): string {
  if (status === 'NOMINAL') {
    return 'System nominal. Bracket within design targets.';
  }
  const deltaText = deflectionMm.toFixed(2);
  const fosText = Number.isFinite(fos) ? fos.toFixed(2) : 'infinite';
  return `Critical alert. Bracket deflection ${deltaText} millimetres and factor of safety ${fosText}. Increase plate thickness or activate the gusset reinforcement.`;
}

export function speakMessage(message: string): void {
  try {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(message);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    window.speechSynthesis.speak(utterance);
  } catch {
    // Ignore speech synthesis errors
  }
}

export function cancelSpeech(): void {
  try {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  } catch {
    // Ignore speech cancellation errors
  }
}
