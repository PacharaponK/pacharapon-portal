import { act, render, renderHook, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BOOT_TIMING, useBootSequence } from '../../hooks/useBootSequence';
import { BootScreen } from './BootScreen';

describe('BootScreen', () => {
  afterEach(() => {
    document.getElementById('boot-static')?.remove();
  });

  it('renders a progressbar with the current progress and phase', () => {
    render(<BootScreen phase="booting" progress={37.4} />);

    const bar = screen.getByRole('progressbar', { name: /Starting up/i });
    expect(bar).toHaveAttribute('aria-valuenow', '37');
    expect(bar).toHaveAttribute('data-phase', 'booting');
  });

  it('removes the static pre-JS boot screen on mount', () => {
    const placeholder = document.createElement('div');
    placeholder.id = 'boot-static';
    document.body.appendChild(placeholder);

    render(<BootScreen phase="booting" progress={12} />);

    expect(document.getElementById('boot-static')).toBeNull();
  });
});

describe('useBootSequence', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    window.sessionStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('waits for the scene, then completes, reveals and finishes', () => {
    const { result, rerender } = renderHook((props) => useBootSequence(props), {
      initialProps: { sceneProgress: 0, sceneReady: false },
    });

    expect(result.current.phase).toBe('booting');
    expect(result.current.progress).toBe(BOOT_TIMING.initialProgress);

    rerender({ sceneProgress: 50, sceneReady: false });
    expect(result.current.progress).toBeGreaterThan(BOOT_TIMING.initialProgress);

    act(() => {
      vi.advanceTimersByTime(BOOT_TIMING.minDurationMs);
    });
    expect(result.current.phase).toBe('booting');

    rerender({ sceneProgress: 100, sceneReady: true });
    expect(result.current.phase).toBe('completing');
    expect(result.current.progress).toBe(100);

    act(() => {
      vi.advanceTimersByTime(BOOT_TIMING.completeMs);
    });
    expect(result.current.phase).toBe('revealing');

    act(() => {
      vi.advanceTimersByTime(BOOT_TIMING.revealMs);
    });
    expect(result.current.phase).toBe('done');
    expect(window.sessionStorage.getItem('portal:booted')).toBe('1');
  });

  it('never moves progress backwards', () => {
    const { result, rerender } = renderHook((props) => useBootSequence(props), {
      initialProps: { sceneProgress: 80, sceneReady: false },
    });
    const high = result.current.progress;

    rerender({ sceneProgress: 10, sceneReady: false });
    expect(result.current.progress).toBeGreaterThanOrEqual(high);
  });

  it('gives up waiting after the max duration so the desktop always appears', () => {
    const { result } = renderHook(() =>
      useBootSequence({ sceneProgress: 0, sceneReady: false }),
    );

    act(() => {
      vi.advanceTimersByTime(BOOT_TIMING.maxDurationMs);
    });
    expect(result.current.phase).toBe('completing');
  });
});
