import { useEffect, useState } from 'react';
import type { ViewportBounds } from '../state/windowManager';

interface ViewportModeState {
  isMobile: boolean;
  bounds: ViewportBounds;
}

function readViewport(): ViewportModeState {
  if (typeof window === 'undefined') {
    return {
      isMobile: false,
      bounds: { width: 1280, height: 800, menuBarHeight: 30, dockHeight: 88 },
    };
  }

  const width = window.innerWidth;
  const height = window.innerHeight;
  return {
    isMobile: width < 768,
    bounds: {
      width,
      height,
      menuBarHeight: 30,
      dockHeight: 88,
    },
  };
}

export function useViewportMode(): ViewportModeState {
  const [viewport, setViewport] = useState<ViewportModeState>(() => readViewport());

  useEffect(() => {
    const handleResize = () => {
      setViewport(readViewport());
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return viewport;
}
