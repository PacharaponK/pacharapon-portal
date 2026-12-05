import { useProgress } from '@react-three/drei';
import { useEffect, useState } from 'react';

export interface ModelLoaderOverlayProps {
  visible: boolean;
  modelTitle?: string;
  progressOverride?: number;
}

const SPOKES = Array.from({ length: 12 }, (_, i) => i);

/** macOS-style 12-spoke activity indicator. */
export function MacSpinner({ className = '' }: { className?: string }) {
  return (
    <span aria-hidden="true" className={`mac-spinner ${className}`}>
      {SPOKES.map((i) => (
        <span
          key={i}
          style={{ transform: `rotate(${i * 30}deg)`, opacity: 0.18 + (i / 11) * 0.82 }}
        />
      ))}
    </span>
  );
}

/**
 * Compact background-loading pill. Only shown when the boot screen gave up
 * waiting (slow network) and the desktop is visible while the model still loads.
 */
export function ModelLoaderOverlay({
  visible,
  modelTitle,
  progressOverride,
}: ModelLoaderOverlayProps) {
  const { progress: dreiProgress, active } = useProgress();
  const rawProgress = progressOverride ?? dreiProgress;
  const clampedTarget = Math.max(0, Math.min(100, Math.round(rawProgress)));

  const [displayProgress, setDisplayProgress] = useState(clampedTarget);
  const [mounted, setMounted] = useState(visible);

  useEffect(() => {
    if (progressOverride === undefined && visible) {
      setDisplayProgress(0);
    }
  }, [modelTitle, visible, progressOverride]);

  useEffect(() => {
    if (progressOverride !== undefined) {
      setDisplayProgress(clampedTarget);
      return;
    }
    setDisplayProgress((prev) =>
      active || prev > 0 ? Math.max(prev, clampedTarget) : prev,
    );
  }, [clampedTarget, progressOverride, active]);

  useEffect(() => {
    if (visible) {
      setMounted(true);
      return;
    }
    const timer = window.setTimeout(() => setMounted(false), 450);
    return () => window.clearTimeout(timer);
  }, [visible]);

  const label = displayProgress >= 99 ? 'Preparing wallpaper…' : 'Loading wallpaper…';

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading 3D model"
      aria-hidden={!visible}
      className={`pointer-events-none fixed top-10 left-1/2 z-30 -translate-x-1/2 transition-all duration-400 ease-out ${
        visible ? 'translate-y-0 opacity-100' : '-translate-y-2 opacity-0'
      }`}
    >
      {mounted && (
        <div className="mac-glass flex w-[min(260px,calc(100vw-2.5rem))] items-center gap-3 rounded-xl px-3.5 py-2.5 text-white/90">
          <MacSpinner className="text-white/90" />
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <div className="flex items-baseline justify-between gap-2">
              <span className="truncate text-xs font-medium">
                {label}
                {modelTitle && <span className="text-white/50"> {modelTitle}</span>}
              </span>
              <span className="text-[11px] tabular-nums text-white/60">{displayProgress}%</span>
            </div>
            <div className="h-[3px] overflow-hidden rounded-full bg-white/15">
              <div
                className="h-full rounded-full bg-white transition-[width] duration-300 ease-out"
                style={{ width: `${displayProgress}%` }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
