import { Environment, Float, Lightformer, useProgress } from '@react-three/drei';
import { Canvas, useFrame } from '@react-three/fiber';
import {
  memo,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  type MutableRefObject,
  type ReactNode,
} from 'react';
import * as THREE from 'three';
import {
  getWallpaperModel,
  WALLPAPER_CONFIG,
  type WallpaperModelCameraConfig,
  type WallpaperModelId,
  type WallpaperPresetId,
} from '../../config/wallpaper';
import { usePointerParallax, type PointerRef } from '../../hooks/usePointerParallax';
import { useWallpaperZoom } from '../../hooks/useWallpaperZoom';
import { GlbModel } from './GlbModel';
import { ModelLoaderOverlay } from './ModelLoaderOverlay';
import { ProceduralCenterpiece } from './ProceduralCenterpiece';
import { SceneErrorBoundary } from './SceneErrorBoundary';

export interface WallpaperCanvasProps {
  preset: WallpaperPresetId;
  modelId?: WallpaperModelId;
  mouseFollow: boolean;
  idleFloat: boolean;
  isMobile: boolean;
  onFallback?: () => void;
  /** 0–100 asset loading progress, for the boot screen. */
  onLoadProgress?: (progress: number) => void;
  /** Fired once the centerpiece is mounted and ready to be shown. */
  onReady?: () => void;
  /** Show the in-scene loading pill (only after the boot screen is gone). */
  showLoader?: boolean;
}

function supportsWebGL(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      canvas.getContext('webgl2') ||
        canvas.getContext('webgl') ||
        canvas.getContext('experimental-webgl'),
    );
  } catch {
    return false;
  }
}

function CameraZoomRig({
  targetZRef,
  cameraZoom,
}: {
  targetZRef: MutableRefObject<number>;
  cameraZoom: WallpaperModelCameraConfig;
}) {
  const { minZ, maxZ, targetYRange, lookAtYRange } = cameraZoom;

  useFrame(({ camera }, delta) => {
    const alpha = 1 - Math.exp(-8 * Math.min(delta, 0.05));
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetZRef.current, alpha);
    const zoomProgress = THREE.MathUtils.clamp(
      (camera.position.z - minZ) / (maxZ - minZ),
      0,
      1,
    );
    const targetY = THREE.MathUtils.lerp(targetYRange[0], targetYRange[1], zoomProgress);
    const lookAtY = THREE.MathUtils.lerp(lookAtYRange[0], lookAtYRange[1], zoomProgress);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, alpha);
    camera.lookAt(0, lookAtY, 0);
  });

  return null;
}

interface ParallaxRigProps {
  pointerRef: PointerRef;
  mouseFollow: boolean;
  children: ReactNode;
}

function ParallaxRig({ pointerRef, mouseFollow, children }: ParallaxRigProps) {
  const rigRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    const rig = rigRef.current;
    if (!rig) return;

    const { maxYawDeg, maxPitchDeg, damping } = WALLPAPER_CONFIG.mouseParallax;
    const targetY = mouseFollow
      ? pointerRef.current.x * THREE.MathUtils.degToRad(maxYawDeg)
      : 0;
    const targetX = mouseFollow
      ? pointerRef.current.y * THREE.MathUtils.degToRad(maxPitchDeg)
      : 0;

    const alpha = 1 - Math.exp(-damping * Math.min(delta, 0.05));
    rig.rotation.y = THREE.MathUtils.lerp(rig.rotation.y, targetY, alpha);
    rig.rotation.x = THREE.MathUtils.lerp(rig.rotation.x, targetX, alpha);
  });

  return (
    <group ref={rigRef} position={[0, 0.08, 0]}>
      {children}
    </group>
  );
}

function WallpaperCanvas({
  preset,
  modelId = WALLPAPER_CONFIG.defaultModel,
  mouseFollow,
  idleFloat,
  isMobile,
  onFallback,
  onLoadProgress,
  onReady,
  showLoader = true,
}: WallpaperCanvasProps) {
  const [webglSupported] = useState(() => supportsWebGL());
  const [tabHidden, setTabHidden] = useState(() =>
    typeof document !== 'undefined' ? document.hidden : false,
  );
  const activeModel = getWallpaperModel(modelId);
  const effectiveMouseFollow = mouseFollow && !isMobile;
  const pointerRef = usePointerParallax(effectiveMouseFollow);
  const { targetZRef } = useWallpaperZoom({
    ...WALLPAPER_CONFIG.cameraZoom,
    ...activeModel.cameraZoom,
  });
  const { progress: loadProgress } = useProgress();

  const glbPath = activeModel.path;
  const useCustomGlb = WALLPAPER_CONFIG.mode === 'glb' && Boolean(glbPath);
  const [modelLoaded, setModelLoaded] = useState(!useCustomGlb);

  useEffect(() => {
    setModelLoaded(!useCustomGlb);
  }, [useCustomGlb, glbPath]);

  const handleModelLoaded = useCallback(() => {
    setModelLoaded(true);
  }, []);

  useEffect(() => {
    onLoadProgress?.(loadProgress);
  }, [loadProgress, onLoadProgress]);

  useEffect(() => {
    if (modelLoaded) {
      onReady?.();
    }
  }, [modelLoaded, onReady]);

  useEffect(() => {
    if (!webglSupported) {
      onFallback?.();
    }
  }, [webglSupported, onFallback]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      setTabHidden(document.hidden);
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  if (!webglSupported) {
    return null;
  }

  const shouldAnimate = !tabHidden;
  const isPirateCove = preset === 'pirate-cove';

  const centerpiece = useCustomGlb ? (
    <SceneErrorBoundary
      key={activeModel.id}
      onError={handleModelLoaded}
      fallback={<ProceduralCenterpiece preset={preset} animate={shouldAnimate && idleFloat} />}
    >
      <Suspense fallback={null}>
        <GlbModel
          key={activeModel.id}
          path={activeModel.path}
          scale={activeModel.scale}
          position={activeModel.position}
          rotationOffset={activeModel.rotationOffset}
          animate={shouldAnimate && idleFloat}
          pointerRef={pointerRef}
          mouseFollow={effectiveMouseFollow}
          onLoaded={handleModelLoaded}
        />
      </Suspense>
    </SceneErrorBoundary>
  ) : (
    <ProceduralCenterpiece preset={preset} animate={shouldAnimate && idleFloat} />
  );

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-10 select-none"
    >
      <Canvas
        dpr={isMobile ? [1, 1.25] : [1, 1.5]}
        frameloop={shouldAnimate ? 'always' : 'never'}
        camera={{
          position: [
            0,
            activeModel.cameraZoom.targetYRange[0],
            activeModel.cameraZoom.defaultZ,
          ],
          fov: 38,
        }}
        gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener('webglcontextlost', (event) => {
            event.preventDefault();
            onFallback?.();
          });
        }}
      >
        {isPirateCove ? (
          <>
            {/* Warm late-afternoon key from the low sun (screen right), cool lavender fill */}
            <hemisphereLight args={['#fde8d0', '#2f7383', 0.8]} />
            <ambientLight intensity={0.4} color="#fff4ea" />
            <directionalLight position={[6, 3.5, 4]} intensity={1.9} color="#ffe2b8" />
            <directionalLight position={[-4, 3, -3]} intensity={0.45} color="#b4b9de" />
          </>
        ) : (
          <>
            <ambientLight intensity={0.45} />
            <directionalLight position={[4, 6, 4]} intensity={1.4} color="#ffffff" />
          </>
        )}

        <Environment resolution={256}>
          <group rotation={[-Math.PI / 3, 0, 0.8]}>
            <Lightformer
              form="rect"
              intensity={3}
              position={[0, 4, -2]}
              scale={[8, 3, 1]}
              color={isPirateCove ? '#fff1dd' : '#e0f2fe'}
            />
            <Lightformer
              form="circle"
              intensity={2.4}
              position={[-4, -2, 2]}
              scale={[4, 4, 1]}
              color={isPirateCove ? '#f3c9a8' : '#c084fc'}
            />
            <Lightformer
              form="ring"
              intensity={1.8}
              position={[4, 1, 2]}
              scale={[3, 3, 1]}
              color={isPirateCove ? '#8fd3c8' : '#38bdf8'}
            />
          </group>
        </Environment>

        <CameraZoomRig targetZRef={targetZRef} cameraZoom={activeModel.cameraZoom} />

        <ParallaxRig pointerRef={pointerRef} mouseFollow={effectiveMouseFollow && !useCustomGlb}>
          <Float
            speed={shouldAnimate && idleFloat && !useCustomGlb ? 1.35 : 0}
            rotationIntensity={
              shouldAnimate && idleFloat && !useCustomGlb ? 0.22 : 0
            }
            floatIntensity={
              shouldAnimate && idleFloat && !useCustomGlb ? 0.35 : 0
            }
          >
            {centerpiece}
          </Float>
        </ParallaxRig>
      </Canvas>
      <ModelLoaderOverlay
        visible={showLoader && useCustomGlb && !modelLoaded}
        modelTitle={activeModel.credit.title}
      />
    </div>
  );
}

// Memoized so App-level state changes (window drags, Spotlight, Dock hover…)
// don't re-reconcile the whole three.js scene graph on every pointer move.
export default memo(WallpaperCanvas);
