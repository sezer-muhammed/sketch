"use client";
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Environment } from '@react-three/drei';
import { useProject } from '@/store/useProject';
import { rotateSize } from '@/lib/geometry';
import { Vector3 } from 'three';

type Props = { className?: string };

export default function View3D({ className }: Props) {
  const { project, assets } = useProject();
  const containerRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);
  return (
    <div
      ref={containerRef}
      className={className ?? 'w-full h-64 border-t outline-none focus:ring-2 focus:ring-blue-300'}
      tabIndex={0}
      onFocus={() => setActive(true)}
      onBlur={() => setActive(false)}
      onPointerEnter={() => setActive(true)}
      onPointerLeave={() => setActive(false)}
    >
      <Canvas camera={{ position: [200, 200, 200], fov: 50 }} shadows>
        <ambientLight intensity={0.4} />
        <directionalLight position={[100, 200, 100]} intensity={0.8} castShadow />
        {/* Floor */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[project.room.width, project.room.depth]} />
          <meshStandardMaterial color="#e9e9e9" />
        </mesh>
        {/* Items */}
        {project.items.map((it) => {
          const asset = assets[it.assetId];
          if (!asset) return null;
          const { width, depth } = rotateSize(asset.size, it.rotation);
          const x = it.x + width / 2;
          const z = it.y + depth / 2;
          const y = asset.size.height / 2;
          return (
            <mesh key={it.id} position={[x, y, z]} castShadow>
              <boxGeometry args={[width, asset.size.height, depth]} />
              <meshStandardMaterial color="#9ab" />
            </mesh>
          );
        })}
        <OrbitControls makeDefault enablePan enableRotate enableZoom />
        <FreeFlyKeys active={active} />
        <Environment preset="city" />
      </Canvas>
    </div>
  );
}

function FreeFlyKeys({ speed = 60, active }: { speed?: number; active: boolean }) {
  const keys = useRef<Set<string>>(new Set());
  const { camera } = useThree();
  useEffect(() => {
    const dn = (e: KeyboardEvent) => {
      if (!active) return;
      if (isArrow(e)) {
        e.preventDefault();
        keys.current.add(e.key);
      }
    };
    const up = (e: KeyboardEvent) => {
      if (!active) return;
      if (isArrow(e)) {
        e.preventDefault();
        keys.current.delete(e.key);
      }
    };
    window.addEventListener('keydown', dn);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', dn);
      window.removeEventListener('keyup', up);
    };
  }, [active]);

  useFrame((_, delta) => {
    if (!active) return;
    if (keys.current.size === 0) return;
    const move = speed * delta; // inches per second
    // Forward/back along camera look vector (XZ plane)
    const forward = new Vector3(0, 0, -1);
    forward.applyQuaternion(camera.quaternion);
    forward.y = 0; forward.normalize();
    const right = new Vector3(1, 0, 0);
    right.applyQuaternion(camera.quaternion);
    right.y = 0; right.normalize();
    if (keys.current.has('ArrowUp')) camera.position.add(forward.clone().multiplyScalar(move));
    if (keys.current.has('ArrowDown')) camera.position.add(forward.clone().multiplyScalar(-move));
    if (keys.current.has('ArrowLeft')) camera.position.add(right.clone().multiplyScalar(-move));
    if (keys.current.has('ArrowRight')) camera.position.add(right.clone().multiplyScalar(move));
  });
  return null;
}

function isArrow(e: KeyboardEvent) {
  return e.key === 'ArrowUp' || e.key === 'ArrowDown' || e.key === 'ArrowLeft' || e.key === 'ArrowRight';
}
