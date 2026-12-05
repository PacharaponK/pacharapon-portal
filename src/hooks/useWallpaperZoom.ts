import { useEffect, useRef, type MutableRefObject } from 'react';

interface UseWallpaperZoomOptions {
  enabled: boolean;
  defaultZ: number;
  minZ: number;
  maxZ: number;
  stepMultiplier: number;
}

interface UseWallpaperZoomResult {
  /** Read every frame by the camera rig; updated without re-rendering React. */
  targetZRef: MutableRefObject<number>;
}

export function useWallpaperZoom({
  enabled,
  defaultZ,
  minZ,
  maxZ,
  stepMultiplier,
}: UseWallpaperZoomOptions): UseWallpaperZoomResult {
  const clampZ = (value: number) => Math.max(minZ, Math.min(maxZ, value));
  const targetZRef = useRef<number>(clampZ(defaultZ));

  useEffect(() => {
    const initial = Math.max(minZ, Math.min(maxZ, defaultZ));
    targetZRef.current = initial;
  }, [defaultZ, minZ, maxZ]);

  useEffect(() => {
    if (!enabled) return;

    const handleWheel = (event: WheelEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target?.closest(
          '[role="dialog"], nav, header, aside, input, textarea, select, [data-no-wallpaper-zoom]',
        )
      ) {
        return;
      }

      if (event.cancelable) {
        event.preventDefault();
      }

      const next = Math.max(
        minZ,
        Math.min(maxZ, targetZRef.current + event.deltaY * stepMultiplier),
      );
      targetZRef.current = next;
    };

    window.addEventListener('wheel', handleWheel, { passive: false });
    return () => {
      window.removeEventListener('wheel', handleWheel);
    };
  }, [enabled, minZ, maxZ, stepMultiplier]);

  return { targetZRef };
}
