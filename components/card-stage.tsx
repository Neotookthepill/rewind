"use client";

import { Suspense, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, RoundedBox, useTexture } from "@react-three/drei";
import * as THREE from "three";
import { TIERS, type TierConfig } from "@/lib/card-tiers";
import { drawOverlay } from "@/lib/card-overlay";

const FACE: Record<string, string> = {
  common: "/cards/common.webp",
  rare: "/cards/rare.webp",
  epic: "/cards/epic.webp",
  legendary: "/cards/legendary.webp",
  mythic: "/cards/mythic.webp",
  god: "/cards/god.webp",
};

function Card({ tier, x }: { tier: TierConfig; x: number }) {
  const map = useTexture(FACE[tier.key]);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;

  const overlay = useMemo(() => {
    const tex = new THREE.CanvasTexture(drawOverlay(tier, tier.sample));
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return tex;
  }, [tier]);

  const edge = useMemo(
    () => ({
      color: tier.key === "common" ? "#cbbfa8" : tier.key === "rare" ? "#d8d2c4" : tier.key === "epic" ? "#cfc8dd" : tier.key === "legendary" ? "#8e2210" : tier.key === "mythic" ? "#cfc7b6" : "#6f6c66",
      roughness: tier.key === "god" ? 0.06 : tier.key === "epic" ? 0.18 : 0.55,
      metalness: tier.key === "god" ? 0.9 : 0.1,
      transmission: tier.key === "god" ? 0.6 : 0,
    }),
    [tier.key],
  );

  return (
    <group position={[x, 0, 0]} rotation={[-0.1, 0, 0]}>
      {/* body: thin extruded slab that gives the card its edge */}
      <RoundedBox args={[1.5, 2.25, 0.045]} radius={0.05} smoothness={6}>
        <meshPhysicalMaterial
          color={edge.color}
          roughness={edge.roughness}
          metalness={edge.metalness}
          transmission={edge.transmission}
          thickness={0.4}
          ior={1.45}
          clearcoat={0.6}
          clearcoatRoughness={0.25}
        />
      </RoundedBox>

      {/* printed face: the render itself, unlit so the art keeps its exact look */}
      <mesh position={[0, 0, 0.026]}>
        <planeGeometry args={[1.5, 2.25]} />
        <meshBasicMaterial map={map} transparent toneMapped={false} alphaTest={0.02} />
      </mesh>

      {/* live data layer */}
      <mesh position={[0, 0, 0.0265]}>
        <planeGeometry args={[1.5, 2.25]} />
        <meshBasicMaterial map={overlay} transparent toneMapped={false} depthWrite={false} />
      </mesh>

      {/* back face */}
      <mesh position={[0, 0, -0.026]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[1.5, 2.25]} />
        <meshStandardMaterial color={edge.color} roughness={0.6} metalness={0.1} />
      </mesh>
    </group>
  );
}

function Row({ children }: { children: React.ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((state, delta) => {
    const g = ref.current;
    if (!g) return;
    const px = state.pointer.x * 0.06;
    const py = state.pointer.y * 0.04;
    g.rotation.y += (px - g.rotation.y) * Math.min(1, delta * 3);
    g.rotation.x += (-py - g.rotation.x) * Math.min(1, delta * 3);
  });
  return <group ref={ref}>{children}</group>;
}

export function CardStage({
  active,
  onSelect,
  publicOnly,
}: {
  active?: number;
  onSelect?: (i: number) => void;
  publicOnly?: boolean;
}) {
  const tiers = publicOnly ? TIERS.slice(0, 4) : TIERS;
  const spacing = 1.62;

  return (
    <div className="mx-auto aspect-[2.4] w-full max-w-[1200px]">
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 0.05, publicOnly ? 8.2 : 9.1], fov: 30 }}
        gl={{ antialias: true, alpha: true }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1;
          gl.setClearColor(0x000000, 0);
        }}
      >
        <ambientLight intensity={0.9} />
        <directionalLight position={[3, 5, 6]} intensity={1.4} color="#fff6ea" />
        <directionalLight position={[-5, 1, 4]} intensity={0.7} color="#e8ecff" />

        <Suspense fallback={null}>
          <Row>
            {tiers.map((tier, i) => (
              <group key={tier.key} onClick={() => onSelect?.(i)}>
                <Card tier={tier} x={(i - (tiers.length - 1) / 2) * spacing} />
              </group>
            ))}
          </Row>
          <ContactShadows position={[0, -1.2, 0]} opacity={0.32} scale={13} blur={2.8} far={2} resolution={512} color="#4a4238" />
          <Environment resolution={256} frames={1}>
            <Lightformer form="rect" intensity={1.4} position={[0, 5, 4]} scale={[12, 3, 1]} color="#ffffff" />
            <Lightformer form="rect" intensity={0.9} position={[-7, 1, 3]} scale={[3, 8, 1]} color="#ffe9d6" />
            <Lightformer form="rect" intensity={0.7} position={[7, 0, 3]} scale={[3, 8, 1]} color="#dfe8ff" />
          </Environment>
        </Suspense>
      </Canvas>
    </div>
  );
}
