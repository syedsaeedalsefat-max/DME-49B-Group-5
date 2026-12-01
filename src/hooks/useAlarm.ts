import { useEffect, useRef, useState } from 'react';
import type { BracketStatus } from '../analytical';
import {
  cancelSpeech,
  formatVoiceMessage,
  speakMessage,
  startBellAlarm,
  stopBellAlarm,
  unlockAudio,
} from '../alarm';

interface UseAlarmOptions {
  status: BracketStatus;
  deflectionMm: number;
  fos: number;
  muted: boolean;
}

const SPEECH_DEBOUNCE_MS = 4000;

export function useAlarm({ status, deflectionMm, fos, muted }: UseAlarmOptions): {
  lastMessage: string;
} {
  const [lastMessage, setLastMessage] = useState<string>(() =>
    formatVoiceMessage(status, deflectionMm, fos),
  );
  const prevStatusRef = useRef<BracketStatus>(status);
  const debounceTimerRef = useRef<number | null>(null);

  // Unlock Web Audio on first user interaction so the bell rings immediately when CRITICAL
  useEffect(() => {
    const handleGesture = () => {
      unlockAudio();
    };
    window.addEventListener('pointerdown', handleGesture, { passive: true });
    window.addEventListener('keydown', handleGesture, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', handleGesture);
      window.removeEventListener('keydown', handleGesture);
    };
  }, []);

  // Manage repeating Web Audio bell while CRITICAL and unmuted
  useEffect(() => {
    try {
      if (status === 'CRITICAL' && !muted) {
        startBellAlarm();
      } else {
        stopBellAlarm();
      }
    } catch {
      // Ignore audio errors
    }

    return () => {
      stopBellAlarm();
    };
  }, [status, muted]);

  // Cancel active speech immediately when muted
  useEffect(() => {
    if (muted) {
      cancelSpeech();
    }
  }, [muted]);

  // Speak on state change only, debounced by 4 seconds
  useEffect(() => {
    if (prevStatusRef.current === status) {
      return;
    }
    prevStatusRef.current = status;

    const message = formatVoiceMessage(status, deflectionMm, fos);
    setLastMessage(message);

    try {
      if (debounceTimerRef.current !== null) {
        window.clearTimeout(debounceTimerRef.current);
      }
      debounceTimerRef.current = window.setTimeout(() => {
        if (!muted) {
          speakMessage(message);
        }
      }, SPEECH_DEBOUNCE_MS);
    } catch {
      // Ignore timer errors
    }
  }, [status, deflectionMm, fos, muted]);

  useEffect(() => {
    return () => {
      if (debounceTimerRef.current !== null) {
        window.clearTimeout(debounceTimerRef.current);
      }
      cancelSpeech();
      stopBellAlarm();
    };
  }, []);

  return { lastMessage };
}
