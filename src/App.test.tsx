import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from './App';

vi.mock('./components/scene/WallpaperCanvas', () => ({
  default: () => <div data-testid="mock-wallpaper-canvas" />,
}));

describe('App integration fixes', () => {
  afterEach(() => {
    Object.defineProperty(window, 'innerWidth', { value: 1024, configurable: true });
    Object.defineProperty(window, 'innerHeight', { value: 768, configurable: true });
  });

  it('opens the mobile preview bottom sheet when clicking Preview inside Spotlight on mobile', async () => {
    Object.defineProperty(window, 'innerWidth', { value: 390, configurable: true });
    Object.defineProperty(window, 'innerHeight', { value: 844, configurable: true });

    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /^Search$/i }));
    const spotlight = await screen.findByRole('dialog', { name: /Spotlight Quick Launcher/i });
    expect(spotlight).toBeInTheDocument();

    const previewButtons = screen.getAllByRole('button', { name: /^Preview$/i });
    fireEvent.click(previewButtons[0]);

    expect(
      screen.queryByRole('dialog', { name: /Spotlight Quick Launcher/i }),
    ).not.toBeInTheDocument();

    const mobilePreviewSheet = screen.getByRole('dialog', { name: 'Portfolio Website' });
    expect(mobilePreviewSheet).toBeInTheDocument();
    expect(mobilePreviewSheet).toHaveTextContent('https://pacharapon.dev/');
  });
});
