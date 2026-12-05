import { useState } from 'react';
import type { PortalApp } from '../../config/apps';
import { getWallpaperModel, WALLPAPER_CONFIG } from '../../config/wallpaper';
import { useClock } from '../../hooks/useClock';
import type { UserPreferences } from '../../state/preferences';
import { AppIcon } from '../icons/AppIcon';
import { ModelCredit } from '../scene/ModelCredit';
import { AboutPortalContent } from '../windows/AboutPortalContent';
import { AllServicesContent } from '../windows/AllServicesContent';
import { AppPreviewContent } from '../windows/AppPreviewContent';
import { WallpaperSettingsContent } from '../windows/WallpaperSettingsContent';

export type MobileSheetState =
  | { kind: 'services' }
  | { kind: 'wallpaper' }
  | { kind: 'about' }
  | { kind: 'preview'; app: PortalApp }
  | null;

interface MobileHomeScreenProps {
  apps: readonly PortalApp[];
  prefs: UserPreferences;
  webglAvailable: boolean;
  onLaunchApp: (app: PortalApp) => void;
  onUpdatePrefs: (patch: Partial<UserPreferences>) => void;
  onOpenSpotlight: () => void;
  activeSheet?: MobileSheetState;
  onChangeSheet?: (sheet: MobileSheetState) => void;
}

export function MobileHomeScreen({
  apps,
  prefs,
  webglAvailable,
  onLaunchApp,
  onUpdatePrefs,
  onOpenSpotlight,
  activeSheet,
  onChangeSheet,
}: MobileHomeScreenProps) {
  const { statusBarTime } = useClock();
  const [internalSheet, setInternalSheet] = useState<MobileSheetState>(null);
  const sheet = activeSheet !== undefined ? activeSheet : internalSheet;
  const setSheet = onChangeSheet ?? setInternalSheet;
  const activeModel = getWallpaperModel(prefs.model);

  const sheetTitle =
    sheet?.kind === 'services'
      ? 'All Services'
      : sheet?.kind === 'wallpaper'
        ? 'Wallpaper Settings'
        : sheet?.kind === 'about'
          ? 'About This Portal'
          : sheet?.kind === 'preview'
            ? sheet.app.name
            : '';

  return (
    <div className="mac-mobile-home relative z-20 flex h-[100dvh] flex-col justify-between overflow-hidden px-5 pt-3 pb-5 select-none">
      {/* Compact iOS-style status bar */}
      <header className="flex items-center justify-between text-xs font-medium text-white/95 drop-shadow-[0_1px_2px_rgba(0,0,0,0.35)]">
        <span className="font-semibold tracking-tight">pacharapon.dev</span>
        <div className="flex items-center gap-2.5">
          <span data-testid="mobile-clock" className="tabular-nums text-white/85">
            {statusBarTime}
          </span>
          <button
            type="button"
            onClick={() => setSheet({ kind: 'about' })}
            className="rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-[11px] text-white/90 backdrop-blur-md"
          >
            About
          </button>
        </div>
      </header>

      {/* App icon grid (leaves center breathing room for 3D model) */}
      <main className="mt-4 flex-1">
        <div className="grid grid-cols-3 gap-x-4 gap-y-5">
          {apps.map((app) => (
            <button
              key={app.id}
              type="button"
              onClick={() => onLaunchApp(app)}
              className="group flex flex-col items-center gap-1.5 rounded-2xl p-1.5 active:scale-95"
            >
              <AppIcon
                icon={app.icon}
                name={app.name}
                accentColor={app.accentColor}
                size={60}
              />
              <span className="max-w-full truncate text-xs font-medium text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
                {app.shortName}
              </span>
            </button>
          ))}
        </div>
      </main>

      {/* Bottom Glass Dock */}
      {WALLPAPER_CONFIG.mode === 'glb' && activeModel.credit && (
        <ModelCredit credit={activeModel.credit} variant="inline" />
      )}
      <nav
        aria-label="Mobile quick actions"
        className="mac-dock-glass mx-auto flex w-full max-w-sm items-center justify-around rounded-3xl px-4 py-2.5"
      >
        <button
          type="button"
          onClick={() => setSheet({ kind: 'services' })}
          className="rounded-xl px-3 py-1.5 text-xs font-medium text-white/90 transition hover:bg-white/15"
        >
          Services
        </button>
        <button
          type="button"
          onClick={onOpenSpotlight}
          className="rounded-xl bg-white/15 px-3.5 py-1.5 text-xs font-medium text-white transition hover:bg-white/25"
        >
          Search
        </button>
        <button
          type="button"
          onClick={() => setSheet({ kind: 'wallpaper' })}
          className="rounded-xl px-3 py-1.5 text-xs font-medium text-white/90 transition hover:bg-white/15"
        >
          Wallpaper
        </button>
      </nav>

      {/* Slide-up Bottom Sheet */}
      {sheet && (
        <div className="fixed inset-0 z-50 flex items-end justify-center">
          <div
            data-testid="mobile-sheet-backdrop"
            onClick={() => setSheet(null)}
            className="fixed inset-0 bg-black/55 backdrop-blur-sm"
          />
          <section
            role="dialog"
            aria-modal="true"
            aria-label={sheetTitle}
            className="mac-glass relative z-10 max-h-[82dvh] w-full overflow-hidden rounded-t-3xl border-b-0"
          >
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
              <span className="text-sm font-semibold text-white">{sheetTitle}</span>
              <button
                type="button"
                aria-label="Close sheet"
                onClick={() => setSheet(null)}
                className="rounded-full bg-white/10 px-2.5 py-1 text-xs text-white/80 hover:bg-white/20"
              >
                Done
              </button>
            </div>
            <div className="max-h-[calc(82dvh-52px)] overflow-y-auto mac-scrollbar">
              {sheet.kind === 'services' && (
                <AllServicesContent
                  apps={apps}
                  onLaunch={onLaunchApp}
                  onOpenInfo={(app) => setSheet({ kind: 'preview', app })}
                />
              )}
              {sheet.kind === 'wallpaper' && (
                <WallpaperSettingsContent
                  prefs={prefs}
                  webglAvailable={webglAvailable}
                  onUpdatePrefs={onUpdatePrefs}
                />
              )}
              {sheet.kind === 'about' && (
                <AboutPortalContent
                  appCount={apps.length}
                  wallpaperMode={WALLPAPER_CONFIG.mode}
                  modelCredit={activeModel.credit}
                />
              )}
              {sheet.kind === 'preview' && (
                <AppPreviewContent app={sheet.app} onLaunch={onLaunchApp} />
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
