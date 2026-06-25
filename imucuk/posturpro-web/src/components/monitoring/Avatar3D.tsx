'use client';

import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import {
  Environment,
  Grid,
  OrbitControls,
  ContactShadows,
} from '@react-three/drei';
import {
  EffectComposer,
  Bloom,
  Vignette,
} from '@react-three/postprocessing';
import { PostureModel } from './PostureModel';
import { useSettings } from '@/stores/settingsStore';
import { Skeleton } from '@/components/ui/Skeleton';
import * as THREE from 'three';

export function Avatar3D({ className }: { className?: string }) {
  const autoRotate = useSettings((s) => s.autoRotate);
  const reducedMotion = useSettings((s) => s.reducedMotion);
  const theme = useSettings((s) => s.theme);

  const isDark = theme === 'dark';

  return (
    <div
      className={
        className ?? 'relative w-full h-full overflow-hidden'
      }
    >
      {/* Sade arka plan — light modda hafif gri tonlu, dark modda mavi-mor accent */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: isDark
            ? 'radial-gradient(ellipse at 50% 28%, rgba(59,130,246,0.12), transparent 55%), radial-gradient(ellipse at 50% 100%, rgba(139,92,246,0.10), transparent 60%)'
            : 'linear-gradient(180deg, rgba(226,232,240,0.65) 0%, rgba(203,213,225,0.45) 60%, rgba(148,163,184,0.30) 100%)',
        }}
        aria-hidden
      />
      <Suspense
        fallback={<Skeleton className="absolute inset-0" />}
      >
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ position: [0, 1.35, 1.55], fov: 42 }}
          gl={{ antialias: true, alpha: true }}
        >
          {/* Lighting — 3-point, balanced for both themes */}
          <ambientLight intensity={isDark ? 0.5 : 0.9} />
          <directionalLight
            position={[3, 4, 2]}
            intensity={isDark ? 1.4 : 1.2}
            color={isDark ? '#ffe7c2' : '#ffffff'}
            castShadow
            shadow-mapSize={[1024, 1024]}
          />
          <directionalLight
            position={[-4, 2, -2]}
            intensity={isDark ? 0.9 : 0.5}
            color={isDark ? '#88a8ff' : '#94a3b8'}
          />
          <directionalLight
            position={[0, 2, -4]}
            intensity={isDark ? 0.6 : 0.3}
            color={isDark ? '#a78bfa' : '#cbd5e1'}
          />

          <PostureModel />

          {/* Floor grid — subtle */}
          <Grid
            position={[0, -0.001, 0]}
            args={[14, 14]}
            cellSize={0.4}
            cellThickness={0.5}
            cellColor={isDark ? '#1e293b' : '#cbd5e1'}
            sectionSize={2}
            sectionThickness={0.8}
            sectionColor={isDark ? '#3b82f6' : '#94a3b8'}
            fadeDistance={6}
            fadeStrength={1.5}
            infiniteGrid
          />

          <ContactShadows
            position={[0, 0.0, 0]}
            opacity={isDark ? 0.55 : 0.35}
            scale={5}
            blur={2.4}
            far={3}
            color="#000000"
          />

          <Environment preset={isDark ? 'city' : 'apartment'} />

          <OrbitControls
            enablePan={false}
            enableZoom
            enableRotate
            makeDefault
            minDistance={0.6}
            maxDistance={5}
            minPolarAngle={Math.PI * 0.1}
            maxPolarAngle={Math.PI * 0.65}
            autoRotate={autoRotate && !reducedMotion}
            autoRotateSpeed={0.5}
            target={[0, 1.3, 0]}
            touches={{
              ONE: THREE.TOUCH.ROTATE,
              TWO: THREE.TOUCH.DOLLY_PAN,
            }}
          />

          <EffectComposer>
            <Bloom
              intensity={isDark ? 0.45 : 0.18}
              luminanceThreshold={0.4}
              luminanceSmoothing={0.85}
              mipmapBlur
            />
            <Vignette eskil={false} offset={0.3} darkness={isDark ? 0.6 : 0.25} />
          </EffectComposer>
        </Canvas>
      </Suspense>

      {/* Overlay corner badge */}
      <div className="pointer-events-none absolute left-4 top-4 flex items-center gap-2 rounded-full bg-bg/60 backdrop-blur-md border border-border px-2.5 py-1 text-[11px] uppercase tracking-[0.16em] text-text-muted">
        <span className="h-1.5 w-1.5 rounded-full bg-accent-bright shadow-[0_0_6px_rgb(96,165,250,0.7)]" />
        3D · Canlı
      </div>
    </div>
  );
}
