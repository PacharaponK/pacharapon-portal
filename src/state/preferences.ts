import {
  WALLPAPER_CONFIG,
  WALLPAPER_MODELS,
  WALLPAPER_PRESETS,
  type WallpaperModelId,
  type WallpaperPresetId,
} from '../config/wallpaper';

export interface UserPreferences {
  preset: WallpaperPresetId;
  model: WallpaperModelId;
  mouseFollow: boolean;
  idleFloat: boolean;
}

export const PREFERENCES_STORAGE_KEY = 'pacharapon-portal:prefs:v1';

export function getDefaultPreferences(reducedMotion: boolean): UserPreferences {
  return {
    preset: WALLPAPER_CONFIG.defaultPreset,
    model: WALLPAPER_CONFIG.defaultModel,
    mouseFollow: reducedMotion ? false : WALLPAPER_CONFIG.mouseParallax.enabled,
    idleFloat: !reducedMotion,
  };
}

function isValidPresetId(value: unknown): value is WallpaperPresetId {
  return typeof value === 'string' && value in WALLPAPER_PRESETS;
}

function isValidModelId(value: unknown): value is WallpaperModelId {
  return typeof value === 'string' && value in WALLPAPER_MODELS;
}

export function loadPreferences(
  storage?: Pick<Storage, 'getItem'> | null,
  reducedMotion = false,
): UserPreferences {
  const defaults = getDefaultPreferences(reducedMotion);
  const store = storage === undefined ? getBrowserStorage() : storage;
  if (!store) {
    return defaults;
  }

  try {
    const raw = store.getItem(PREFERENCES_STORAGE_KEY);
    if (!raw) {
      return defaults;
    }

    const parsed = JSON.parse(raw) as Partial<Record<keyof UserPreferences, unknown>>;
    return {
      preset: isValidPresetId(parsed.preset) ? parsed.preset : defaults.preset,
      model: isValidModelId(parsed.model) ? parsed.model : defaults.model,
      mouseFollow:
        typeof parsed.mouseFollow === 'boolean' ? parsed.mouseFollow : defaults.mouseFollow,
      idleFloat:
        typeof parsed.idleFloat === 'boolean' ? parsed.idleFloat : defaults.idleFloat,
    };
  } catch {
    return defaults;
  }
}

export function savePreferences(
  prefs: UserPreferences,
  storage?: Pick<Storage, 'setItem'> | null,
): void {
  const store = storage === undefined ? getBrowserStorage() : storage;
  if (!store) {
    return;
  }

  try {
    store.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore quota or private-browsing storage errors.
  }
}

function getBrowserStorage(): Storage | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    return null;
  }
}
