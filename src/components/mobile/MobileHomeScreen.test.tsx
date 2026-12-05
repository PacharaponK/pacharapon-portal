import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { PORTAL_APPS } from '../../config/apps';
import { MobileHomeScreen } from './MobileHomeScreen';

describe('MobileHomeScreen', () => {
  it('renders status bar, 3 app icons, launches on 1 tap, and opens/dismisses bottom sheets', () => {
    const onLaunchApp = vi.fn();
    const onUpdatePrefs = vi.fn();
    const onOpenSpotlight = vi.fn();

    render(
      <MobileHomeScreen
        apps={PORTAL_APPS}
        prefs={{
          preset: 'midnight-glass',
          model: 'pirate-farm',
          mouseFollow: true,
          idleFloat: true,
        }}
        webglAvailable={true}
        onLaunchApp={onLaunchApp}
        onUpdatePrefs={onUpdatePrefs}
        onOpenSpotlight={onOpenSpotlight}
      />,
    );

    expect(screen.getByText('pacharapon.dev')).toBeInTheDocument();
    expect(screen.getByTestId('mobile-clock')).toHaveTextContent(/\d{1,2}:\d{2}/);

    fireEvent.click(screen.getByRole('button', { name: /Portfolio/i }));
    expect(onLaunchApp).toHaveBeenCalledWith(PORTAL_APPS[0]);

    // Open Services bottom sheet
    fireEvent.click(screen.getByRole('button', { name: /^Services$/i }));
    expect(screen.getByRole('dialog', { name: /All Services/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Close sheet/i }));
    expect(screen.queryByRole('dialog', { name: /All Services/i })).not.toBeInTheDocument();

    // Open Wallpaper bottom sheet and dismiss via backdrop
    fireEvent.click(screen.getByRole('button', { name: /^Wallpaper$/i }));
    expect(screen.getByRole('dialog', { name: /Wallpaper Settings/i })).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('mobile-sheet-backdrop'));
    expect(screen.queryByRole('dialog', { name: /Wallpaper Settings/i })).not.toBeInTheDocument();

    // Open About bottom sheet
    fireEvent.click(screen.getByRole('button', { name: /^About$/i }));
    expect(screen.getByRole('dialog', { name: /About This Portal/i })).toBeInTheDocument();
  });
});
