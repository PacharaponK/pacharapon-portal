import { useClock } from '../../hooks/useClock';

interface MenuBarProps {
  onOpenAbout: () => void;
  onOpenServices: () => void;
  onOpenWallpaper: () => void;
  onOpenSpotlight: () => void;
  motionEnabled: boolean;
  onToggleMotion: () => void;
}

export function MenuBar({
  onOpenAbout,
  onOpenServices,
  onOpenWallpaper,
  onOpenSpotlight,
  motionEnabled,
  onToggleMotion,
}: MenuBarProps) {
  const { menuBarTime } = useClock();

  return (
    <header className="mac-menubar fixed inset-x-0 top-0 z-40 flex h-[30px] items-center justify-between border-b border-white/10 bg-slate-950/55 px-3 text-xs text-white/90 backdrop-blur-xl select-none">
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={onOpenAbout}
          className="inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 font-semibold tracking-tight text-white transition hover:bg-white/15"
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <polygon
              points="12,2 21,7 21,17 12,22 3,17 3,7"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path d="M12 2V12M12 12L21 7M12 12L3 7M12 12V22" stroke="currentColor" strokeWidth="1.6" />
          </svg>
          <span>pacharapon.dev</span>
        </button>

        <button
          type="button"
          onClick={onOpenServices}
          className="rounded-md px-2 py-0.5 text-white/80 transition hover:bg-white/15 hover:text-white"
        >
          Services
        </button>

        <button
          type="button"
          onClick={onOpenWallpaper}
          className="rounded-md px-2 py-0.5 text-white/80 transition hover:bg-white/15 hover:text-white"
        >
          Wallpaper
        </button>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onOpenSpotlight}
          aria-label="Open Spotlight"
          className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-white/10 px-2 py-0.5 text-[11px] text-white/85 transition hover:bg-white/20"
        >
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2.2" />
            <path d="M16.5 16.5L21 21" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          </svg>
          <span className="font-mono text-[10px] text-white/70">⌘K</span>
        </button>

        <button
          type="button"
          onClick={onToggleMotion}
          aria-label={motionEnabled ? 'Pause 3D Motion' : 'Resume 3D Motion'}
          aria-pressed={motionEnabled}
          title={motionEnabled ? '3D Motion: On' : '3D Motion: Paused'}
          className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] transition ${
            motionEnabled
              ? 'text-sky-300 hover:bg-white/15'
              : 'text-white/50 hover:bg-white/15 hover:text-white/85'
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              motionEnabled ? 'bg-sky-400' : 'bg-white/40'
            }`}
          />
          <span>Motion</span>
        </button>

        <span
          data-testid="menubar-clock"
          className="px-1.5 font-medium tabular-nums text-white/90"
        >
          {menuBarTime}
        </span>
      </div>
    </header>
  );
}
