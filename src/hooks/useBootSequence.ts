import { useEffect, useState } from 'react';

/**
 * booting    – black screen, logo + progress bar while the 3D scene loads
 * completing – bar snaps to 100%, wallpaper blur is armed under the black
 * revealing  – black dissolves into a blurred wallpaper that sharpens (macOS login → desktop)
 * done       – boot screen unmounted
 */
export type BootPhase = 'booting' | 'completing' | 'revealing' | 'done';

export const BOOT_TIMING = {
  /** Must match the width the static boot bar in index.html animates to. */
  initialProgress: 12,
  /** Real scene progress is mapped onto initialProgress → this value. */
  sceneProgressCeiling: 95,
  /** Fallback creep approaches this value when no real progress arrives. */
  creepCeiling: 80,
  creepIntervalMs: 250,
  creepFactor: 0.025,
  /** Shortest boot, so the screen never just flashes. */
  minDurationMs: 1600,
  /** Shorter minimum on reloads within the same browser session. */
  repeatMinDurationMs: 700,
  /** Longest boot: after this the desktop shows and the model keeps loading in the background. */
  maxDurationMs: 9000,
  completeMs: 520,
  revealMs: 950,
} as const;

const SESSION_KEY = 'portal:booted';

function hasBootedThisSession(): boolean {
  try {
    return window.sessionStorage.getItem(SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

function markBootedThisSession(): void {
  try {
    window.sessionStorage.setItem(SESSION_KEY, '1');
  } catch {
    // Storage unavailable (private mode etc.) – nothing to persist.
  }
}

export interface BootSequenceInput {
  /** 0–100 loading progress reported by the 3D scene. */
  sceneProgress: number;
  /** True once the scene is ready to show (or has failed / is unavailable). */
  sceneReady: boolean;
}

export interface BootSequenceState {
  phase: BootPhase;
  progress: number;
}

export function useBootSequence({
  sceneProgress,
  sceneReady,
}: BootSequenceInput): BootSequenceState {
  const [phase, setPhase] = useState<BootPhase>('booting');
  const [progress, setProgress] = useState<number>(BOOT_TIMING.initialProgress);
  const [minElapsed, setMinElapsed] = useState(false);
  const [timedOut, setTimedOut] = useState(false);

  useEffect(() => {
    const minMs = hasBootedThisSession()
      ? BOOT_TIMING.repeatMinDurationMs
      : BOOT_TIMING.minDurationMs;
    const minTimer = window.setTimeout(() => setMinElapsed(true), minMs);
    const maxTimer = window.setTimeout(() => setTimedOut(true), BOOT_TIMING.maxDurationMs);
    return () => {
      window.clearTimeout(minTimer);
      window.clearTimeout(maxTimer);
    };
  }, []);

  // Slow asymptotic creep so the bar keeps moving while JS chunks download.
  useEffect(() => {
    if (phase !== 'booting') return;
    const id = window.setInterval(() => {
      setProgress((prev) =>
        prev < BOOT_TIMING.creepCeiling
          ? prev + (BOOT_TIMING.creepCeiling - prev) * BOOT_TIMING.creepFactor
          : prev,
      );
    }, BOOT_TIMING.creepIntervalMs);
    return () => window.clearInterval(id);
  }, [phase]);

  useEffect(() => {
    if (phase !== 'booting') return;
    const clamped = Math.max(0, Math.min(100, sceneProgress));
    const mapped =
      BOOT_TIMING.initialProgress +
      (clamped * (BOOT_TIMING.sceneProgressCeiling - BOOT_TIMING.initialProgress)) / 100;
    setProgress((prev) => Math.max(prev, mapped));
  }, [sceneProgress, phase]);

  const ready = minElapsed && (sceneReady || timedOut);

  useEffect(() => {
    if (phase === 'booting' && ready) {
      setProgress(100);
      setPhase('completing');
      return;
    }
    if (phase === 'completing') {
      const timer = window.setTimeout(() => setPhase('revealing'), BOOT_TIMING.completeMs);
      return () => window.clearTimeout(timer);
    }
    if (phase === 'revealing') {
      const timer = window.setTimeout(() => {
        markBootedThisSession();
        setPhase('done');
      }, BOOT_TIMING.revealMs);
      return () => window.clearTimeout(timer);
    }
  }, [phase, ready]);

  return { phase, progress };
}
