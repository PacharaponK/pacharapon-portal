import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { PORTAL_APPS } from '../../config/apps';
import { AppIcon } from '../icons/AppIcon';
import { AboutPortalContent } from './AboutPortalContent';
import { AllServicesContent } from './AllServicesContent';
import { AppPreviewContent } from './AppPreviewContent';
import { WallpaperSettingsContent } from './WallpaperSettingsContent';

describe('AppIcon', () => {
  it('renders custom squircle SVGs for portal apps and an initial fallback for unknown keys', () => {
    const { container: c1 } = render(
      <AppIcon icon="portfolio" name="Portfolio Website" accentColor="#38BDF8" />,
    );
    expect(c1.querySelector('svg')).toHaveAttribute('data-icon', 'portfolio');

    const { container: c2 } = render(
      <AppIcon icon="ta-coe" name="TA@CoE" accentColor="#818CF8" />,
    );
    expect(c2.querySelector('svg')).toHaveAttribute('data-icon', 'ta-coe');

    const { container: c3 } = render(
      <AppIcon icon="ui-snippets" name="UI Snippets" accentColor="#F472B6" />,
    );
    expect(c3.querySelector('svg')).toHaveAttribute('data-icon', 'ui-snippets');

    const { container: c4 } = render(
      <AppIcon icon="ebbflow" name="Ebbflow" accentColor="#1B4D7A" />,
    );
    expect(c4.querySelector('svg')).toHaveAttribute('data-icon', 'ebbflow');

    render(<AppIcon icon="notes-app" name="Dev Notes" accentColor="#34D399" />);
    expect(screen.getByText('D')).toBeInTheDocument();
  });
});

describe('AppPreviewContent', () => {
  it('displays app details, launches website, and copies URL with feedback', async () => {
    const app = PORTAL_APPS[0];
    const onLaunch = vi.fn();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    render(<AppPreviewContent app={app} onLaunch={onLaunch} />);

    expect(screen.getByText(app.name)).toBeInTheDocument();
    expect(screen.getByText(app.category)).toBeInTheDocument();
    expect(screen.getByText(app.url)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Open Website/i }));
    expect(onLaunch).toHaveBeenCalledWith(app);

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Copy URL/i }));
    });
    expect(writeText).toHaveBeenCalledWith(app.url);
    expect(screen.getByText(/Copied/i)).toBeInTheDocument();
  });
});

describe('AllServicesContent', () => {
  it('filters by query and category chips, and triggers Open and Info actions', () => {
    const onLaunch = vi.fn();
    const onOpenInfo = vi.fn();

    render(
      <AllServicesContent
        apps={PORTAL_APPS}
        onLaunch={onLaunch}
        onOpenInfo={onOpenInfo}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Teaching' }));
    expect(screen.getByText('TA@CoE')).toBeInTheDocument();
    expect(screen.queryByText('UI Snippets')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'All' }));
    fireEvent.change(screen.getByPlaceholderText(/Search services/i), {
      target: { value: 'snippets' },
    });
    expect(screen.getByText('UI Snippets')).toBeInTheDocument();
    expect(screen.queryByText('TA@CoE')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Open/i }));
    expect(onLaunch).toHaveBeenCalledWith(PORTAL_APPS[2]);

    fireEvent.click(screen.getByRole('button', { name: /Info/i }));
    expect(onOpenInfo).toHaveBeenCalledWith(PORTAL_APPS[2]);
  });
});

describe('WallpaperSettingsContent', () => {
  it('renders models, presets, updates preferences, and warns when WebGL is off', () => {
    const onUpdatePrefs = vi.fn();
    render(
      <WallpaperSettingsContent
        prefs={{
          preset: 'pirate-cove',
          model: 'pirate-farm',
          mouseFollow: true,
          idleFloat: true,
        }}
        webglAvailable={false}
        onUpdatePrefs={onUpdatePrefs}
      />,
    );

    expect(screen.getByText('Pirate Farm')).toBeInTheDocument();
    expect(screen.getByText('Little Witch Academia')).toBeInTheDocument();
    expect(screen.getByText('Celestial Anime Girl')).toBeInTheDocument();
    expect(screen.getByText('Pirate Cove')).toBeInTheDocument();
    expect(screen.getByText('Midnight Glass')).toBeInTheDocument();
    expect(screen.getByText('Aurora Prism')).toBeInTheDocument();
    expect(screen.getByText('Obsidian Rings')).toBeInTheDocument();
    expect(screen.getByText(/WebGL/i)).toBeInTheDocument();
    expect(screen.queryByText(/Active 3D Source/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/public\/models\//i)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Little Witch Academia/i }));
    expect(onUpdatePrefs).toHaveBeenCalledWith({ model: 'little-witch-academia' });

    fireEvent.click(screen.getByRole('button', { name: /Aurora Prism/i }));
    expect(onUpdatePrefs).toHaveBeenCalledWith({ preset: 'aurora-prism' });

    fireEvent.click(screen.getByRole('switch', { name: /Mouse Follow/i }));
    expect(onUpdatePrefs).toHaveBeenCalledWith({ mouseFollow: false });

    fireEvent.click(screen.getByRole('switch', { name: /Idle Float/i }));
    expect(onUpdatePrefs).toHaveBeenCalledWith({ idleFloat: false });
  });
});

describe('AboutPortalContent', () => {
  it('renders portal title, service count, and shortcut hints', () => {
    render(<AboutPortalContent appCount={3} wallpaperMode="procedural" />);
    expect(screen.getByText(/pacharapon\.dev Portal/i)).toBeInTheDocument();
    expect(screen.getByText(/3 services/i)).toBeInTheDocument();
    expect(screen.getByText('⌘K')).toBeInTheDocument();
    expect(screen.getByText('Esc')).toBeInTheDocument();
  });

  it('renders 3D model attribution card when wallpaperMode is glb', () => {
    render(<AboutPortalContent appCount={3} wallpaperMode="glb" />);
    expect(screen.getByText(/3D Model Attribution/i)).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /Final Project: Pirate Farm with chonky animal/ }),
    ).toHaveAttribute(
      'href',
      'https://sketchfab.com/3d-models/final-project-pirate-farm-with-chonky-animal-9043fd3f9b38433b86f990ec542a80c4',
    );
    expect(screen.getByText(/builuiju007/)).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /CC Attribution 4\.0/i }),
    ).toHaveAttribute('href', 'http://creativecommons.org/licenses/by/4.0/');
  });
});
