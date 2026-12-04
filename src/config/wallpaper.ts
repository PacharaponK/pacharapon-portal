export type WallpaperPresetId = 'midnight-glass' | 'aurora-prism' | 'obsidian-rings';

export interface WallpaperPresetMeta {
  id: WallpaperPresetId;
  label: string;
  subtitle: string;
  backdropGradient: string;
  swatchColors: [string, string];
  coreColor: string;
  emissiveColor: string;
  ringColor: string;
  accentLightColor: string;
}

export interface WallpaperConfig {
  mode: 'procedural' | 'glb';
  defaultPreset: WallpaperPresetId;
  glb?: {
    path: string;
    scale?: number;
    position?: [number, number, number];
    rotationOffset?: [number, number, number];
  };
  mouseParallax: {
    enabled: boolean;
    maxYawDeg: number;
    maxPitchDeg: number;
    damping: number;
  };
}

export const WALLPAPER_PRESETS: Record<WallpaperPresetId, WallpaperPresetMeta> = {
  'midnight-glass': {
    id: 'midnight-glass',
    label: 'Midnight Glass',
    subtitle: 'Deep cobalt glass prism with cool cyan highlights',
    backdropGradient:
      'radial-gradient(circle at 22% 22%, rgba(56, 189, 248, 0.24), transparent 48%), radial-gradient(circle at 78% 72%, rgba(99, 102, 241, 0.28), transparent 52%), linear-gradient(145deg, #050814 0%, #0b132b 52%, #111827 100%)',
    swatchColors: ['#38BDF8', '#6366F1'],
    coreColor: '#60A5FA',
    emissiveColor: '#1E3A8A',
    ringColor: '#93C5FD',
    accentLightColor: '#38BDF8',
  },
  'aurora-prism': {
    id: 'aurora-prism',
    label: 'Aurora Prism',
    subtitle: 'Teal-to-magenta iridescent crystal in polar light',
    backdropGradient:
      'radial-gradient(circle at 25% 28%, rgba(45, 212, 191, 0.24), transparent 46%), radial-gradient(circle at 76% 68%, rgba(244, 114, 182, 0.24), transparent 50%), linear-gradient(145deg, #041016 0%, #0d1b2a 50%, #1a102b 100%)',
    swatchColors: ['#2DD4BF', '#F472B6'],
    coreColor: '#5EEAD4',
    emissiveColor: '#134E4A',
    ringColor: '#F472B6',
    accentLightColor: '#2DD4BF',
  },
  'obsidian-rings': {
    id: 'obsidian-rings',
    label: 'Obsidian Rings',
    subtitle: 'Smoked obsidian core framed by warm amber-gold rings',
    backdropGradient:
      'radial-gradient(circle at 28% 25%, rgba(251, 191, 36, 0.16), transparent 46%), radial-gradient(circle at 75% 75%, rgba(148, 163, 184, 0.16), transparent 52%), linear-gradient(145deg, #050507 0%, #0f1117 52%, #18181b 100%)',
    swatchColors: ['#F59E0B', '#94A3B8'],
    coreColor: '#CBD5E1',
    emissiveColor: '#1E293B',
    ringColor: '#FBBF24',
    accentLightColor: '#F59E0B',
  },
};

export const WALLPAPER_CONFIG: WallpaperConfig = {
  mode: 'procedural',
  defaultPreset: 'midnight-glass',
  glb: {
    path: '/models/centerpiece.glb',
    scale: 1,
    position: [0, 0, 0],
    rotationOffset: [0, 0, 0],
  },
  mouseParallax: {
    enabled: true,
    maxYawDeg: 14,
    maxPitchDeg: 9,
    damping: 4.5,
  },
};

export function computeNormalizedGlbScale(
  size: [number, number, number],
  targetExtent = 2.4,
  overrideScale?: number,
): number {
  const maxDimension = Math.max(size[0], size[1], size[2]);
  if (!Number.isFinite(maxDimension) || maxDimension <= 0) {
    return overrideScale ?? 1;
  }

  const baseScale = targetExtent / maxDimension;
  return overrideScale !== undefined ? baseScale * overrideScale : baseScale;
}
