import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { PORTAL_APPS } from '../../config/apps';
import { useGlobalShortcuts } from '../../hooks/useGlobalShortcuts';
import { SpotlightModal } from './SpotlightModal';

function ShortcutHarness({
  isSpotlightOpen,
  onToggleSpotlight,
  onCloseSpotlight,
  onCloseTopWindow,
}: {
  isSpotlightOpen: boolean;
  onToggleSpotlight: () => void;
  onCloseSpotlight: () => void;
  onCloseTopWindow: () => void;
}) {
  useGlobalShortcuts({
    isSpotlightOpen,
    onToggleSpotlight,
    onCloseSpotlight,
    onCloseTopWindow,
  });

  return <input aria-label="Other search input" type="text" />;
}

describe('useGlobalShortcuts', () => {
  it('opens Spotlight on Cmd+K, Ctrl+K, and /, but ignores / inside inputs', () => {
    const onToggleSpotlight = vi.fn();
    const onCloseSpotlight = vi.fn();
    const onCloseTopWindow = vi.fn();

    render(
      <ShortcutHarness
        isSpotlightOpen={false}
        onToggleSpotlight={onToggleSpotlight}
        onCloseSpotlight={onCloseSpotlight}
        onCloseTopWindow={onCloseTopWindow}
      />,
    );

    fireEvent.keyDown(window, { key: 'k', metaKey: true });
    fireEvent.keyDown(window, { key: 'k', ctrlKey: true });
    fireEvent.keyDown(window, { key: '/' });
    expect(onToggleSpotlight).toHaveBeenCalledTimes(3);

    const input = screen.getByLabelText('Other search input');
    input.focus();
    fireEvent.keyDown(input, { key: '/' });
    expect(onToggleSpotlight).toHaveBeenCalledTimes(3);

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onCloseTopWindow).toHaveBeenCalledTimes(1);
    expect(onCloseSpotlight).not.toHaveBeenCalled();
  });

  it('closes Spotlight on Escape when Spotlight is open', () => {
    const onToggleSpotlight = vi.fn();
    const onCloseSpotlight = vi.fn();
    const onCloseTopWindow = vi.fn();

    render(
      <ShortcutHarness
        isSpotlightOpen={true}
        onToggleSpotlight={onToggleSpotlight}
        onCloseSpotlight={onCloseSpotlight}
        onCloseTopWindow={onCloseTopWindow}
      />,
    );

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onCloseSpotlight).toHaveBeenCalledTimes(1);
    expect(onCloseTopWindow).not.toHaveBeenCalled();
  });
});

describe('SpotlightModal', () => {
  it('filters apps, cycles selection with ArrowDown/ArrowUp, launches on Enter, and closes on backdrop click', () => {
    const onClose = vi.fn();
    const onLaunchApp = vi.fn();
    const onOpenPreview = vi.fn();

    render(
      <SpotlightModal
        isOpen={true}
        apps={PORTAL_APPS}
        onClose={onClose}
        onLaunchApp={onLaunchApp}
        onOpenPreview={onOpenPreview}
      />,
    );

    const input = screen.getByPlaceholderText(/Search pacharapon\.dev services/i);
    fireEvent.keyDown(input, { key: 'ArrowDown' });
    fireEvent.keyDown(input, { key: 'ArrowDown' });
    fireEvent.keyDown(input, { key: 'ArrowUp' });
    fireEvent.keyDown(input, { key: 'Enter' });

    expect(onLaunchApp).toHaveBeenCalledWith(PORTAL_APPS[1]);
    expect(onClose).toHaveBeenCalledTimes(1);

    fireEvent.change(input, { target: { value: 'snippets' } });
    expect(screen.getByText('UI Snippets')).toBeInTheDocument();
    expect(screen.queryByText('Portfolio Website')).not.toBeInTheDocument();

    fireEvent.click(screen.getByTestId('spotlight-backdrop'));
    expect(onClose).toHaveBeenCalledTimes(2);
  });
});
