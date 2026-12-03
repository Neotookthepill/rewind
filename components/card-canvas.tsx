"use client";

import { Suspense, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, RoundedBox, useTexture } from "@react-three/drei";
import * as THREE from "three";
import { tierByKey, type CardData, type TierKey } from "@/lib/card-tiers";
import { drawOverlay } from "@/lib/card-overlay";

const FACE: Record<string, string> = {
  common: "/cards/common.webp",
  rare: "/cards/rare.webp",
  epic: "/cards/epic.webp",
  legendary: "/cards/legendary.webp",
  mythic: "/cards/mythic.webp",
  god: "/cards/god.webp",
};

function Card({ tierKey, data }: { tierKey: TierKey; data: CardData }) {
  const tier = tierByKey(tierKey);
  const group = useRef<THREE.Group>(null);
  const target = useRef({ x: 0, y: 0 });

  const map = useTexture(FACE[tierKey]);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;

  const overlay = useMemo(() => {
    const tex = new THREE.CanvasTexture(drawOverlay(tier, data));
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return tex;
  }, [tier, data]);

  useFrame((state, delta) => {
    const g = group.current;
    if (!g) return;
    g.rotation.y += (target.current.x - g.rotation.y) * Math.min(1, delta * 4);
    g.rotation.x += (target.current.y - g.rotation.x) * Math.min(1, delta * 4);
    g.position.y = Math.sin(state.clock.elapsedTime * 0.7) * 0.03;
  });

  const edge = tier.material;

  return (
    <group
      ref={group}
      rotation={[-0.06, 0, 0]}
      onPointerMove={(e) => {
        target.current = { x: (e.pointer.x ?? 0) * 0.35, y: -(e.pointer.y ?? 0) * 0.22 };
      }}
      onPointerOut={() => {
        target.current = { x: 0, y: 0 };
      }}
    >
      <RoundedBox args={[1.5, 2.25, 0.05]} radius={0.05} smoothness={6}>
        <meshPhysicalMaterial
          color={tier.body}
          roughness={Math.max(0.15, edge.roughness)}
          metalness={edge.metalness}
          transmission={edge.transmission ?? 0}
          thickness={0.4}
          ior={1.45}
        />
      </RoundedBox>

      <mesh position={[0, 0, 0.028]}>
        <planeGeometry args={[1.5, 2.25]} />
        <meshBasicMaterial map={map} transparent toneMapped={false} alphaTest={0.02} />
      </mesh>

      <mesh position={[0, 0, 0.0285]}>
        <planeGeometry args={[1.5, 2.25]} />
        <meshBasicMaterial map={overlay} transparent toneMapped={false} depthWrite={false} />
      </mesh>
    </group>
  );
}

export function CardCanvas({ tierKey, data }: { tierKey: TierKey; data: CardData }) {
  return (
    <div className="mx-auto aspect-[2/3] w-full max-w-[320px]">
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 0, 4.35], fov: 34 }}
        gl={{ antialias: true, alpha: true }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.setClearColor(0x000000, 0);
        }}
      >
        <ambientLight intensity={1.1} />
        <directionalLight position={[2, 3, 4]} intensity={1.2} color="#fff6ea" />
        <Suspense fallback={null}>
          <Card tierKey={tierKey} data={data} />
          <Environment resolution={128} frames={1}>
            <Lightformer form="rect" intensity={1.2} position={[0, 4, 3]} scale={[8, 3, 1]} color="#ffffff" />
          </Environment>
        </Suspense>
      </Canvas>
    </div>
  );
}
