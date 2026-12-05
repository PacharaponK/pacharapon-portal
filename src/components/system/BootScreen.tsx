import { useLayoutEffect } from 'react';
import type { BootPhase } from '../../hooks/useBootSequence';

/** Monochrome portal mark – keep in sync with the static copy in index.html. */
export function BootLogo({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <polygon points="32,5 55,18.5 32,32 9,18.5" fill="#fff" />
      <polygon points="9,18.5 32,32 32,59 9,45.5" fill="#fff" fillOpacity="0.72" />
      <polygon points="32,32 55,18.5 55,45.5 32,59" fill="#fff" fillOpacity="0.44" />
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
        <BootLogo className="mac-boot__logo" />
        <div className="mac-boot__track">
          <div className="mac-boot__fill" style={{ width: `${clamped}%` }} />
        </div>
      </div>
    </div>
  );
}
