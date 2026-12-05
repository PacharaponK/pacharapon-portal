import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { usePointerParallax } from '../../hooks/usePointerParallax';
import { SceneErrorBoundary } from './SceneErrorBoundary';
import { WallpaperBackdrop } from './WallpaperBackdrop';

function ThrowingScene(): never {
  throw new Error('WebGL context lost');
}

function PointerProbe({ enabled }: { enabled: boolean }) {
  const pointerRef = usePointerParallax(enabled);
  return (
    <button
      type="button"
      onClick={() => {
        const el = document.getElementById('probe-output');
        if (el) {
          el.textContent = `${pointerRef.current.x.toFixed(2)},${pointerRef.current.y.toFixed(2)}`;
        }
      }}
    >
      Read
      <span id="probe-output" />
    </button>
  );
}

describe('SceneErrorBoundary', () => {
  it('renders healthy children and catches errors gracefully', () => {
    const onError = vi.fn();
    render(
      <SceneErrorBoundary onError={onError}>
        <div data-testid="healthy">3D Canvas Ready</div>
      </SceneErrorBoundary>,
    );
    expect(screen.getByTestId('healthy')).toBeInTheDocument();

    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    render(
      <SceneErrorBoundary
        onError={onError}
        fallback={<div data-testid="fallback">Backdrop Only</div>}
      >
        <ThrowingScene />
      </SceneErrorBoundary>,
    );

    expect(screen.getByTestId('fallback')).toBeInTheDocument();
    expect(onError).toHaveBeenCalledTimes(1);
    consoleSpy.mockRestore();
  });
});

describe('WallpaperBackdrop', () => {
  it('renders with preset attribute and aria-hidden for all presets', () => {
    const { rerender, container } = render(<WallpaperBackdrop preset="midnight-glass" />);
    const el = container.firstElementChild as HTMLElement;
    expect(el).toHaveAttribute('data-preset', 'midnight-glass');
    expect(el).toHaveAttribute('aria-hidden', 'true');

    rerender(<WallpaperBackdrop preset="aurora-prism" />);
    expect(el).toHaveAttribute('data-preset', 'aurora-prism');

    rerender(<WallpaperBackdrop preset="obsidian-rings" />);
    expect(el).toHaveAttribute('data-preset', 'obsidian-rings');

    rerender(<WallpaperBackdrop preset="pirate-cove" />);
    expect(el).toHaveAttribute('data-preset', 'pirate-cove');
  });
});

describe('usePointerParallax', () => {
  it('tracks normalized pointer coordinates in [-1, 1] and resets when disabled', () => {
    Object.defineProperty(window, 'innerWidth', { value: 1000, configurable: true });
    Object.defineProperty(window, 'innerHeight', { value: 800, configurable: true });

    const { rerender } = render(<PointerProbe enabled={true} />);
    fireEvent.pointerMove(window, { clientX: 1000, clientY: 0 });
    fireEvent.click(screen.getByRole('button'));
    expect(document.getElementById('probe-output')?.textContent).toBe('1.00,-1.00');

    rerender(<PointerProbe enabled={false} />);
    fireEvent.click(screen.getByRole('button'));
    expect(document.getElementById('probe-output')?.textContent).toBe('0.00,0.00');
  });
});
