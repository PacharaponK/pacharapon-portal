import { useEffect, useRef, useState, type MouseEvent as ReactMouseEvent } from 'react';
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
  const [pointerX, setPointerX] = useState<number | null>(null);
  const [bouncingId, setBouncingId] = useState<string | null>(null);
  const bounceTimerRef = useRef<number | null>(null);
  const navRef = useRef<HTMLElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);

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
    const maxScale = 1.32;
    const influenceRadius = 110;

    if (pointerX !== null) {
      const btn = itemRefs.current[index];
      if (btn) {
        const rect = btn.getBoundingClientRect();
        if (rect.width > 0) {
          const center = rect.left + rect.width / 2;
          const distance = Math.abs(pointerX - center);
          if (distance >= influenceRadius) return 1;
          const t = (1 + Math.cos((Math.PI * distance) / influenceRadius)) / 2;
          return 1 + (maxScale - 1) * t;
        }
      }
    }

    if (hoveredIndex === null) return 1;
    const distance = Math.abs(hoveredIndex - index);
    if (distance === 0) return maxScale;
    if (distance === 1) return 1.14;
    return 1;
  };

  const handleNavMouseMove = (event: ReactMouseEvent<HTMLElement>) => {
    const nav = navRef.current;
    if (nav) {
      const rect = nav.getBoundingClientRect();
      if (rect.width > 0) {
        const pct = Math.min(100, Math.max(0, ((event.clientX - rect.left) / rect.width) * 100));
        nav.style.setProperty('--dock-mx', `${pct.toFixed(1)}%`);
        nav.style.setProperty('--dock-sheen-opacity', '1');
      }
    }
    setPointerX(event.clientX);
  };

  const handleNavMouseLeave = () => {
    setHoveredIndex(null);
    setPointerX(null);
    navRef.current?.style.setProperty('--dock-sheen-opacity', '0');
  };

  const triggerLaunch = (app: PortalApp) => {
    setBouncingId(app.id);
    if (bounceTimerRef.current !== null) {
      window.clearTimeout(bounceTimerRef.current);
    }
    bounceTimerRef.current = window.setTimeout(() => setBouncingId(null), 580);
    onLaunchApp(app);
  };

  const servicesIndex = pinnedApps.length;
  const wallpaperIndex = pinnedApps.length + 1;
  const servicesScale = getScale(servicesIndex);
  const wallpaperScale = getScale(wallpaperIndex);

  return (
    <div className="mac-dock pointer-events-none fixed inset-x-0 bottom-3.5 z-40 flex justify-center px-4">
      <nav
        ref={navRef}
        aria-label="Application Dock"
        onMouseMove={handleNavMouseMove}
        onMouseLeave={handleNavMouseLeave}
        className="mac-dock-glass pointer-events-auto flex items-end gap-2 rounded-[26px] px-3.5 py-2.5"
      >
        {pinnedApps.map((app, index) => {
          const isOpen = windows.some((w) => w.appId === app.id);
          const scale = getScale(index);
          const itemMargin = (scale - 1) * 10;
          const bouncing = bouncingId === app.id;

          return (
            <div
              key={app.id}
              style={{ marginLeft: itemMargin, marginRight: itemMargin }}
              className="relative flex flex-col items-center transition-[margin] duration-150"
            >
              {hoveredIndex === index && (
                <div className="mac-glass-pill animate-glass-tooltip pointer-events-none absolute -top-11 whitespace-nowrap rounded-full px-3 py-1 text-[11px] font-medium text-white shadow-lg">
                  {app.name}
                </div>
              )}

              <button
                ref={(el) => {
                  itemRefs.current[index] = el;
                }}
                type="button"
                aria-label={`Launch ${app.name}`}
                onMouseEnter={() => setHoveredIndex(index)}
                onClick={() => triggerLaunch(app)}
                style={{
                  transform: `scale(${scale}) translateY(${-(scale - 1) * 20}px)`,
                }}
                className={`origin-bottom rounded-2xl transition-transform duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 ${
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
                className={`mt-1 h-1 rounded-full transition-all ${
                  isOpen
                    ? 'w-2.5 bg-white/95 opacity-100 shadow-[0_0_8px_rgba(255,255,255,0.85)]'
                    : 'w-1 bg-white/85 opacity-0'
                }`}
              />
            </div>
          );
        })}

        <div
          className="mx-0.5 mb-2 h-9 w-px bg-gradient-to-b from-transparent via-white/35 to-transparent"
          aria-hidden="true"
        />

        {/* All Services Utility */}
        <div
          style={{
            marginLeft: (servicesScale - 1) * 10,
            marginRight: (servicesScale - 1) * 10,
          }}
          className="relative flex flex-col items-center transition-[margin] duration-150"
        >
          {hoveredIndex === servicesIndex && (
            <div className="mac-glass-pill animate-glass-tooltip pointer-events-none absolute -top-11 whitespace-nowrap rounded-full px-3 py-1 text-[11px] font-medium text-white shadow-lg">
              All Services
            </div>
          )}
          <button
            ref={(el) => {
              itemRefs.current[servicesIndex] = el;
            }}
            type="button"
            aria-label="All Services"
            onMouseEnter={() => setHoveredIndex(servicesIndex)}
            onClick={onOpenServices}
            style={{
              transform: `scale(${servicesScale}) translateY(${-(servicesScale - 1) * 20}px)`,
            }}
            className="mac-glass-tile flex h-12 w-12 origin-bottom items-center justify-center rounded-2xl text-white transition-transform duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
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
            className={`mt-1 h-1 rounded-full transition-all ${
              hasServicesWindow
                ? 'w-2.5 bg-white/95 opacity-100 shadow-[0_0_8px_rgba(255,255,255,0.85)]'
                : 'w-1 bg-white/85 opacity-0'
            }`}
          />
        </div>

        {/* Wallpaper Settings Utility */}
        <div
          style={{
            marginLeft: (wallpaperScale - 1) * 10,
            marginRight: (wallpaperScale - 1) * 10,
          }}
          className="relative flex flex-col items-center transition-[margin] duration-150"
        >
          {hoveredIndex === wallpaperIndex && (
            <div className="mac-glass-pill animate-glass-tooltip pointer-events-none absolute -top-11 whitespace-nowrap rounded-full px-3 py-1 text-[11px] font-medium text-white shadow-lg">
              Wallpaper Settings
            </div>
          )}
          <button
            ref={(el) => {
              itemRefs.current[wallpaperIndex] = el;
            }}
            type="button"
            aria-label="Wallpaper Settings"
            onMouseEnter={() => setHoveredIndex(wallpaperIndex)}
            onClick={onOpenWallpaper}
            style={{
              transform: `scale(${wallpaperScale}) translateY(${-(wallpaperScale - 1) * 20}px)`,
            }}
            className="mac-glass-tile flex h-12 w-12 origin-bottom items-center justify-center rounded-2xl text-white transition-transform duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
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
            className={`mt-1 h-1 rounded-full transition-all ${
              hasWallpaperWindow
                ? 'w-2.5 bg-white/95 opacity-100 shadow-[0_0_8px_rgba(255,255,255,0.85)]'
                : 'w-1 bg-white/85 opacity-0'
            }`}
          />
        </div>

        {/* Minimized Windows Tray */}
        {minimizedWindows.length > 0 && (
          <>
            <div
              className="mx-0.5 mb-2 h-9 w-px bg-gradient-to-b from-transparent via-white/35 to-transparent"
              aria-hidden="true"
            />
            {minimizedWindows.map((win) => (
              <div key={win.id} className="flex flex-col items-center">
                <button
                  type="button"
                  aria-label={`Restore ${win.title}`}
                  onClick={() => onRestoreWindow(win.id)}
                  className="mac-glass-tile flex h-12 max-w-[120px] items-center gap-1.5 rounded-2xl px-3 text-[11px] font-medium text-white transition hover:-translate-y-1"
                >
                  <span className="h-2 w-2 shrink-0 rounded-full bg-amber-300 shadow-[0_0_6px_rgba(252,211,77,0.8)]" />
                  <span className="truncate">{win.title}</span>
                </button>
                <span className="mt-1 h-1 w-2.5 rounded-full bg-amber-300 shadow-[0_0_8px_rgba(252,211,77,0.8)]" />
              </div>
            ))}
          </>
        )}
      </nav>
    </div>
  );
}
