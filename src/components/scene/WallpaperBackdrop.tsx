import { memo } from 'react';
import type { WallpaperPresetId } from '../../config/wallpaper';
import { PirateCoveBackdrop } from './PirateCoveBackdrop';

interface WallpaperBackdropProps {
  preset: WallpaperPresetId;
  animate?: boolean;
}

interface AuroraPalette {
  skyBase: string;
  ribbonPrimary: string;
  ribbonSecondary: string;
  raysGradient: string;
}

const AURORA_PALETTES: Record<Exclude<WallpaperPresetId, 'pirate-cove'>, AuroraPalette> = {
  'midnight-glass': {
    skyBase:
      'radial-gradient(ellipse 90% 60% at 50% 0%, rgba(16, 44, 66, 0.55), transparent 70%), linear-gradient(180deg, #020510 0%, #050b1d 48%, #091229 100%)',
    ribbonPrimary:
      'linear-gradient(115deg, transparent 10%, rgba(52, 211, 153, 0.32) 28%, rgba(56, 189, 248, 0.28) 52%, rgba(129, 140, 248, 0.26) 76%, transparent 92%)',
    ribbonSecondary:
      'linear-gradient(245deg, transparent 14%, rgba(34, 211, 238, 0.24) 34%, rgba(16, 185, 129, 0.28) 58%, rgba(167, 139, 250, 0.22) 80%, transparent 94%)',
    raysGradient:
      'repeating-linear-gradient(96deg, transparent 0px, rgba(52, 211, 153, 0.13) 40px, rgba(56, 189, 248, 0.1) 66px, transparent 96px)',
  },
  'aurora-prism': {
    skyBase:
      'radial-gradient(ellipse 90% 60% at 50% 0%, rgba(20, 46, 62, 0.52), transparent 70%), linear-gradient(180deg, #030912 0%, #071320 48%, #130b22 100%)',
    ribbonPrimary:
      'linear-gradient(115deg, transparent 10%, rgba(45, 212, 191, 0.32) 30%, rgba(56, 189, 248, 0.24) 54%, rgba(244, 114, 182, 0.28) 76%, transparent 92%)',
    ribbonSecondary:
      'linear-gradient(245deg, transparent 14%, rgba(192, 132, 252, 0.26) 36%, rgba(45, 212, 191, 0.26) 60%, rgba(244, 114, 182, 0.2) 82%, transparent 95%)',
    raysGradient:
      'repeating-linear-gradient(96deg, transparent 0px, rgba(45, 212, 191, 0.13) 42px, rgba(244, 114, 182, 0.1) 70px, transparent 100px)',
  },
  'obsidian-rings': {
    skyBase:
      'radial-gradient(ellipse 90% 60% at 50% 0%, rgba(30, 38, 56, 0.45), transparent 70%), linear-gradient(180deg, #030408 0%, #090c14 50%, #10111a 100%)',
    ribbonPrimary:
      'linear-gradient(115deg, transparent 12%, rgba(56, 189, 248, 0.2) 32%, rgba(251, 191, 36, 0.2) 56%, rgba(129, 140, 248, 0.22) 78%, transparent 92%)',
    ribbonSecondary:
      'linear-gradient(245deg, transparent 16%, rgba(245, 158, 11, 0.16) 38%, rgba(45, 212, 191, 0.18) 62%, rgba(99, 102, 241, 0.18) 82%, transparent 95%)',
    raysGradient:
      'repeating-linear-gradient(96deg, transparent 0px, rgba(56, 189, 248, 0.1) 44px, rgba(251, 191, 36, 0.09) 70px, transparent 102px)',
  },
};

const STARFIELD_PRIMARY = [
  'radial-gradient(1.5px 1.5px at 8% 14%, rgba(255,255,255,0.85), transparent)',
  'radial-gradient(1px 1px at 17% 29%, rgba(224,242,254,0.7), transparent)',
  'radial-gradient(1.5px 1.5px at 26% 11%, rgba(255,255,255,0.9), transparent)',
  'radial-gradient(1px 1px at 34% 42%, rgba(167,243,208,0.65), transparent)',
  'radial-gradient(1.5px 1.5px at 44% 18%, rgba(255,255,255,0.8), transparent)',
  'radial-gradient(1px 1px at 56% 9%, rgba(224,242,254,0.75), transparent)',
  'radial-gradient(1.5px 1.5px at 67% 24%, rgba(255,255,255,0.85), transparent)',
  'radial-gradient(1px 1px at 78% 15%, rgba(196,181,253,0.75), transparent)',
  'radial-gradient(1.5px 1.5px at 88% 31%, rgba(255,255,255,0.85), transparent)',
  'radial-gradient(1px 1px at 93% 12%, rgba(224,242,254,0.7), transparent)',
  'radial-gradient(1px 1px at 14% 62%, rgba(255,255,255,0.55), transparent)',
  'radial-gradient(1.5px 1.5px at 82% 58%, rgba(224,242,254,0.65), transparent)',
].join(', ');

const STARFIELD_SECONDARY = [
  'radial-gradient(1px 1px at 12% 38%, rgba(255,255,255,0.65), transparent)',
  'radial-gradient(1.5px 1.5px at 22% 52%, rgba(167,243,208,0.6), transparent)',
  'radial-gradient(1px 1px at 39% 27%, rgba(255,255,255,0.7), transparent)',
  'radial-gradient(1.5px 1.5px at 52% 35%, rgba(224,242,254,0.75), transparent)',
  'radial-gradient(1px 1px at 63% 47%, rgba(255,255,255,0.55), transparent)',
  'radial-gradient(1.5px 1.5px at 73% 8%, rgba(255,255,255,0.8), transparent)',
  'radial-gradient(1px 1px at 84% 43%, rgba(224,242,254,0.65), transparent)',
  'radial-gradient(1.5px 1.5px at 91% 66%, rgba(255,255,255,0.6), transparent)',
  'radial-gradient(1px 1px at 29% 71%, rgba(196,181,253,0.55), transparent)',
  'radial-gradient(1px 1px at 6% 78%, rgba(255,255,255,0.5), transparent)',
].join(', ');

// Performance note: these layers intentionally avoid CSS `filter: blur()` and
// `mix-blend-mode`. Both force Chrome to re-composite full-screen render surfaces
// every frame (the WebGL canvas above repaints at 60fps+), which halved the frame
// rate on integrated GPUs. Softness comes from gradient stops + wide masks instead.
export const WallpaperBackdrop = memo(function WallpaperBackdrop({
  preset,
  animate = true,
}: WallpaperBackdropProps) {
  const containerClass = `pointer-events-none fixed inset-0 z-0 overflow-hidden transition-all duration-700 ${
    animate ? '' : 'aurora-paused'
  }`;

  if (preset === 'pirate-cove') {
    return (
      <div
        aria-hidden="true"
        data-preset={preset}
        className={containerClass}
        style={{ background: '#7d93bb' }}
      >
        <PirateCoveBackdrop />
      </div>
    );
  }

  const palette = AURORA_PALETTES[preset];

  return (
    <div
      aria-hidden="true"
      data-preset={preset}
      className={containerClass}
      style={{ background: palette.skyBase }}
    >
      {/* Night sky starfield */}
      <div
        className="animate-star-twinkle absolute inset-0"
        style={{ backgroundImage: STARFIELD_PRIMARY }}
      />
      <div
        className="animate-star-twinkle-slow absolute inset-0"
        style={{ backgroundImage: STARFIELD_SECONDARY }}
      />

      {/* Primary drifting northern lights ribbon */}
      <div
        className="animate-aurora-a absolute -top-[18%] -left-[15%] h-[78%] w-[130%] opacity-90"
        style={{
          backgroundImage: palette.ribbonPrimary,
          maskImage: 'radial-gradient(ellipse 75% 68% at 50% 45%, black 12%, transparent 80%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 75% 68% at 50% 45%, black 12%, transparent 80%)',
        }}
      />

      {/* Secondary counter-drifting aurora ribbon */}
      <div
        className="animate-aurora-b absolute -top-[8%] -right-[18%] h-[72%] w-[128%] opacity-80"
        style={{
          backgroundImage: palette.ribbonSecondary,
          maskImage: 'radial-gradient(ellipse 72% 65% at 52% 48%, black 10%, transparent 78%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 72% 65% at 52% 48%, black 10%, transparent 78%)',
        }}
      />

      {/* Soft vertical aurora curtain rays */}
      <div
        className="animate-aurora-rays absolute -top-[10%] -left-[12%] h-[64%] w-[124%]"
        style={{
          backgroundImage: palette.raysGradient,
          maskImage: 'radial-gradient(ellipse 68% 58% at 50% 34%, black 18%, transparent 74%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 68% 58% at 50% 34%, black 18%, transparent 74%)',
        }}
      />
    </div>
  );
});
