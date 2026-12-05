import { useLayoutEffect } from 'react';
import type { BootPhase } from '../../hooks/useBootSequence';

/**
 * Low-poly floating island with a palm – matches the faceted pirate-cove
 * wallpaper. Keep in sync with the static copy in index.html.
 */
export function BootLogo({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Palm trunk & fronds */}
      <polygon points="60,62 65,62 71,33 67,32" fill="#7b4a2b" />
      <polygon points="68,30 40,37 53,43" fill="#6fb34f" />
      <polygon points="68,30 45,21 56,32" fill="#5fa346" />
      <polygon points="68,30 74,9 77,26" fill="#7cc05a" />
      <polygon points="68,30 95,23 85,34" fill="#5a9d43" />
      <polygon points="68,30 97,43 82,40" fill="#4c8a3a" />
      {/* Grass top */}
      <polygon points="14,66 58,54 62,78" fill="#9fcf6c" />
      <polygon points="58,54 106,64 62,78" fill="#86ba58" />
      <polygon points="14,66 62,78 62,83 16,71" fill="#6f9f47" />
      <polygon points="62,78 106,64 104,70 62,83" fill="#5e8e3d" />
      {/* Rock underside */}
      <polygon points="16,71 62,83 40,97" fill="#e08a52" />
      <polygon points="62,83 104,70 85,95" fill="#b8663a" />
      <polygon points="40,97 62,83 85,95" fill="#cc7646" />
      <polygon points="40,97 85,95 62,115" fill="#9a4f2c" />
    </svg>
  );
}

export interface BootScreenProps {
  phase: BootPhase;
  progress: number;
}

export function BootScreen({ phase, progress }: BootScreenProps) {
  // Take over from the static boot screen in index.html in the same frame,
  // so there is no flash between the pre-JS and React-rendered versions.
  useLayoutEffect(() => {
    document.getElementById('boot-static')?.remove();
  }, []);

  const clamped = Math.max(0, Math.min(100, progress));

  return (
    <div
      className="mac-boot"
      data-phase={phase}
      role="progressbar"
      aria-label="Starting up"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(clamped)}
      aria-busy={phase === 'booting'}
    >
      <div className="mac-boot__stack">
        <div className="mac-boot__emblem">
          <BootLogo className="mac-boot__logo" />
        </div>
        <div className="mac-boot__title">pacharapon.dev</div>
        <div className="mac-boot__track">
          <div className="mac-boot__fill" style={{ width: `${clamped}%` }} />
        </div>
      </div>
    </div>
  );
}
