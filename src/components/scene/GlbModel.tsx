import { useAnimations, useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { clone as cloneSkeleton } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { computeNormalizedGlbScale, WALLPAPER_CONFIG } from '../../config/wallpaper';
import type { PointerRef } from '../../hooks/usePointerParallax';

interface GlbModelProps {
  path: string;
  scale?: number;
  position?: [number, number, number];
  rotationOffset?: [number, number, number];
  animate?: boolean;
  pointerRef?: PointerRef;
  mouseFollow?: boolean;
  onLoaded?: () => void;
}

interface BoneRestEntry {
  bone: THREE.Bone;
  rest: THREE.Quaternion;
}

export function GlbModel({
  path,
  scale,
  position = [0, 0, 0],
  rotationOffset = [0, 0, 0],
  animate = true,
  pointerRef,
  mouseFollow = false,
  onLoaded,
}: GlbModelProps) {
  const gltf = useGLTF(path);

  const { centeredScene, normalizedScale, bones } = useMemo(() => {
    const clone = cloneSkeleton(gltf.scene);
    const box = new THREE.Box3().setFromObject(clone);
    const center = new THREE.Vector3();
    const size = new THREE.Vector3();
    box.getCenter(center);
    box.getSize(size);

    const boneMap: Record<string, BoneRestEntry> = {};
    clone.traverse((obj) => {
      if ((obj as THREE.Bone).isBone && obj.name) {
        boneMap[obj.name] = {
          bone: obj as THREE.Bone,
          rest: obj.quaternion.clone(),
        };
      }
    });

    const anchorBone = boneMap.head?.bone ?? boneMap.spine?.bone;
    if (anchorBone) {
      clone.updateMatrixWorld(true);
      const anchorPos = new THREE.Vector3();
      anchorBone.getWorldPosition(anchorPos);
      clone.position.set(-anchorPos.x, -center.y, -center.z);
    } else {
      clone.position.sub(center);
    }

    return {
      centeredScene: clone,
      normalizedScale: computeNormalizedGlbScale([size.x, size.y, size.z], 2.4, scale),
      bones: boneMap,
    };
  }, [gltf.scene, scale]);

  const hasBones = Object.keys(bones).length > 0;
  const hasAnimations = useMemo(
    () =>
      gltf.animations.some(
        (clip) =>
          clip.duration > 0 && clip.tracks.some((track) => track.times.length > 1),
      ),
    [gltf.animations],
  );

  const { actions } = useAnimations(gltf.animations, centeredScene);

  useEffect(() => {
    const actionList = Object.values(actions).filter(
      (action): action is THREE.AnimationAction => {
        if (!action) return false;
        const clip = action.getClip();
        return (
          clip.duration > 0 && clip.tracks.some((track) => track.times.length > 1)
        );
      },
    );
    if (actionList.length === 0) return;

    if (animate) {
      for (const action of actionList) {
        action.reset().play();
      }
    } else {
      for (const action of actionList) {
        action.paused = true;
      }
    }

    return () => {
      for (const action of actionList) {
        action.stop();
      }
    };
  }, [actions, animate]);

  const groupRef = useRef<THREE.Group>(null);
  const revealRef = useRef(0);
  const scratchEulerRef = useRef(new THREE.Euler(0, 0, 0, 'YXZ'));
  const scratchQuatRef = useRef(new THREE.Quaternion());
  const headStateRef = useRef({ yaw: 0, pitch: 0, roll: 0 });

  useEffect(() => {
    onLoaded?.();
  }, [onLoaded]);

  useLayoutEffect(() => {
    if (groupRef.current) {
      const scaleFactor = THREE.MathUtils.lerp(0.92, 1, revealRef.current);
      groupRef.current.scale.setScalar(normalizedScale * scaleFactor);
    }
  }, [normalizedScale]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const alpha = 1 - Math.exp(-6 * dt);
    const t = state.clock.elapsedTime;

    revealRef.current = THREE.MathUtils.lerp(
      revealRef.current,
      1,
      1 - Math.exp(-7 * dt),
    );
    if (groupRef.current) {
      const scaleFactor = THREE.MathUtils.lerp(0.92, 1, revealRef.current);
      groupRef.current.scale.setScalar(normalizedScale * scaleFactor);
    }

    if (!hasBones) {
      const group = groupRef.current;
      if (!group) return;

      const parallaxAlpha =
        1 - Math.exp(-WALLPAPER_CONFIG.mouseParallax.damping * dt);
      const px = mouseFollow && pointerRef ? pointerRef.current.x : 0;
      const py = mouseFollow && pointerRef ? pointerRef.current.y : 0;
      const syntheticIdle = animate && !hasAnimations;
      const targetYaw =
        rotationOffset[1] +
        px * THREE.MathUtils.degToRad(WALLPAPER_CONFIG.mouseParallax.maxYawDeg) +
        (syntheticIdle ? Math.sin(t * 0.6) * 0.06 : 0);
      const targetPitch =
        rotationOffset[0] +
        py * THREE.MathUtils.degToRad(WALLPAPER_CONFIG.mouseParallax.maxPitchDeg);
      const targetY = position[1] + (syntheticIdle ? Math.sin(t * 1.35) * 0.045 : 0);

      group.rotation.y = THREE.MathUtils.lerp(group.rotation.y, targetYaw, parallaxAlpha);
      group.rotation.x = THREE.MathUtils.lerp(group.rotation.x, targetPitch, parallaxAlpha);
      group.position.y = THREE.MathUtils.lerp(group.position.y, targetY, alpha);
      return;
    }

    const euler = scratchEulerRef.current;
    const deltaQuat = scratchQuatRef.current;

    const applyBoneOffset = (name: string, rx: number, ry: number, rz: number) => {
      const entry = bones[name];
      if (!entry) return;
      if (!animate && !mouseFollow) {
        entry.bone.quaternion.slerp(entry.rest, alpha);
        return;
      }
      euler.set(rx, ry, rz, 'YXZ');
      deltaQuat.setFromEuler(euler);
      entry.bone.quaternion.copy(entry.rest).multiply(deltaQuat);
    };

    if (animate) {
      const breath = Math.sin(t * 1.45);
      const breeze = (phase: number) =>
        Math.sin(t * 1.2 - phase) + 0.3 * Math.sin(t * 2.1 - phase);

      // Calm chest & shoulder breathing (pelvis `spine` stays grounded at rest)
      applyBoneOffset('spine.001', breath * 0.014, 0, 0);
      applyBoneOffset('spine.002', Math.sin(t * 1.45 - 0.25) * 0.018, 0, 0);
      applyBoneOffset('spine.003', -Math.sin(t * 1.45 - 0.3) * 0.022, 0, 0);

      applyBoneOffset('shoulder.L', breath * 0.012, 0, breath * 0.028);
      applyBoneOffset('shoulder.R', breath * 0.01, 0, -breath * 0.022);

      // Relaxed free left arm & fingers
      applyBoneOffset(
        'arm.L',
        Math.sin(t * 1.45 - 0.4) * 0.025,
        0,
        Math.sin(t * 1.45 - 0.4) * 0.018,
      );
      applyBoneOffset('arm.L.001', Math.sin(t * 1.45 - 0.8) * 0.025, 0, 0);
      applyBoneOffset('wrist.L', Math.sin(t * 1.45 - 1.1) * 0.022, 0, 0);

      const fingerCurl = Math.sin(t * 1.45 - 1.2) * 0.04;
      applyBoneOffset('index_finger.L', fingerCurl, 0, 0);
      applyBoneOffset('middle_finger.L', fingerCurl, 0, 0);
      applyBoneOffset('ring_finger.L', fingerCurl, 0, 0);
      applyBoneOffset('pinky.L', fingerCurl, 0, 0);

      // Steady staff arm (subtle counter-compensation only on upper arm)
      applyBoneOffset('arm.R', -Math.sin(t * 1.45 - 0.2) * 0.012, 0, 0);

      // Gentle cloth breeze on cloak & dress
      applyBoneOffset('cloak.001', breeze(0) * 0.028, 0, Math.cos(t * 0.9) * 0.012);
      applyBoneOffset('cloak.002', breeze(0.6) * 0.046, 0, Math.cos(t * 0.9 - 0.5) * 0.017);
      applyBoneOffset('cloak.003', breeze(1.2) * 0.068, 0, Math.cos(t * 0.9 - 1.0) * 0.022);

      applyBoneOffset('cloak.L', breeze(-0.2) * 0.028, 0, Math.sin(t * 1.05) * 0.016);
      applyBoneOffset('cloak.L.001', breeze(0.4) * 0.046, 0, Math.sin(t * 1.05 - 0.5) * 0.024);
      applyBoneOffset('cloak.L.002', breeze(1.0) * 0.065, 0, Math.sin(t * 1.05 - 1.0) * 0.032);

      applyBoneOffset('cloak.R', breeze(-0.6) * 0.028, 0, -Math.sin(t * 1.05 + 0.35) * 0.016);
      applyBoneOffset('cloak.R.001', breeze(0.0) * 0.046, 0, -Math.sin(t * 1.05 - 0.15) * 0.024);
      applyBoneOffset('cloak.R.002', breeze(0.6) * 0.065, 0, -Math.sin(t * 1.05 - 0.65) * 0.032);

      applyBoneOffset('dress.Fr.L', Math.sin(t * 1.25) * 0.028, 0, Math.cos(t * 0.9) * 0.015);
      applyBoneOffset(
        'dress.Fr.R',
        Math.sin(t * 1.25 + 0.4) * 0.028,
        0,
        -Math.cos(t * 0.9 + 0.4) * 0.015,
      );
      applyBoneOffset(
        'dress.Bk.L',
        Math.sin(t * 1.25 - 0.35) * 0.036,
        0,
        Math.cos(t * 0.9) * 0.015,
      );
      applyBoneOffset(
        'dress.Bk.R',
        Math.sin(t * 1.25 + 0.15) * 0.036,
        0,
        -Math.cos(t * 0.9) * 0.015,
      );
    } else {
      const idleBones = [
        'spine.001',
        'spine.002',
        'spine.003',
        'cloak.001',
        'cloak.002',
        'cloak.003',
        'cloak.L',
        'cloak.L.001',
        'cloak.L.002',
        'cloak.R',
        'cloak.R.001',
        'cloak.R.002',
        'dress.Fr.L',
        'dress.Fr.R',
        'dress.Bk.L',
        'dress.Bk.R',
        'shoulder.L',
        'shoulder.R',
        'arm.L',
        'arm.L.001',
        'wrist.L',
        'index_finger.L',
        'middle_finger.L',
        'ring_finger.L',
        'pinky.L',
        'arm.R',
      ];
      for (const name of idleBones) {
        const entry = bones[name];
        if (entry) entry.bone.quaternion.slerp(entry.rest, alpha);
      }
    }

    // Head tracking + calm idle micro-motion
    const headEntry = bones.head;
    if (headEntry) {
      const px = mouseFollow && pointerRef ? pointerRef.current.x : 0;
      const py = mouseFollow && pointerRef ? pointerRef.current.y : 0;
      const targetYaw = px * THREE.MathUtils.degToRad(22);
      const targetPitch =
        py * THREE.MathUtils.degToRad(12) + (animate ? Math.sin(t * 1.45 - 0.5) * 0.015 : 0);
      const targetRoll =
        -px * THREE.MathUtils.degToRad(4) + (animate ? Math.sin(t * 0.5) * 0.015 : 0);

      headStateRef.current.yaw = THREE.MathUtils.lerp(headStateRef.current.yaw, targetYaw, alpha);
      headStateRef.current.pitch = THREE.MathUtils.lerp(headStateRef.current.pitch, targetPitch, alpha);
      headStateRef.current.roll = THREE.MathUtils.lerp(headStateRef.current.roll, targetRoll, alpha);

      if (!animate && !mouseFollow) {
        headEntry.bone.quaternion.slerp(headEntry.rest, alpha);
      } else {
        euler.set(
          headStateRef.current.pitch,
          headStateRef.current.yaw,
          headStateRef.current.roll,
          'YXZ',
        );
        deltaQuat.setFromEuler(euler);
        headEntry.bone.quaternion.copy(headEntry.rest).multiply(deltaQuat);
      }
    }
  });

  return (
    <group ref={groupRef} position={position} rotation={rotationOffset}>
      <primitive object={centeredScene} />
    </group>
  );
}
