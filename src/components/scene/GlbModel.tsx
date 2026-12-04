import { useGLTF } from '@react-three/drei';
import { useMemo } from 'react';
import * as THREE from 'three';
import { computeNormalizedGlbScale } from '../../config/wallpaper';

interface GlbModelProps {
  path: string;
  scale?: number;
  position?: [number, number, number];
  rotationOffset?: [number, number, number];
}

export function GlbModel({
  path,
  scale,
  position = [0, 0, 0],
  rotationOffset = [0, 0, 0],
}: GlbModelProps) {
  const gltf = useGLTF(path);

  const { centeredScene, normalizedScale } = useMemo(() => {
    const clone = gltf.scene.clone(true);
    const box = new THREE.Box3().setFromObject(clone);
    const center = new THREE.Vector3();
    const size = new THREE.Vector3();
    box.getCenter(center);
    box.getSize(size);

    clone.position.sub(center);

    return {
      centeredScene: clone,
      normalizedScale: computeNormalizedGlbScale([size.x, size.y, size.z], 2.4, scale),
    };
  }, [gltf.scene, scale]);

  return (
    <group position={position} rotation={rotationOffset} scale={normalizedScale}>
      <primitive object={centeredScene} />
    </group>
  );
}
