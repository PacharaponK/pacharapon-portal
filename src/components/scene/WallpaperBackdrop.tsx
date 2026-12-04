import { WALLPAPER_PRESETS, type WallpaperPresetId } from '../../config/wallpaper';

interface WallpaperBackdropProps {
  preset: WallpaperPresetId;
}

export function WallpaperBackdrop({ preset }: WallpaperBackdropProps) {
  const meta = WALLPAPER_PRESETS[preset];

  return (
    <div
      aria-hidden="true"
      data-preset={preset}
      className="pointer-events-none fixed inset-0 z-0 transition-all duration-700"
      style={{ background: meta.backdropGradient }}
    >
      <div
        className="absolute inset-0 opacity-35"
        style={{
          backgroundImage:
            'radial-gradient(rgba(255, 255, 255, 0.08) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />
    </div>
  );
}
