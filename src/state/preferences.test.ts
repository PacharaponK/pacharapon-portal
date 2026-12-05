import { describe, expect, it } from 'vitest';
import {
  getDefaultPreferences,
  loadPreferences,
  PREFERENCES_STORAGE_KEY,
  savePreferences,
} from './preferences';

describe('preferences persistence', () => {
  it('respects reducedMotion flag in default preferences', () => {
    expect(getDefaultPreferences(false)).toEqual({
      preset: 'midnight-glass',
      model: 'pirate-farm',
      mouseFollow: true,
      idleFloat: true,
    });

    expect(getDefaultPreferences(true)).toEqual({
      preset: 'midnight-glass',
      model: 'pirate-farm',
      mouseFollow: false,
      idleFloat: false,
    });
  });

  it('loads valid stored preferences and ignores invalid preset or model ids', () => {
    const validStorage = {
      getItem: (key: string) =>
        key === PREFERENCES_STORAGE_KEY
          ? JSON.stringify({
              preset: 'aurora-prism',
              model: 'little-witch-academia',
              mouseFollow: false,
              idleFloat: true,
            })
          : null,
    };

    expect(loadPreferences(validStorage, false)).toEqual({
      preset: 'aurora-prism',
      model: 'little-witch-academia',
      mouseFollow: false,
      idleFloat: true,
    });

    const invalidPresetStorage = {
      getItem: () =>
        JSON.stringify({
          preset: 'invalid-preset',
          model: 'invalid-model',
          mouseFollow: 'yes',
        }),
    };

    expect(loadPreferences(invalidPresetStorage, false)).toEqual({
      preset: 'midnight-glass',
      model: 'pirate-farm',
      mouseFollow: true,
      idleFloat: true,
    });
  });

  it('falls back safely on corrupt JSON or throwing storage', () => {
    const corruptStorage = { getItem: () => '{broken-json' };
    expect(loadPreferences(corruptStorage, false)).toEqual(getDefaultPreferences(false));

    const throwingGetStorage = {
      getItem: () => {
        throw new Error('SecurityError');
      },
    };
    expect(loadPreferences(throwingGetStorage, true)).toEqual(getDefaultPreferences(true));

    const throwingSetStorage = {
      setItem: () => {
        throw new Error('QuotaExceededError');
      },
    };
    expect(() =>
      savePreferences(getDefaultPreferences(false), throwingSetStorage),
    ).not.toThrow();
  });
});
