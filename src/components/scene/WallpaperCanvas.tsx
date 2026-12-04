import { Environment, Float, Lightformer } from '@react-three/drei';
import { Canvas, useFrame } from '@react-three/fiber';
import { Suspense, useEffect, useRef, useState, type ReactNode } from 'react';
import * as THREE from 'three';
import { WALLPAPER_CONFIG, type WallpaperPresetId } from '../../config/wallpaper';
import { usePointerParallax, type PointerRef } from '../../hooks/usePointerParallax';
import { GlbModel } from './GlbModel';
import { ProceduralCenterpiece } from './ProceduralCenterpiece';
import { SceneErrorBoundary } from './SceneErrorBoundary';

export interface WallpaperCanvasProps {
  preset: WallpaperPresetId;
  mouseFollow: boolean;
  idleFloat: boolean;
  isMobile: boolean;
  onFallback?: () => void;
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

export default function WallpaperCanvas({
  preset,
  mouseFollow,
  idleFloat,
  isMobile,
  onFallback,
}: WallpaperCanvasProps) {
  const [webglSupported] = useState(() => supportsWebGL());
  const [tabHidden, setTabHidden] = useState(() =>
    typeof document !== 'undefined' ? document.hidden : false,
  );
  const effectiveMouseFollow = mouseFollow && !isMobile;
  const pointerRef = usePointerParallax(effectiveMouseFollow);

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
  const useCustomGlb = WALLPAPER_CONFIG.mode === 'glb' && Boolean(WALLPAPER_CONFIG.glb?.path);

  const centerpiece = useCustomGlb && WALLPAPER_CONFIG.glb ? (
    <SceneErrorBoundary
      fallback={<ProceduralCenterpiece preset={preset} animate={shouldAnimate && idleFloat} />}
    >
      <Suspense
        fallback={<ProceduralCenterpiece preset={preset} animate={shouldAnimate && idleFloat} />}
      >
        <GlbModel
          path={WALLPAPER_CONFIG.glb.path}
          scale={WALLPAPER_CONFIG.glb.scale}
          position={WALLPAPER_CONFIG.glb.position}
          rotationOffset={WALLPAPER_CONFIG.glb.rotationOffset}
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
        dpr={isMobile ? [1, 1.5] : [1, 2]}
        frameloop={shouldAnimate ? 'always' : 'never'}
        camera={{ position: [0, 0.15, 5.2], fov: 38 }}
        gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener('webglcontextlost', (event) => {
            event.preventDefault();
            onFallback?.();
          });
        }}
      >
        <ambientLight intensity={0.45} />
        <directionalLight position={[4, 6, 4]} intensity={1.4} color="#ffffff" />

        <Environment resolution={256}>
          <group rotation={[-Math.PI / 3, 0, 0.8]}>
            <Lightformer
              form="rect"
              intensity={3}
              position={[0, 4, -2]}
              scale={[8, 3, 1]}
              color="#e0f2fe"
            />
            <Lightformer
              form="circle"
              intensity={2.4}
              position={[-4, -2, 2]}
              scale={[4, 4, 1]}
              color="#c084fc"
            />
            <Lightformer
              form="ring"
              intensity={1.8}
              position={[4, 1, 2]}
              scale={[3, 3, 1]}
              color="#38bdf8"
            />
          </group>
        </Environment>

        <ParallaxRig pointerRef={pointerRef} mouseFollow={effectiveMouseFollow}>
          <Float
            speed={shouldAnimate && idleFloat ? 1.35 : 0}
            rotationIntensity={shouldAnimate && idleFloat ? 0.22 : 0}
            floatIntensity={shouldAnimate && idleFloat ? 0.35 : 0}
          >
            {centerpiece}
          </Float>
        </ParallaxRig>
      </Canvas>
    </div>
  );
}
