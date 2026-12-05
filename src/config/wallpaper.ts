export type WallpaperPresetId =
  | 'pirate-cove'
  | 'midnight-glass'
  | 'aurora-prism'
  | 'obsidian-rings';

export type WallpaperModelId =
  | 'pirate-farm'
  | 'little-witch-academia'
  | 'celestial-anime-girl';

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

export interface WallpaperModelCredit {
  title: string;
  modelUrl: string;
  author: string;
  licenseName: string;
  licenseShortName: string;
  licenseUrl: string;
}

export interface WallpaperModelCameraConfig {
  defaultZ: number;
  minZ: number;
  maxZ: number;
  targetYRange: [number, number];
  lookAtYRange: [number, number];
}

export interface WallpaperModelMeta {
  id: WallpaperModelId;
  label: string;
  subtitle: string;
  badge: string;
  path: string;
  scale?: number;
  position?: [number, number, number];
  rotationOffset?: [number, number, number];
  cameraZoom: WallpaperModelCameraConfig;
  credit: WallpaperModelCredit;
}

export interface WallpaperConfig {
  mode: 'procedural' | 'glb';
  defaultPreset: WallpaperPresetId;
  defaultModel: WallpaperModelId;
  glb?: {
    path: string;
    scale?: number;
    position?: [number, number, number];
    rotationOffset?: [number, number, number];
    credit?: WallpaperModelCredit;
  };
  mouseParallax: {
    enabled: boolean;
    maxYawDeg: number;
    maxPitchDeg: number;
    damping: number;
  };
  cameraZoom: {
    enabled: boolean;
    defaultZ: number;
    minZ: number;
    maxZ: number;
    stepMultiplier: number;
  };
}

export const WALLPAPER_PRESETS: Record<WallpaperPresetId, WallpaperPresetMeta> = {
  'pirate-cove': {
    id: 'pirate-cove',
    label: 'Pirate Cove',
    subtitle: 'Warm late-afternoon sky over a teal tropical sea',
    backdropGradient:
      'linear-gradient(180deg, #3f6fa3 0%, #7d93bb 34%, #c8b1b9 56%, #f6d5ad 70%, #559b9f 71%, #225f72 100%)',
    swatchColors: ['#7D93BB', '#F6D5AD'],
    coreColor: '#7DD3FC',
    emissiveColor: '#0369A1',
    ringColor: '#FEF08A',
    accentLightColor: '#38BDF8',
  },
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

export const WALLPAPER_MODELS: Record<WallpaperModelId, WallpaperModelMeta> = {
  'pirate-farm': {
    id: 'pirate-farm',
    label: 'Pirate Farm',
    subtitle: 'Floating chonky-animal pirate island diorama',
    badge: 'Diorama',
    path: '/models/pirate-farm.glb',
    scale: 0.95,
    position: [0, 0.08, 0],
    rotationOffset: [0, 0, 0],
    cameraZoom: {
      defaultZ: 2.9,
      minZ: 2.2,
      maxZ: 7.4,
      targetYRange: [0.32, 0.04],
      lookAtYRange: [0.12, 0.0],
    },
    credit: {
      title: 'Final Project: Pirate Farm with chonky animal',
      modelUrl:
        'https://sketchfab.com/3d-models/final-project-pirate-farm-with-chonky-animal-9043fd3f9b38433b86f990ec542a80c4',
      author: 'builuiju007',
      licenseName: 'CC Attribution 4.0',
      licenseShortName: 'CC BY 4.0',
      licenseUrl: 'http://creativecommons.org/licenses/by/4.0/',
    },
  },
  'little-witch-academia': {
    id: 'little-witch-academia',
    label: 'Little Witch Academia',
    subtitle: 'Cel-shaded Akko witch character',
    badge: 'Toon',
    path: '/models/little-witch-academia.glb',
    scale: 0.95,
    position: [0, -0.26, 0],
    rotationOffset: [0, -Math.PI / 2, 0],
    cameraZoom: {
      defaultZ: 1.85,
      minZ: 1.45,
      maxZ: 5.6,
      targetYRange: [0.58, 0.04],
      lookAtYRange: [0.52, 0.0],
    },
    credit: {
      title: 'Little Witch Academia',
      modelUrl:
        'https://sketchfab.com/3d-models/little-witch-academia-52d2cafc27c1440c987764294a89d2eb',
      author: 'qnaman',
      licenseName: 'CC Attribution 4.0',
      licenseShortName: 'CC BY 4.0',
      licenseUrl: 'http://creativecommons.org/licenses/by/4.0/',
    },
  },
  'celestial-anime-girl': {
    id: 'celestial-anime-girl',
    label: 'Celestial Anime Girl',
    subtitle: 'Rigged character with head tracking & cloth motion',
    badge: 'Rigged',
    path: '/models/celestial-anime-girl.glb',
    scale: 0.95,
    position: [0, -0.26, 0],
    rotationOffset: [0, 0, 0],
    cameraZoom: {
      defaultZ: 1.85,
      minZ: 1.45,
      maxZ: 5.6,
      targetYRange: [0.58, 0.04],
      lookAtYRange: [0.52, 0.0],
    },
    credit: {
      title: 'Celestial Anime Girl',
      modelUrl: 'https://skfb.ly/pQSDD',
      author: 'french-cookie',
      licenseName: 'CC Attribution-NonCommercial-ShareAlike 4.0',
      licenseShortName: 'CC BY-NC-SA 4.0',
      licenseUrl: 'http://creativecommons.org/licenses/by-nc-sa/4.0/',
    },
  },
};

const DEFAULT_MODEL = WALLPAPER_MODELS['pirate-farm'];

export const WALLPAPER_CONFIG: WallpaperConfig = {
  mode: 'glb',
  defaultPreset: 'pirate-cove',
  defaultModel: DEFAULT_MODEL.id,
  glb: {
    path: DEFAULT_MODEL.path,
    scale: DEFAULT_MODEL.scale,
    position: DEFAULT_MODEL.position,
    rotationOffset: DEFAULT_MODEL.rotationOffset,
    credit: DEFAULT_MODEL.credit,
  },
  mouseParallax: {
    /** Default for the Mouse Follow preference (users can turn it on in Wallpaper Settings). */
    enabled: false,
    maxYawDeg: 14,
    maxPitchDeg: 9,
    damping: 4.5,
  },
  cameraZoom: {
    enabled: true,
    defaultZ: DEFAULT_MODEL.cameraZoom.defaultZ,
    minZ: DEFAULT_MODEL.cameraZoom.minZ,
    maxZ: DEFAULT_MODEL.cameraZoom.maxZ,
    stepMultiplier: 0.0025,
  },
};

export function getWallpaperModel(id: WallpaperModelId): WallpaperModelMeta {
  return WALLPAPER_MODELS[id] ?? WALLPAPER_MODELS[WALLPAPER_CONFIG.defaultModel];
}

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
