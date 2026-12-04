import { describe, expect, it } from 'vitest';
import { filterPortalApps, getAppById, PORTAL_APPS } from './apps';
import {
  computeNormalizedGlbScale,
  WALLPAPER_CONFIG,
  WALLPAPER_PRESETS,
} from './wallpaper';

describe('apps config', () => {
  it('defines the 3 initial portal services with exact URLs and pin flags', () => {
    expect(PORTAL_APPS).toHaveLength(3);
    expect(PORTAL_APPS.map((a) => ({ id: a.id, url: a.url }))).toEqual([
      { id: 'portfolio', url: 'https://pacharapon.dev/' },
      { id: 'ta-coe', url: 'https://ta-coe.pacharapon.dev/' },
      { id: 'ui-snippets', url: 'https://ui-snippets.pacharapon.dev/' },
    ]);
    for (const app of PORTAL_APPS) {
      expect(app.pinnedToDock).toBe(true);
      expect(app.showOnDesktop).toBe(true);
    }
  });

  it('finds apps by id or returns undefined when missing', () => {
    expect(getAppById('ta-coe')?.name).toBe('TA@CoE');
    expect(getAppById('unknown')).toBeUndefined();
  });

  it('filters apps case-insensitively by query and category', () => {
    expect(filterPortalApps(PORTAL_APPS, 'SNIPPETS')).toHaveLength(1);
    expect(filterPortalApps(PORTAL_APPS, 'snippets')[0]?.id).toBe('ui-snippets');
    expect(filterPortalApps(PORTAL_APPS, 'ta-coe.pacharapon.dev')[0]?.id).toBe('ta-coe');
    expect(filterPortalApps(PORTAL_APPS, '', 'Teaching')).toHaveLength(1);
    expect(filterPortalApps(PORTAL_APPS, '', 'Teaching')[0]?.id).toBe('ta-coe');
    expect(filterPortalApps(PORTAL_APPS, 'teaching')).toHaveLength(1);
    expect(filterPortalApps(PORTAL_APPS, '', 'All')).toHaveLength(3);
  });
});

describe('wallpaper config', () => {
  it('sets procedural default config and mouse parallax bounds', () => {
    expect(WALLPAPER_CONFIG.mode).toBe('procedural');
    expect(WALLPAPER_CONFIG.defaultPreset).toBe('midnight-glass');
    expect(WALLPAPER_CONFIG.mouseParallax.enabled).toBe(true);
    expect(WALLPAPER_CONFIG.mouseParallax.maxYawDeg).toBe(14);
    expect(WALLPAPER_CONFIG.mouseParallax.maxPitchDeg).toBe(9);
  });

  it('defines all three wallpaper presets', () => {
    expect(Object.keys(WALLPAPER_PRESETS).sort()).toEqual([
      'aurora-prism',
      'midnight-glass',
      'obsidian-rings',
    ]);
  });

  it('computes normalized GLB scale safely', () => {
    expect(computeNormalizedGlbScale([4, 2, 1], 2.4)).toBeCloseTo(0.6);
    expect(computeNormalizedGlbScale([0, 0, 0], 2.4)).toBe(1);
    expect(computeNormalizedGlbScale([4, 2, 1], 2.4, 1.5)).toBeCloseTo(0.9);
  });
});
