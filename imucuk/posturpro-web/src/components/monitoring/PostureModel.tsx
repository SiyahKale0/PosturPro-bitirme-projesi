'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useFBX } from '@react-three/drei';
import * as THREE from 'three';
import { clone as skeletonClone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { useSensors } from '@/stores/sensorStore';
import { useSettings } from '@/stores/settingsStore';

const MODEL_URL = '/models/YBot.fbx';
useFBX.preload(MODEL_URL);

// Karakterin dünyadaki hedef yüksekliği (metre). Bu değeri değiştirerek boyutu ayarlayın.
const TARGET_HEIGHT = 1.6;

function deg(x: number) {
  return (x * Math.PI) / 180;
}

/**
 * Bone'a WORLD-SPACE'te ek rotasyon uygular (bind pose'u korur).
 * Lokal rotation.x/y/z atamak Mixamo'nun bind orientation'ını bozar; bu sağlam yol.
 */
function rotateBoneInWorld(
  bone: THREE.Bone,
  worldAxis: THREE.Vector3,
  angle: number,
) {
  bone.parent?.updateMatrixWorld(true);
  bone.updateMatrixWorld(true);

  const worldQ = new THREE.Quaternion();
  bone.getWorldQuaternion(worldQ);

  const delta = new THREE.Quaternion().setFromAxisAngle(worldAxis, angle);
  const newWorldQ = delta.clone().multiply(worldQ);

  const parentWorldQ = new THREE.Quaternion();
  if (bone.parent) bone.parent.getWorldQuaternion(parentWorldQ);
  bone.quaternion.copy(parentWorldQ.invert().multiply(newWorldQ));
}

/**
 * Bone'ları HARİÇ tutarak, sadece görünür mesh'lerin gerçek AABB'sini hesapla.
 * Box3.setFromObject bone'ları da dahil eder ve Mixamo FBX'lerde devasa hayalet kutular üretir.
 */
function computeMeshAABB(root: THREE.Object3D): THREE.Box3 {
  const box = new THREE.Box3();
  let initialized = false;
  root.updateMatrixWorld(true);
  root.traverse((obj) => {
    const m = obj as THREE.Mesh;
    if (!m.isMesh || !m.geometry) return;
    if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
    const local = m.geometry.boundingBox;
    if (!local) return;
    const world = local.clone().applyMatrix4(m.matrixWorld);
    if (initialized) box.union(world);
    else {
      box.copy(world);
      initialized = true;
    }
  });
  return box;
}

function findBoneByMatch(root: THREE.Object3D, matchers: string[]): THREE.Bone | null {
  let found: THREE.Bone | null = null;
  root.traverse((obj) => {
    if (found) return;
    if (!(obj as THREE.Bone).isBone) return;
    const n = obj.name.toLowerCase();
    if (matchers.some((m) => n.includes(m))) {
      found = obj as THREE.Bone;
    }
  });
  return found;
}

/**
 * Gerçek Mixamo Y Bot FBX karakteri.
 * - Neck kemiği ← sensör A (boyun)
 * - Spine2 (üst gövde) kemiği ← sensör B (sırt)
 * - Materyal premium grimsi, fresnel rim glow
 * - Omurga boyunca dinamik renkli highlight halkaları (status'e göre)
 */
export function PostureModel() {
  const fbx = useFBX(MODEL_URL);

  // SkeletonUtils.clone — SkinnedMesh için doğru kopya (basit clone() iskeleti bozar)
  const scene = useMemo(() => skeletonClone(fbx) as THREE.Group, [fbx]);

  const rootRef = useRef<THREE.Group>(null);
  const neckBoneRef = useRef<THREE.Bone | null>(null);
  const spineBoneRef = useRef<THREE.Bone | null>(null);
  const headBoneRef = useRef<THREE.Bone | null>(null);
  const highlightRingsRef = useRef<THREE.Mesh[]>([]);

  const reducedMotion = useSettings((s) => s.reducedMotion);
  const theme = useSettings((s) => s.theme);

  // Tema değişince mesh malzeme rengini güncelle (light modda görünür olsun)
  useEffect(() => {
    if (!scene) return;
    const isDark = theme === 'dark';
    const color = isDark ? '#d4d8e0' : '#64748b'; // light gray vs slate-500
    const emissive = isDark ? '#0f172a' : '#1e293b';
    const emissiveIntensity = isDark ? 0.08 : 0.04;
    scene.traverse((obj) => {
      const m = obj as THREE.Mesh;
      if (!m.isMesh) return;
      const mat = m.material as THREE.MeshStandardMaterial;
      if (mat && mat.color) {
        mat.color.set(color);
        mat.emissive?.set(emissive);
        mat.emissiveIntensity = emissiveIntensity;
        mat.needsUpdate = true;
      }
    });
  }, [scene, theme]);

  // Setup once: bone resolve, material upgrade, auto-fit
  useEffect(() => {
    if (!scene) return;

    // 1. Find bones (Mixamo names: mixamorig:Neck, mixamorig:Spine2, mixamorig:Head, etc.)
    neckBoneRef.current = findBoneByMatch(scene, ['neck']);
    spineBoneRef.current =
      findBoneByMatch(scene, ['spine2']) ||
      findBoneByMatch(scene, ['spine1']) ||
      findBoneByMatch(scene, ['spine']);
    headBoneRef.current = findBoneByMatch(scene, ['head']);

    // 2. Material upgrade — sade, anatomi karakteri
    scene.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (mesh.isMesh) {
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        const old = mesh.material as THREE.Material;
        const mat = new THREE.MeshStandardMaterial({
          color: '#d4d8e0',
          roughness: 0.62,
          metalness: 0.05,
          emissive: '#0f172a',
          emissiveIntensity: 0.08,
        });
        mat.name = old?.name ?? 'body';
        mesh.material = mat;
      }
    });

    // 3. AUTO-FIT — sadece görünür mesh'lerin AABB'si kullanılır (bone'lar dışlanır).
    //    Sonuçta hangi birim olursa olsun karakter TARGET_HEIGHT'e ölçeklenir.
    scene.scale.setScalar(1);
    scene.position.set(0, 0, 0);

    const box = computeMeshAABB(scene);
    const size = new THREE.Vector3();
    box.getSize(size);
    const measuredHeight = Math.max(size.y, 1e-6);
    scene.scale.setScalar(TARGET_HEIGHT / measuredHeight);

    // 4. X-Z merkezle, ayakları y=0'a oturt
    const box2 = computeMeshAABB(scene);
    scene.position.set(
      -(box2.max.x + box2.min.x) / 2,
      -box2.min.y,
      -(box2.max.z + box2.min.z) / 2,
    );

    // 5. T-pose → kollar aşağı (doğal duruş)
    // World Z ekseni etrafında döndürme = kolların yukarı/aşağı salınımı
    // (lokal eksen Mixamo'da öngörülemez; world-space çözüm sağlam çalışır)
    scene.updateMatrixWorld(true);
    const lArm = findBoneByMatch(scene, ['leftarm']);
    const rArm = findBoneByMatch(scene, ['rightarm']);
    const lForeArm = findBoneByMatch(scene, ['leftforearm']);
    const rForeArm = findBoneByMatch(scene, ['rightforearm']);

    const WORLD_Z = new THREE.Vector3(0, 0, 1);
    const ARM_ANGLE = 1.32; // ~75° aşağı
    if (lArm) rotateBoneInWorld(lArm, WORLD_Z, -ARM_ANGLE);
    if (rArm) rotateBoneInWorld(rArm, WORLD_Z, ARM_ANGLE);

    // Önkollar: hafif öne büküm
    const WORLD_X = new THREE.Vector3(1, 0, 0);
    const FOREARM_ANGLE = 0.25;
    if (lForeArm) rotateBoneInWorld(lForeArm, WORLD_X, FOREARM_ANGLE);
    if (rForeArm) rotateBoneInWorld(rForeArm, WORLD_X, FOREARM_ANGLE);
  }, [scene]);

  // Frame loop — sensor data → bone rotations + highlights
  useFrame(({ clock }) => {
    const state = useSensors.getState();
    const a = state.sensors.A;
    const b = state.sensors.B;
    const live =
      state.connection.kind === 'open' && (a || b) && !state.paused;

    // Idle breathing
    if (!live && rootRef.current && !reducedMotion) {
      const t = clock.getElapsedTime();
      rootRef.current.position.y = Math.sin(t * 0.9) * 0.015;
      rootRef.current.rotation.z = Math.sin(t * 0.5) * 0.004;
    } else if (rootRef.current) {
      rootRef.current.position.y = THREE.MathUtils.lerp(
        rootRef.current.position.y,
        0,
        0.1,
      );
      rootRef.current.rotation.z = THREE.MathUtils.lerp(
        rootRef.current.rotation.z,
        0,
        0.1,
      );
    }

    // Bones — apply rotations
    if (live) {
      if (spineBoneRef.current && b) {
        spineBoneRef.current.rotation.x = THREE.MathUtils.lerp(
          spineBoneRef.current.rotation.x,
          deg(b.smoothed.pitch),
          0.25,
        );
        spineBoneRef.current.rotation.z = THREE.MathUtils.lerp(
          spineBoneRef.current.rotation.z,
          deg(b.smoothed.roll),
          0.25,
        );
      }
      if (neckBoneRef.current && a) {
        neckBoneRef.current.rotation.x = THREE.MathUtils.lerp(
          neckBoneRef.current.rotation.x,
          deg(a.smoothed.pitch),
          0.3,
        );
        neckBoneRef.current.rotation.z = THREE.MathUtils.lerp(
          neckBoneRef.current.rotation.z,
          deg(a.smoothed.roll),
          0.3,
        );
      }
    } else {
      if (spineBoneRef.current) {
        spineBoneRef.current.rotation.x = THREE.MathUtils.lerp(
          spineBoneRef.current.rotation.x,
          0,
          0.12,
        );
        spineBoneRef.current.rotation.z = THREE.MathUtils.lerp(
          spineBoneRef.current.rotation.z,
          0,
          0.12,
        );
      }
      if (neckBoneRef.current) {
        neckBoneRef.current.rotation.x = THREE.MathUtils.lerp(
          neckBoneRef.current.rotation.x,
          0,
          0.12,
        );
        neckBoneRef.current.rotation.z = THREE.MathUtils.lerp(
          neckBoneRef.current.rotation.z,
          0,
          0.12,
        );
      }
    }

    // Spine highlight overlay — vertebra renkleri
    const aStatus = a?.status ?? 'good';
    const bStatus = b?.status ?? 'good';
    highlightRingsRef.current.forEach((m, idx) => {
      if (!m) return;
      const mat = m.material as THREE.MeshStandardMaterial;
      const isNeck = idx < 4;
      const status = isNeck ? aStatus : bStatus;
      const target =
        status === 'bad'
          ? new THREE.Color('#ef4444')
          : status === 'warn'
            ? new THREE.Color('#f59e0b')
            : new THREE.Color('#60a5fa');
      mat.color.lerp(target, 0.08);
      mat.emissive.lerp(target, 0.08);
      mat.emissiveIntensity = THREE.MathUtils.lerp(
        mat.emissiveIntensity,
        status === 'good' ? 0.7 : 1.2,
        0.06,
      );

      // Pulse animation
      const t = clock.getElapsedTime();
      const pulse = 1 + Math.sin(t * 2.5 + idx * 0.4) * 0.06;
      m.scale.setScalar(pulse);
    });
  });

  return (
    // Karakter auto-fit ile TARGET_HEIGHT'e standartlaştırılmış,
    // ayakları y=0'da, X-Z'de merkezde. Dış wrapper yok — boyut ayarı tek noktadan.
    <group ref={rootRef} position={[0, 0, 0]} dispose={null}>
      <primitive object={scene} />
      <SpineHighlight highlightRingsRef={highlightRingsRef} />
    </group>
  );
}

/**
 * Karakterin omurga hizasına oturtulmuş, halka şeklinde light disk'ler.
 * Karakter TARGET_HEIGHT (~1.6m) yüksekliğinde olduğuna göre:
 * - Lumbar / thoracic: y 0.86 - 1.28
 * - Cervical: y 1.32 - 1.50
 */
function SpineHighlight({
  highlightRingsRef,
}: {
  highlightRingsRef: React.MutableRefObject<THREE.Mesh[]>;
}) {
  const neckRings = useMemo(
    () =>
      new Array(4).fill(0).map((_, i) => {
        const t = i / 3;
        return {
          y: 1.32 + t * 0.18,
          scale: 1 - t * 0.06,
          radius: 0.034 - t * 0.005,
        };
      }),
    [],
  );

  const spineRings = useMemo(
    () =>
      new Array(9).fill(0).map((_, i) => {
        const t = i / 8;
        return {
          y: 0.86 + t * 0.42,
          scale: 1.05 - t * 0.1,
          radius: 0.05 - t * 0.008,
        };
      }),
    [],
  );

  return (
    <group position={[0, 0, -0.07]}>
      {neckRings.map((r, i) => (
        <mesh
          key={`n${i}`}
          ref={(el) => {
            if (el) highlightRingsRef.current[i] = el;
          }}
          position={[0, r.y, 0]}
        >
          <torusGeometry args={[r.radius * r.scale, r.radius * 0.28, 12, 22]} />
          <meshStandardMaterial
            color="#60a5fa"
            emissive="#60a5fa"
            emissiveIntensity={0.7}
            roughness={0.3}
            metalness={0.5}
          />
        </mesh>
      ))}
      {spineRings.map((r, i) => (
        <mesh
          key={`s${i}`}
          ref={(el) => {
            if (el) highlightRingsRef.current[4 + i] = el;
          }}
          position={[0, r.y, 0]}
        >
          <torusGeometry args={[r.radius * r.scale, r.radius * 0.28, 12, 22]} />
          <meshStandardMaterial
            color="#60a5fa"
            emissive="#60a5fa"
            emissiveIntensity={0.7}
            roughness={0.3}
            metalness={0.5}
          />
        </mesh>
      ))}
    </group>
  );
}
