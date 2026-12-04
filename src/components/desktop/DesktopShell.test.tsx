import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { PORTAL_APPS } from '../../config/apps';
import type { WindowRecord } from '../../state/windowManager';
import { DesktopIcons } from './DesktopIcons';
import { Dock } from './Dock';
import { MacWindow } from './MacWindow';
import { MenuBar } from './MenuBar';

const BOUNDS = { width: 1280, height: 800, menuBarHeight: 30, dockHeight: 88 };

describe('MenuBar', () => {
  it('triggers menu bar actions and displays the clock', () => {
    const onOpenAbout = vi.fn();
    const onOpenServices = vi.fn();
    const onOpenWallpaper = vi.fn();
    const onOpenSpotlight = vi.fn();
    const onToggleMotion = vi.fn();

    render(
      <MenuBar
        onOpenAbout={onOpenAbout}
        onOpenServices={onOpenServices}
        onOpenWallpaper={onOpenWallpaper}
        onOpenSpotlight={onOpenSpotlight}
        motionEnabled={true}
        onToggleMotion={onToggleMotion}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: /pacharapon\.dev/i }));
    expect(onOpenAbout).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: /Services/i }));
    expect(onOpenServices).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: /Wallpaper/i }));
    expect(onOpenWallpaper).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: /Spotlight/i }));
    expect(onOpenSpotlight).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: /Motion/i }));
    expect(onToggleMotion).toHaveBeenCalledTimes(1);

    expect(screen.getByTestId('menubar-clock')).toHaveTextContent(/\d{1,2}:\d{2}/);
  });
});

describe('DesktopIcons', () => {
  it('handles single-click preview, double-click direct launch, and Enter key', () => {
    const onSelectApp = vi.fn();
    const onOpenPreview = vi.fn();
    const onLaunchApp = vi.fn();

    render(
      <DesktopIcons
        apps={PORTAL_APPS}
        selectedAppId={null}
        onSelectApp={onSelectApp}
        onOpenPreview={onOpenPreview}
        onLaunchApp={onLaunchApp}
      />,
    );

    const portfolioIcon = screen.getByRole('button', { name: /Portfolio/i });
    fireEvent.click(portfolioIcon);
    expect(onSelectApp).toHaveBeenCalledWith('portfolio');
    expect(onOpenPreview).toHaveBeenCalledWith(PORTAL_APPS[0]);

    fireEvent.doubleClick(portfolioIcon);
    expect(onLaunchApp).toHaveBeenCalledWith(PORTAL_APPS[0]);

    const taIcon = screen.getByRole('button', { name: /TA@CoE/i });
    fireEvent.keyDown(taIcon, { key: 'Enter' });
    expect(onOpenPreview).toHaveBeenCalledWith(PORTAL_APPS[1]);
  });
});

describe('Dock', () => {
  it('launches pinned apps in 1 click, opens utilities, and restores minimized windows', () => {
    const onLaunchApp = vi.fn();
    const onOpenServices = vi.fn();
    const onOpenWallpaper = vi.fn();
    const onRestoreWindow = vi.fn();

    const windows: WindowRecord[] = [
      {
        id: 'app:portfolio',
        kind: 'app-preview',
        title: 'Portfolio Website',
        appId: 'portfolio',
        x: 120,
        y: 100,
        width: 420,
        expanded: false,
        minimized: true,
        zIndex: 11,
      },
      {
        id: 'services',
        kind: 'all-services',
        title: 'All Services',
        x: 160,
        y: 120,
        width: 580,
        expanded: false,
        minimized: false,
        zIndex: 12,
      },
    ];

    render(
      <Dock
        apps={PORTAL_APPS}
        windows={windows}
        onLaunchApp={onLaunchApp}
        onOpenServices={onOpenServices}
        onOpenWallpaper={onOpenWallpaper}
        onRestoreWindow={onRestoreWindow}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: /Launch Portfolio Website/i }));
    expect(onLaunchApp).toHaveBeenCalledWith(PORTAL_APPS[0]);

    fireEvent.click(screen.getByRole('button', { name: /All Services/i }));
    expect(onOpenServices).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: /Wallpaper Settings/i }));
    expect(onOpenWallpaper).toHaveBeenCalledTimes(1);

    expect(screen.getByTestId('dock-dot-services')).toBeInTheDocument();

    const restoreBtn = screen.getByRole('button', { name: /Restore Portfolio Website/i });
    fireEvent.click(restoreBtn);
    expect(onRestoreWindow).toHaveBeenCalledWith('app:portfolio');
  });
});

describe('MacWindow', () => {
  const baseWindow: WindowRecord = {
    id: 'app:portfolio',
    kind: 'app-preview',
    title: 'Portfolio Website',
    appId: 'portfolio',
    x: 120,
    y: 90,
    width: 420,
    expanded: false,
    minimized: false,
    zIndex: 15,
  };

  it('wires traffic light controls, focuses on pointer down, and hides when minimized', () => {
    const onFocus = vi.fn();
    const onClose = vi.fn();
    const onMinimize = vi.fn();
    const onToggleExpand = vi.fn();
    const onMove = vi.fn();

    const { rerender } = render(
      <MacWindow
        windowRecord={baseWindow}
        isFocused={true}
        bounds={BOUNDS}
        onFocus={onFocus}
        onClose={onClose}
        onMinimize={onMinimize}
        onToggleExpand={onToggleExpand}
        onMove={onMove}
      >
        <div>Window Body</div>
      </MacWindow>,
    );

    const dialog = screen.getByRole('dialog', { name: 'Portfolio Website' });
    fireEvent.pointerDown(dialog);
    expect(onFocus).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: /Close window/i }));
    expect(onClose).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: /Minimize window/i }));
    expect(onMinimize).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: /Expand window/i }));
    expect(onToggleExpand).toHaveBeenCalledTimes(1);

    rerender(
      <MacWindow
        windowRecord={{ ...baseWindow, minimized: true }}
        isFocused={false}
        bounds={BOUNDS}
        onFocus={onFocus}
        onClose={onClose}
        onMinimize={onMinimize}
        onToggleExpand={onToggleExpand}
        onMove={onMove}
      >
        <div>Window Body</div>
      </MacWindow>,
    );

    expect(screen.queryByRole('dialog', { name: 'Portfolio Website' })).not.toBeInTheDocument();
  });
});
