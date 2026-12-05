import {
  WALLPAPER_MODELS,
  WALLPAPER_PRESETS,
  type WallpaperModelId,
  type WallpaperPresetId,
} from '../../config/wallpaper';
import type { UserPreferences } from '../../state/preferences';

interface WallpaperSettingsContentProps {
  prefs: UserPreferences;
  webglAvailable: boolean;
  onUpdatePrefs: (patch: Partial<UserPreferences>) => void;
}

export function WallpaperSettingsContent({
  prefs,
  webglAvailable,
  onUpdatePrefs,
}: WallpaperSettingsContentProps) {
  const models = Object.values(WALLPAPER_MODELS);
  const presets = Object.values(WALLPAPER_PRESETS);

  return (
    <div className="space-y-5 p-5">
      {!webglAvailable && (
        <div
          role="status"
          className="rounded-xl border border-amber-400/30 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-200"
        >
          WebGL is unavailable on this browser/device. Showing the CSS backdrop fallback.
        </div>
      )}

      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-white/55">
          3D Model
        </h3>
        <div className="mt-2.5 grid gap-2.5 sm:grid-cols-3">
          {models.map((model) => {
            const active = prefs.model === model.id;
            return (
              <button
                key={model.id}
                type="button"
                aria-pressed={active}
                onClick={() => onUpdatePrefs({ model: model.id as WallpaperModelId })}
                className={`group flex flex-col items-start justify-between gap-2 rounded-2xl border p-3 text-left transition ${
                  active
                    ? 'border-sky-400 bg-sky-400/15 shadow-sm'
                    : 'border-white/10 bg-white/[0.04] hover:border-white/25 hover:bg-white/[0.08]'
                }`}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-white">{model.label}</span>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium ${
                      active
                        ? 'bg-sky-400/25 text-sky-200'
                        : 'bg-white/10 text-white/65'
                    }`}
                  >
                    {model.badge}
                  </span>
                </div>
                <div className="text-[11px] leading-snug text-white/60">
                  {model.subtitle}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-white/55">
          3D Wallpaper Presets
        </h3>
        <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
          {presets.map((preset) => {
            const active = prefs.preset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onUpdatePrefs({ preset: preset.id as WallpaperPresetId })}
                className={`group flex flex-col items-start gap-2 rounded-2xl border p-3 text-left transition ${
                  active
                    ? 'border-sky-400 bg-sky-400/15 shadow-sm'
                    : 'border-white/10 bg-white/[0.04] hover:border-white/25 hover:bg-white/[0.08]'
                }`}
              >
                <div
                  className="h-10 w-full rounded-xl border border-white/15"
                  style={{
                    background: `linear-gradient(135deg, ${preset.swatchColors[0]}, ${preset.swatchColors[1]})`,
                  }}
                />
                <div>
                  <div className="text-xs font-semibold text-white">{preset.label}</div>
                  <div className="mt-0.5 text-[11px] leading-snug text-white/60">
                    {preset.subtitle}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-2.5 rounded-2xl border border-white/10 bg-black/25 p-3.5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="text-sm font-medium text-white">Mouse Follow</div>
            <div className="text-xs text-white/55">
              Subtle 3D rotation tracking pointer movement
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={prefs.mouseFollow}
            aria-label="Mouse Follow"
            onClick={() => onUpdatePrefs({ mouseFollow: !prefs.mouseFollow })}
            className={`relative h-6 w-11 rounded-full transition ${
              prefs.mouseFollow ? 'bg-sky-500' : 'bg-white/20'
            }`}
          >
            <span
              className={`block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                prefs.mouseFollow ? 'translate-x-5.5' : 'translate-x-0.5'
              }`}
            />
          </button>
        </div>

        <div className="h-px bg-white/10" />

        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="text-sm font-medium text-white">Idle Float</div>
            <div className="text-xs text-white/55">
              Gentle ambient floating motion for the 3D centerpiece
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={prefs.idleFloat}
            aria-label="Idle Float"
            onClick={() => onUpdatePrefs({ idleFloat: !prefs.idleFloat })}
            className={`relative h-6 w-11 rounded-full transition ${
              prefs.idleFloat ? 'bg-sky-500' : 'bg-white/20'
            }`}
          >
            <span
              className={`block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                prefs.idleFloat ? 'translate-x-5.5' : 'translate-x-0.5'
              }`}
            />
          </button>
        </div>
      </div>
    </div>
  );
}
