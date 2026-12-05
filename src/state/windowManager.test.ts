import { describe, expect, it } from 'vitest';
import {
  clampWindowPosition,
  getTopVisibleWindow,
  INITIAL_WINDOW_STATE,
  windowManagerReducer,
} from './windowManager';

const DESKTOP_BOUNDS = { width: 1280, height: 800, menuBarHeight: 30, dockHeight: 88 };

describe('clampWindowPosition', () => {
  it('clamps vertical position between menuBarHeight and dock safe limit', () => {
    const tooHigh = clampWindowPosition(200, -50, 440, DESKTOP_BOUNDS);
    expect(tooHigh.y).toBe(30);

    const tooLow = clampWindowPosition(200, 900, 440, DESKTOP_BOUNDS);
    expect(tooLow.y).toBe(800 - 88 - 44);
  });

  it('keeps the title bar horizontally reachable within viewport bounds', () => {
    const tooFarLeft = clampWindowPosition(-500, 100, 440, DESKTOP_BOUNDS);
    expect(tooFarLeft.x).toBeGreaterThanOrEqual(120 - 440);

    const tooFarRight = clampWindowPosition(2000, 100, 440, DESKTOP_BOUNDS);
    expect(tooFarRight.x).toBeLessThanOrEqual(1280 - 120);
  });
});

describe('windowManagerReducer', () => {
  it('opens a new window with ascending zIndex and prevents duplicate instances', () => {
    let state = windowManagerReducer(INITIAL_WINDOW_STATE, {
      type: 'OPEN_WINDOW',
      payload: {
        id: 'app:portfolio',
        kind: 'app-preview',
        title: 'Portfolio Website',
        appId: 'portfolio',
        bounds: DESKTOP_BOUNDS,
      },
    });

    expect(state.windows).toHaveLength(1);
    const firstZ = state.windows[0].zIndex;

    state = windowManagerReducer(state, {
      type: 'OPEN_WINDOW',
      payload: {
        id: 'services',
        kind: 'all-services',
        title: 'All Services',
        bounds: DESKTOP_BOUNDS,
      },
    });

    expect(state.windows).toHaveLength(2);
    expect(getTopVisibleWindow(state)?.id).toBe('services');

    // Minimize first window, then re-open same id -> should restore & focus without duplicating
    state = windowManagerReducer(state, { type: 'MINIMIZE_WINDOW', id: 'app:portfolio' });
    expect(state.windows.find((w) => w.id === 'app:portfolio')?.minimized).toBe(true);

    state = windowManagerReducer(state, {
      type: 'OPEN_WINDOW',
      payload: {
        id: 'app:portfolio',
        kind: 'app-preview',
        title: 'Portfolio Website',
        appId: 'portfolio',
        bounds: DESKTOP_BOUNDS,
      },
    });

    expect(state.windows).toHaveLength(2);
    const reopened = state.windows.find((w) => w.id === 'app:portfolio');
    expect(reopened?.minimized).toBe(false);
    expect(reopened?.zIndex).toBeGreaterThan(firstZ);
    expect(getTopVisibleWindow(state)?.id).toBe('app:portfolio');
  });

  it('supports minimize, restore, expand, move, focus, and close', () => {
    let state = windowManagerReducer(INITIAL_WINDOW_STATE, {
      type: 'OPEN_WINDOW',
      payload: {
        id: 'wallpaper',
        kind: 'wallpaper',
        title: 'Wallpaper Settings',
        bounds: DESKTOP_BOUNDS,
      },
    });

    const initialWidth = state.windows[0].width;
    state = windowManagerReducer(state, {
      type: 'TOGGLE_EXPAND_WINDOW',
      id: 'wallpaper',
      bounds: DESKTOP_BOUNDS,
    });
    expect(state.windows[0].expanded).toBe(true);
    expect(state.windows[0].width).toBeGreaterThan(initialWidth);

    state = windowManagerReducer(state, {
      type: 'MOVE_WINDOW',
      id: 'wallpaper',
      x: 50,
      y: 5,
      bounds: DESKTOP_BOUNDS,
    });
    expect(state.windows[0].y).toBe(30);

    state = windowManagerReducer(state, { type: 'MINIMIZE_WINDOW', id: 'wallpaper' });
    expect(getTopVisibleWindow(state)).toBeUndefined();

    state = windowManagerReducer(state, { type: 'RESTORE_WINDOW', id: 'wallpaper' });
    expect(getTopVisibleWindow(state)?.id).toBe('wallpaper');

    state = windowManagerReducer(state, { type: 'CLOSE_WINDOW', id: 'wallpaper' });
    expect(state.windows).toHaveLength(0);
  });

  it('re-clamps open windows and widths on viewport shrink via CLAMP_ALL_WINDOWS', () => {
    let state = windowManagerReducer(INITIAL_WINDOW_STATE, {
      type: 'OPEN_WINDOW',
      payload: {
        id: 'services',
        kind: 'all-services',
        title: 'All Services',
        bounds: { width: 1440, height: 900, menuBarHeight: 30, dockHeight: 88 },
      },
    });

    state = windowManagerReducer(state, {
      type: 'MOVE_WINDOW',
      id: 'services',
      x: 1200,
      y: 720,
      bounds: { width: 1440, height: 900, menuBarHeight: 30, dockHeight: 88 },
    });

    state = windowManagerReducer(state, {
      type: 'CLAMP_ALL_WINDOWS',
      bounds: { width: 780, height: 560, menuBarHeight: 30, dockHeight: 88 },
    });

    const win = state.windows[0];
    expect(win.x).toBeLessThanOrEqual(780 - 120);
    expect(win.y).toBeLessThanOrEqual(560 - 88 - 44);
    expect(win.y).toBeGreaterThanOrEqual(30);
    expect(win.width).toBeLessThanOrEqual(780 - 32);
  });
});
