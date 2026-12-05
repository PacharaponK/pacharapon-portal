import { WALLPAPER_CONFIG, type WallpaperModelCredit } from '../../config/wallpaper';
import { ModelCredit } from '../scene/ModelCredit';

interface AboutPortalContentProps {
  appCount: number;
  wallpaperMode: 'procedural' | 'glb';
  modelCredit?: WallpaperModelCredit;
}

export function AboutPortalContent({
  appCount,
  wallpaperMode,
  modelCredit,
}: AboutPortalContentProps) {
  const resolvedCredit = modelCredit ?? WALLPAPER_CONFIG.glb?.credit;
  return (
    <div className="space-y-4 p-5 text-center">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-white/20 bg-gradient-to-br from-sky-500/30 via-indigo-500/25 to-pink-500/25 shadow-inner">
        <span className="text-2xl font-bold tracking-tight text-white">P</span>
      </div>

      <div>
        <h2 className="text-lg font-semibold text-white">pacharapon.dev Portal</h2>
        <p className="mt-1 text-xs text-white/60">
          Personal macOS-style launcher for {appCount} services
        </p>
      </div>

      <div className="space-y-1.5 rounded-2xl border border-white/10 bg-black/25 p-3 text-left text-xs">
        <div className="flex justify-between">
          <span className="text-white/55">Wallpaper Engine</span>
          <span className="font-medium text-white">
            Three.js ({wallpaperMode === 'glb' ? 'Custom GLB' : 'Procedural 3D'})
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-white/55">Deployment</span>
          <span className="font-medium text-white">Static SPA (Vercel)</span>
        </div>
      </div>

      {wallpaperMode === 'glb' && resolvedCredit && (
        <ModelCredit credit={resolvedCredit} variant="card" />
      )}

      <div className="space-y-2 rounded-2xl border border-white/10 bg-white/[0.04] p-3 text-left text-xs">
        <div className="font-medium text-white/85">Keyboard Shortcuts</div>
        <div className="flex items-center justify-between text-white/65">
          <span>Open Spotlight Launcher</span>
          <span className="flex items-center gap-1">
            <kbd className="rounded border border-white/20 bg-white/10 px-1.5 py-0.5 font-mono text-[11px] text-white">
              ⌘K
            </kbd>
            <span>or</span>
            <kbd className="rounded border border-white/20 bg-white/10 px-1.5 py-0.5 font-mono text-[11px] text-white">
              /
            </kbd>
          </span>
        </div>
        <div className="flex items-center justify-between text-white/65">
          <span>Close Spotlight / Top Window</span>
          <kbd className="rounded border border-white/20 bg-white/10 px-1.5 py-0.5 font-mono text-[11px] text-white">
            Esc
          </kbd>
        </div>
      </div>
    </div>
  );
}
