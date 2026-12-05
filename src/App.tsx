import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useReducer,
  useState,
} from 'react';
import { DesktopIcons } from './components/desktop/DesktopIcons';
import { Dock } from './components/desktop/Dock';
import { MacWindow } from './components/desktop/MacWindow';
import { MenuBar } from './components/desktop/MenuBar';
import {
  MobileHomeScreen,
  type MobileSheetState,
} from './components/mobile/MobileHomeScreen';
import { ModelCredit } from './components/scene/ModelCredit';
import { SceneErrorBoundary } from './components/scene/SceneErrorBoundary';
import { WallpaperBackdrop } from './components/scene/WallpaperBackdrop';
import { SpotlightModal } from './components/spotlight/SpotlightModal';
import { BootScreen } from './components/system/BootScreen';
import { AboutPortalContent } from './components/windows/AboutPortalContent';
import { AllServicesContent } from './components/windows/AllServicesContent';
import { AppPreviewContent } from './components/windows/AppPreviewContent';
import { WallpaperSettingsContent } from './components/windows/WallpaperSettingsContent';
import { getAppById, PORTAL_APPS, type PortalApp } from './config/apps';
import { getWallpaperModel, WALLPAPER_CONFIG } from './config/wallpaper';
import { useBootSequence } from './hooks/useBootSequence';
import { useGlobalShortcuts } from './hooks/useGlobalShortcuts';
import { useViewportMode } from './hooks/useViewportMode';
import {
  loadPreferences,
  savePreferences,
  type UserPreferences,
} from './state/preferences';
import {
  getTopVisibleWindow,
  INITIAL_WINDOW_STATE,
  windowManagerReducer,
  type WindowRecord,
} from './state/windowManager';

const WallpaperCanvas = lazy(() => import('./components/scene/WallpaperCanvas'));

function getReducedMotionPreference(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export default function App() {
  const { isMobile, bounds } = useViewportMode();
  const [prefs, setPrefs] = useState<UserPreferences>(() =>
    loadPreferences(undefined, getReducedMotionPreference()),
  );
  const [webglAvailable, setWebglAvailable] = useState(true);
  const [windowState, dispatch] = useReducer(windowManagerReducer, INITIAL_WINDOW_STATE);
  const [selectedAppId, setSelectedAppId] = useState<string | null>(null);
  const [isSpotlightOpen, setIsSpotlightOpen] = useState(false);
  const [mobileSheet, setMobileSheet] = useState<MobileSheetState>(null);
  const [sceneProgress, setSceneProgress] = useState(0);
  const [sceneReady, setSceneReady] = useState(false);

  const boot = useBootSequence({
    sceneProgress,
    sceneReady: sceneReady || !webglAvailable,
  });
  const isBooting = boot.phase === 'booting' || boot.phase === 'completing';

  const handleSceneProgress = useCallback((progress: number) => {
    setSceneProgress(progress);
  }, []);
  const handleSceneReady = useCallback(() => setSceneReady(true), []);
  const handleSceneFallback = useCallback(() => setWebglAvailable(false), []);

  useEffect(() => {
    if (!isMobile) {
      dispatch({ type: 'CLAMP_ALL_WINDOWS', bounds });
    }
  }, [isMobile, bounds]);

  const updatePrefs = useCallback((patch: Partial<UserPreferences>) => {
    setPrefs((prev) => {
      const next = { ...prev, ...patch };
      savePreferences(next);
      return next;
    });
  }, []);

  const launchApp = useCallback((app: PortalApp) => {
    window.open(app.url, '_blank', 'noopener,noreferrer');
  }, []);

  const openAppPreview = useCallback(
    (app: PortalApp) => {
      if (isMobile) {
        setMobileSheet({ kind: 'preview', app });
        return;
      }
      dispatch({
        type: 'OPEN_WINDOW',
        payload: {
          id: `app:${app.id}`,
          kind: 'app-preview',
          title: app.name,
          appId: app.id,
          bounds,
        },
      });
    },
    [isMobile, bounds],
  );

  const openServicesWindow = useCallback(() => {
    dispatch({
      type: 'OPEN_WINDOW',
      payload: {
        id: 'services',
        kind: 'all-services',
        title: 'All Services',
        bounds,
      },
    });
  }, [bounds]);

  const openWallpaperWindow = useCallback(() => {
    dispatch({
      type: 'OPEN_WINDOW',
      payload: {
        id: 'wallpaper',
        kind: 'wallpaper',
        title: 'Wallpaper Settings',
        bounds,
      },
    });
  }, [bounds]);

  const openAboutWindow = useCallback(() => {
    dispatch({
      type: 'OPEN_WINDOW',
      payload: {
        id: 'about',
        kind: 'about',
        title: 'About This Portal',
        bounds,
      },
    });
  }, [bounds]);

  const closeTopWindow = useCallback(() => {
    const topWindow = getTopVisibleWindow(windowState);
    if (topWindow) {
      dispatch({ type: 'CLOSE_WINDOW', id: topWindow.id });
    }
  }, [windowState]);

  useGlobalShortcuts({
    isSpotlightOpen,
    onToggleSpotlight: () => {
      if (!isBooting) setIsSpotlightOpen((prev) => !prev);
    },
    onCloseSpotlight: () => setIsSpotlightOpen(false),
    onCloseTopWindow: closeTopWindow,
  });

  const handleToggleMotion = useCallback(() => {
    const currentlyActive = prefs.mouseFollow || prefs.idleFloat;
    updatePrefs({
      mouseFollow: !currentlyActive,
      idleFloat: !currentlyActive,
    });
  }, [prefs.mouseFollow, prefs.idleFloat, updatePrefs]);

  const topVisible = getTopVisibleWindow(windowState);
  const activeModel = getWallpaperModel(prefs.model);

  const renderWindowBody = (win: WindowRecord) => {
    switch (win.kind) {
      case 'app-preview': {
        const app = win.appId ? getAppById(win.appId) : undefined;
        return app ? <AppPreviewContent app={app} onLaunch={launchApp} /> : null;
      }
      case 'all-services':
        return (
          <AllServicesContent
            apps={PORTAL_APPS}
            onLaunch={launchApp}
            onOpenInfo={openAppPreview}
          />
        );
      case 'wallpaper':
        return (
          <WallpaperSettingsContent
            prefs={prefs}
            webglAvailable={webglAvailable}
            onUpdatePrefs={updatePrefs}
          />
        );
      case 'about':
        return (
          <AboutPortalContent
            appCount={PORTAL_APPS.length}
            wallpaperMode={WALLPAPER_CONFIG.mode}
            modelCredit={activeModel.credit}
          />
        );
    }
  };

  return (
    <div
      className={`relative h-[100dvh] w-screen overflow-hidden bg-[#060914] text-white ${
        isBooting ? '' : 'is-booted'
      }`}
    >
      {/* Layer 0: Instant CSS Backdrop */}
      <WallpaperBackdrop preset={prefs.preset} animate={prefs.idleFloat} />

      {/* Layer 1: Lazy-loaded 3D Wallpaper */}
      <SceneErrorBoundary onError={handleSceneFallback}>
        <Suspense fallback={null}>
          <WallpaperCanvas
            preset={prefs.preset}
            modelId={prefs.model}
            mouseFollow={prefs.mouseFollow}
            idleFloat={prefs.idleFloat}
            isMobile={isMobile}
            onFallback={handleSceneFallback}
            onLoadProgress={handleSceneProgress}
            onReady={handleSceneReady}
            showLoader={boot.phase === 'done'}
          />
        </Suspense>
      </SceneErrorBoundary>

      {isMobile ? (
        <MobileHomeScreen
          apps={PORTAL_APPS}
          prefs={prefs}
          webglAvailable={webglAvailable}
          onLaunchApp={launchApp}
          onUpdatePrefs={updatePrefs}
          onOpenSpotlight={() => setIsSpotlightOpen(true)}
          activeSheet={mobileSheet}
          onChangeSheet={setMobileSheet}
        />
      ) : (
        <div
          onClick={() => setSelectedAppId(null)}
          className="relative z-20 h-full w-full overflow-hidden"
        >
          <MenuBar
            onOpenAbout={openAboutWindow}
            onOpenServices={openServicesWindow}
            onOpenWallpaper={openWallpaperWindow}
            onOpenSpotlight={() => setIsSpotlightOpen(true)}
            motionEnabled={prefs.mouseFollow || prefs.idleFloat}
            onToggleMotion={handleToggleMotion}
          />

          <DesktopIcons
            apps={PORTAL_APPS}
            selectedAppId={selectedAppId}
            onSelectApp={setSelectedAppId}
            onOpenPreview={openAppPreview}
            onLaunchApp={launchApp}
          />

          {windowState.windows.map((win) => (
            <MacWindow
              key={win.id}
              windowRecord={win}
              isFocused={topVisible?.id === win.id}
              bounds={bounds}
              onFocus={() => dispatch({ type: 'FOCUS_WINDOW', id: win.id })}
              onClose={() => dispatch({ type: 'CLOSE_WINDOW', id: win.id })}
              onMinimize={() => dispatch({ type: 'MINIMIZE_WINDOW', id: win.id })}
              onToggleExpand={() =>
                dispatch({ type: 'TOGGLE_EXPAND_WINDOW', id: win.id, bounds })
              }
              onMove={(x, y) =>
                dispatch({ type: 'MOVE_WINDOW', id: win.id, x, y, bounds })
              }
            >
              {renderWindowBody(win)}
            </MacWindow>
          ))}

          <Dock
            apps={PORTAL_APPS}
            windows={windowState.windows}
            onLaunchApp={launchApp}
            onOpenServices={openServicesWindow}
            onOpenWallpaper={openWallpaperWindow}
            onRestoreWindow={(id) => dispatch({ type: 'RESTORE_WINDOW', id })}
          />

          {WALLPAPER_CONFIG.mode === 'glb' && activeModel.credit && (
            <ModelCredit credit={activeModel.credit} variant="floating" />
          )}
        </div>
      )}

      <SpotlightModal
        isOpen={isSpotlightOpen}
        apps={PORTAL_APPS}
        onClose={() => setIsSpotlightOpen(false)}
        onLaunchApp={launchApp}
        onOpenPreview={openAppPreview}
      />

      {/* Layer top: macOS-style boot screen, dissolves into the desktop */}
      {boot.phase !== 'done' && <BootScreen phase={boot.phase} progress={boot.progress} />}
    </div>
  );
}
