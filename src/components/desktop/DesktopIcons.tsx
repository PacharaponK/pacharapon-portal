import type { PortalApp } from '../../config/apps';
import { AppIcon } from '../icons/AppIcon';

interface DesktopIconsProps {
  apps: readonly PortalApp[];
  selectedAppId: string | null;
  onSelectApp: (appId: string) => void;
  onOpenPreview: (app: PortalApp) => void;
  onLaunchApp: (app: PortalApp) => void;
}

export function DesktopIcons({
  apps,
  selectedAppId,
  onSelectApp,
  onOpenPreview,
  onLaunchApp,
}: DesktopIconsProps) {
  const desktopApps = apps.filter((app) => app.showOnDesktop);

  return (
    <nav
      aria-label="Desktop applications"
      className="mac-desktop-icons pointer-events-none fixed top-12 right-5 z-20 flex max-h-[calc(100dvh-160px)] flex-col flex-wrap-reverse content-start gap-3"
    >
      {desktopApps.map((app) => {
        const selected = selectedAppId === app.id;
        return (
          <button
            key={app.id}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelectApp(app.id);
              onOpenPreview(app);
            }}
            onDoubleClick={(e) => {
              e.stopPropagation();
              onLaunchApp(app);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                onSelectApp(app.id);
                onOpenPreview(app);
              }
            }}
            className={`pointer-events-auto group flex w-[92px] flex-col items-center gap-1.5 rounded-2xl px-2 py-2.5 text-center transition focus:outline-none ${
              selected
                ? 'bg-white/16 ring-1 ring-white/30 backdrop-blur-md'
                : 'hover:bg-white/10'
            }`}
          >
            <div className="transition-transform duration-200 group-hover:scale-105 group-active:scale-95">
              <AppIcon
                icon={app.icon}
                name={app.name}
                accentColor={app.accentColor}
                size={56}
              />
            </div>
            <span
              className={`max-w-full truncate rounded-md px-1.5 py-0.5 text-xs font-medium tracking-tight text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)] ${
                selected ? 'bg-sky-500/80' : ''
              }`}
            >
              {app.shortName}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
