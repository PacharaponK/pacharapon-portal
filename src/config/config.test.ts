import { describe, expect, it } from 'vitest';
import { filterPortalApps, getAppById, PORTAL_APPS } from './apps';
import {
  computeNormalizedGlbScale,
  getWallpaperModel,
  WALLPAPER_CONFIG,
  WALLPAPER_MODELS,
  WALLPAPER_PRESETS,
} from './wallpaper';

describe('apps config', () => {
  it('defines the portal services with exact URLs and pin flags', () => {
    expect(PORTAL_APPS).toHaveLength(4);
    expect(PORTAL_APPS.map((a) => ({ id: a.id, url: a.url }))).toEqual([
      { id: 'portfolio', url: 'https://pacharapon.dev/' },
      { id: 'ta-coe', url: 'https://ta-coe.pacharapon.dev/' },
      { id: 'ui-snippets', url: 'https://ui-snippets.pacharapon.dev/' },
      { id: 'ebbflow', url: 'https://ebbflow.pacharapon.dev/' },
    ]);
    for (const app of PORTAL_APPS) {
      expect(app.pinnedToDock).toBe(true);
      expect(app.showOnDesktop).toBe(true);
    }
  });

  it('finds apps by id or returns undefined when missing', () => {
    expect(getAppById('ta-coe')?.name).toBe('TA@CoE');
    expect(getAppById('ebbflow')?.name).toBe('Ebbflow');
    expect(getAppById('unknown')).toBeUndefined();
  });

  it('filters apps case-insensitively by query and category', () => {
    expect(filterPortalApps(PORTAL_APPS, 'SNIPPETS')).toHaveLength(1);
    expect(filterPortalApps(PORTAL_APPS, 'snippets')[0]?.id).toBe('ui-snippets');
    expect(filterPortalApps(PORTAL_APPS, 'fsrs')[0]?.id).toBe('ebbflow');
    expect(filterPortalApps(PORTAL_APPS, 'ta-coe.pacharapon.dev')[0]?.id).toBe('ta-coe');
    expect(filterPortalApps(PORTAL_APPS, '', 'Teaching')).toHaveLength(1);
    expect(filterPortalApps(PORTAL_APPS, '', 'Teaching')[0]?.id).toBe('ta-coe');
    expect(filterPortalApps(PORTAL_APPS, 'teaching')).toHaveLength(1);
    expect(filterPortalApps(PORTAL_APPS, '', 'All')).toHaveLength(4);
  });
});

describe('wallpaper config', () => {
  it('sets glb wallpaper config with pirate-farm default, model catalog, and mouse parallax bounds', () => {
    expect(WALLPAPER_CONFIG.mode).toBe('glb');
    expect(WALLPAPER_CONFIG.defaultModel).toBe('pirate-farm');
    expect(WALLPAPER_CONFIG.glb?.path).toBe('/models/pirate-farm.glb');
    expect(WALLPAPER_CONFIG.glb?.credit).toEqual({
      title: 'Final Project: Pirate Farm with chonky animal',
      modelUrl:
        'https://sketchfab.com/3d-models/final-project-pirate-farm-with-chonky-animal-9043fd3f9b38433b86f990ec542a80c4',
      author: 'builuiju007',
      licenseName: 'CC Attribution 4.0',
      licenseShortName: 'CC BY 4.0',
      licenseUrl: 'http://creativecommons.org/licenses/by/4.0/',
    });
    expect(Object.keys(WALLPAPER_MODELS).sort()).toEqual([
      'celestial-anime-girl',
      'little-witch-academia',
      'pirate-farm',
    ]);
    expect(getWallpaperModel('little-witch-academia').path).toBe(
      '/models/little-witch-academia.glb',
    );
    expect(getWallpaperModel('celestial-anime-girl').path).toBe(
      '/models/celestial-anime-girl.glb',
    );
    expect(WALLPAPER_CONFIG.defaultPreset).toBe('pirate-cove');
    expect(WALLPAPER_CONFIG.mouseParallax.enabled).toBe(false);
    expect(WALLPAPER_CONFIG.mouseParallax.maxYawDeg).toBe(14);
    expect(WALLPAPER_CONFIG.mouseParallax.maxPitchDeg).toBe(9);
    expect(WALLPAPER_CONFIG.cameraZoom.enabled).toBe(true);
    expect(WALLPAPER_CONFIG.cameraZoom.minZ).toBeLessThan(
      WALLPAPER_CONFIG.cameraZoom.defaultZ,
    );
    expect(WALLPAPER_CONFIG.cameraZoom.defaultZ).toBeLessThan(
      WALLPAPER_CONFIG.cameraZoom.maxZ,
    );
  });

  it('defines all four wallpaper presets', () => {
    expect(Object.keys(WALLPAPER_PRESETS).sort()).toEqual([
      'aurora-prism',
      'midnight-glass',
      'obsidian-rings',
      'pirate-cove',
    ]);
  });

  it('computes normalized GLB scale safely', () => {
    expect(computeNormalizedGlbScale([4, 2, 1], 2.4)).toBeCloseTo(0.6);
    expect(computeNormalizedGlbScale([0, 0, 0], 2.4)).toBe(1);
    expect(computeNormalizedGlbScale([4, 2, 1], 2.4, 1.5)).toBeCloseTo(0.9);
  });
});
