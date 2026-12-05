import { useEffect, useRef, useState } from 'react';
import type { PortalApp } from '../../config/apps';
import type { WindowRecord } from '../../state/windowManager';
import { AppIcon } from '../icons/AppIcon';

interface DockProps {
  apps: readonly PortalApp[];
  windows: readonly WindowRecord[];
  onLaunchApp: (app: PortalApp) => void;
  onOpenServices: () => void;
  onOpenWallpaper: () => void;
  onRestoreWindow: (windowId: string) => void;
}

export function Dock({
  apps,
  windows,
  onLaunchApp,
  onOpenServices,
  onOpenWallpaper,
  onRestoreWindow,
}: DockProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [bouncingId, setBouncingId] = useState<string | null>(null);
  const bounceTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (bounceTimerRef.current !== null) {
        window.clearTimeout(bounceTimerRef.current);
      }
    };
  }, []);

  const pinnedApps = apps.filter((app) => app.pinnedToDock);
  const minimizedWindows = windows.filter((w) => w.minimized);
  const hasServicesWindow = windows.some((w) => w.id === 'services');
  const hasWallpaperWindow = windows.some((w) => w.id === 'wallpaper');

  const getScale = (index: number) => {
    if (hoveredIndex === null) return 1;
    const distance = Math.abs(hoveredIndex - index);
    if (distance === 0) return 1.28;
    if (distance === 1) return 1.12;
    return 1;
  };

  const triggerLaunch = (app: PortalApp) => {
    setBouncingId(app.id);
    if (bounceTimerRef.current !== null) {
      window.clearTimeout(bounceTimerRef.current);
    }
    bounceTimerRef.current = window.setTimeout(() => setBouncingId(null), 580);
    onLaunchApp(app);
  };

  return (
    <div className="mac-dock pointer-events-none fixed inset-x-0 bottom-3.5 z-40 flex justify-center px-4">
      <nav
        aria-label="Application Dock"
        onMouseLeave={() => setHoveredIndex(null)}
        className="mac-dock-glass pointer-events-auto flex items-end gap-2.5 rounded-[24px] px-3.5 py-2.5"
      >
        {pinnedApps.map((app, index) => {
          const isOpen = windows.some((w) => w.appId === app.id);
          const scale = getScale(index);
          const bouncing = bouncingId === app.id;

          return (
            <div key={app.id} className="relative flex flex-col items-center">
              {hoveredIndex === index && (
                <div className="pointer-events-none absolute -top-10 whitespace-nowrap rounded-lg border border-white/15 bg-slate-950/90 px-2.5 py-1 text-[11px] font-medium text-white shadow-lg backdrop-blur-md">
                  {app.name}
                </div>
              )}

              <button
                type="button"
                aria-label={`Launch ${app.name}`}
                onMouseEnter={() => setHoveredIndex(index)}
                onClick={() => triggerLaunch(app)}
                style={{
                  transform: `scale(${scale}) translateY(${scale > 1 ? -4 : 0}px)`,
                }}
                className={`origin-bottom rounded-2xl transition-transform duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                  bouncing ? 'animate-dock-bounce' : ''
                }`}
              >
                <AppIcon
                  icon={app.icon}
                  name={app.name}
                  accentColor={app.accentColor}
                  size={48}
                />
              </button>

              <span
                className={`mt-1 h-1 w-1 rounded-full transition-opacity ${
                  isOpen ? 'bg-white/85 opacity-100' : 'opacity-0'
                }`}
              />
            </div>
          );
        })}

        <div className="mx-0.5 mb-2 h-9 w-px bg-white/15" aria-hidden="true" />

        {/* All Services Utility */}
        <div className="relative flex flex-col items-center">
          {hoveredIndex === pinnedApps.length && (
            <div className="pointer-events-none absolute -top-10 whitespace-nowrap rounded-lg border border-white/15 bg-slate-950/90 px-2.5 py-1 text-[11px] font-medium text-white shadow-lg">
              All Services
            </div>
          )}
          <button
            type="button"
            aria-label="All Services"
            onMouseEnter={() => setHoveredIndex(pinnedApps.length)}
            onClick={onOpenServices}
            style={{
              transform: `scale(${getScale(pinnedApps.length)}) translateY(${
                getScale(pinnedApps.length) > 1 ? -4 : 0
              }px)`,
            }}
            className="flex h-12 w-12 origin-bottom items-center justify-center rounded-2xl border border-white/20 bg-gradient-to-br from-slate-700/80 to-slate-900/90 text-white shadow-lg transition-transform duration-150 hover:border-white/35 focus:outline-none"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <rect x="3" y="3" width="8" height="8" rx="2" stroke="currentColor" strokeWidth="1.9" />
              <rect x="13" y="3" width="8" height="8" rx="2" stroke="currentColor" strokeWidth="1.9" />
              <rect x="3" y="13" width="8" height="8" rx="2" stroke="currentColor" strokeWidth="1.9" />
              <rect x="13" y="13" width="8" height="8" rx="2" stroke="currentColor" strokeWidth="1.9" />
            </svg>
          </button>
          <span
            data-testid={hasServicesWindow ? 'dock-dot-services' : undefined}
            className={`mt-1 h-1 w-1 rounded-full transition-opacity ${
              hasServicesWindow ? 'bg-white/85 opacity-100' : 'opacity-0'
            }`}
          />
        </div>

        {/* Wallpaper Settings Utility */}
        <div className="relative flex flex-col items-center">
          {hoveredIndex === pinnedApps.length + 1 && (
            <div className="pointer-events-none absolute -top-10 whitespace-nowrap rounded-lg border border-white/15 bg-slate-950/90 px-2.5 py-1 text-[11px] font-medium text-white shadow-lg">
              Wallpaper Settings
            </div>
          )}
          <button
            type="button"
            aria-label="Wallpaper Settings"
            onMouseEnter={() => setHoveredIndex(pinnedApps.length + 1)}
            onClick={onOpenWallpaper}
            style={{
              transform: `scale(${getScale(pinnedApps.length + 1)}) translateY(${
                getScale(pinnedApps.length + 1) > 1 ? -4 : 0
              }px)`,
            }}
            className="flex h-12 w-12 origin-bottom items-center justify-center rounded-2xl border border-white/20 bg-gradient-to-br from-indigo-500/70 to-slate-900/90 text-white shadow-lg transition-transform duration-150 hover:border-white/35 focus:outline-none"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <polygon
                points="12,3 20,7.5 20,16.5 12,21 4,16.5 4,7.5"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinejoin="round"
              />
              <path d="M12 3V12M12 12L20 7.5M12 12L4 7.5M12 12V21" stroke="currentColor" strokeWidth="1.6" />
            </svg>
          </button>
          <span
            data-testid={hasWallpaperWindow ? 'dock-dot-wallpaper' : undefined}
            className={`mt-1 h-1 w-1 rounded-full transition-opacity ${
              hasWallpaperWindow ? 'bg-white/85 opacity-100' : 'opacity-0'
            }`}
          />
        </div>

        {/* Minimized Windows Tray */}
        {minimizedWindows.length > 0 && (
          <>
            <div className="mx-0.5 mb-2 h-9 w-px bg-white/15" aria-hidden="true" />
            {minimizedWindows.map((win) => (
              <div key={win.id} className="flex flex-col items-center">
                <button
                  type="button"
                  aria-label={`Restore ${win.title}`}
                  onClick={() => onRestoreWindow(win.id)}
                  className="flex h-12 max-w-[110px] items-center gap-1.5 rounded-2xl border border-white/20 bg-white/10 px-2.5 text-[11px] font-medium text-white shadow transition hover:-translate-y-1 hover:bg-white/20"
                >
                  <span className="h-2 w-2 shrink-0 rounded-full bg-amber-400" />
                  <span className="truncate">{win.title}</span>
                </button>
                <span className="mt-1 h-1 w-1 rounded-full bg-amber-300" />
              </div>
            ))}
          </>
        )}
      </nav>
    </div>
  );
}
