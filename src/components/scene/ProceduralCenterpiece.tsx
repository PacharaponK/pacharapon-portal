import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import * as THREE from 'three';
import { WALLPAPER_PRESETS, type WallpaperPresetId } from '../../config/wallpaper';

interface ProceduralCenterpieceProps {
  preset: WallpaperPresetId;
  animate: boolean;
}

export function ProceduralCenterpiece({ preset, animate }: ProceduralCenterpieceProps) {
  const meta = WALLPAPER_PRESETS[preset];
  const outerRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);
  const coreRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (!animate) return;
    const step = Math.min(delta, 0.05);
    if (coreRef.current) {
      coreRef.current.rotation.y += step * 0.24;
      coreRef.current.rotation.x += step * 0.08;
    }
    if (outerRingRef.current) {
      outerRingRef.current.rotation.z += step * 0.16;
    }
    if (innerRingRef.current) {
      innerRingRef.current.rotation.z -= step * 0.22;
    }
  });

  return (
    <group>
      <pointLight position={[2.8, 2.4, 2.5]} intensity={14} color={meta.accentLightColor} />
      <pointLight position={[-3, -2, -1.5]} intensity={8} color={meta.ringColor} />

      {/* Sculptural refractive core */}
      <mesh ref={coreRef} castShadow receiveShadow>
        {preset === 'aurora-prism' ? (
          <octahedronGeometry args={[1.05, 1]} />
        ) : (
          <torusKnotGeometry args={[0.72, 0.24, 160, 28, 2, 3]} />
        )}
        <meshPhysicalMaterial
          color={meta.coreColor}
          emissive={meta.emissiveColor}
          emissiveIntensity={0.42}
          roughness={0.14}
          metalness={0.18}
          transmission={0.62}
          thickness={1.4}
          ior={1.45}
          iridescence={0.85}
          iridescenceIOR={1.32}
          clearcoat={1}
          clearcoatRoughness={0.08}
        />
      </mesh>

      {/* Subtle inner luminous crystal */}
      <mesh scale={0.42}>
        <icosahedronGeometry args={[1, 0]} />
        <meshStandardMaterial
          color={meta.ringColor}
          emissive={meta.accentLightColor}
          emissiveIntensity={1.25}
          roughness={0.2}
          metalness={0.7}
        />
      </mesh>

      {/* Orbital rings */}
      <mesh ref={outerRingRef} rotation={[Math.PI / 3.2, Math.PI / 7, 0]}>
        <torusGeometry args={[1.72, 0.024, 20, 120]} />
        <meshStandardMaterial
          color={meta.ringColor}
          emissive={meta.emissiveColor}
          emissiveIntensity={0.4}
          metalness={0.9}
          roughness={0.18}
        />
      </mesh>

      <mesh ref={innerRingRef} rotation={[-Math.PI / 3.8, -Math.PI / 5, Math.PI / 4]}>
        <torusGeometry args={[1.38, 0.018, 16, 100]} />
        <meshStandardMaterial
          color={meta.accentLightColor}
          metalness={0.88}
          roughness={0.22}
          transparent
          opacity={0.85}
        />
      </mesh>

      {/* Ambient satellite nodes */}
      <mesh position={[1.55, 0.72, -0.4]}>
        <sphereGeometry args={[0.09, 24, 24]} />
        <meshStandardMaterial
          color={meta.ringColor}
          emissive={meta.accentLightColor}
          emissiveIntensity={0.9}
          roughness={0.15}
          metalness={0.6}
        />
      </mesh>
      <mesh position={[-1.48, -0.68, 0.45]}>
        <sphereGeometry args={[0.07, 24, 24]} />
        <meshStandardMaterial
          color={meta.accentLightColor}
          emissive={meta.ringColor}
          emissiveIntensity={0.85}
          roughness={0.15}
          metalness={0.6}
        />
      </mesh>
    </group>
  );
}
