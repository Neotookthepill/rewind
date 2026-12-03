"use client";

import { Suspense, useMemo } from "react";
import { Canvas } from "@react-three/fiber";
import { Environment, Lightformer, RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { TIERS, type TierConfig } from "@/lib/card-tiers";
import { getCardTextures } from "@/lib/card-textures";

function Card({ tier, x }: { tier: TierConfig; x: number }) {
  const tex = useMemo(() => getCardTextures(tier, tier.sample), [tier]);
  const m = tier.material;
  const glass = tier.key === "god" || tier.key === "epic";

  return (
    <group position={[x, 0, 0]} rotation={[-0.12, 0, 0]}>
      <RoundedBox args={[1.5, 2.25, 0.08]} radius={0.07} smoothness={8}>
        <meshPhysicalMaterial
          color={tier.body}
          metalness={m.metalness}
          roughness={m.roughness}
          clearcoat={m.clearcoat ?? 0}
          clearcoatRoughness={m.clearcoatRoughness ?? 0.2}
          transmission={m.transmission ?? 0}
          thickness={m.thickness ?? 0}
          ior={m.ior ?? 1.5}
          iridescence={m.iridescence ?? 0}
          iridescenceIOR={m.iridescenceIOR ?? 1.3}
          sheen={m.sheen ?? 0}
          sheenColor="#ffffff"
          transparent={glass}
          opacity={glass ? 0.96 : 1}
        />
      </RoundedBox>

      <mesh position={[0, 0, 0.043]}>
        <planeGeometry args={[1.44, 2.19]} />
        <meshStandardMaterial
          map={tex.map}
          normalMap={tex.normalMap}
          normalScale={new THREE.Vector2(m.normalScale, m.normalScale)}
          roughnessMap={tex.roughnessMap}
          roughness={Math.max(0.18, m.roughness)}
          metalness={0.03}
          transparent
          opacity={tier.key === "god" ? 0.94 : 1}
          alphaTest={0.01}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}

export function CardStage() {
  const spacing = 1.62;
  return (
    <div className="mx-auto aspect-[2.55] w-full max-w-[1320px]">
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 0.1, 9.9], fov: 30 }}
        gl={{ antialias: true, alpha: false }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 0.92;
        }}
      >
        <color attach="background" args={["#f2ede3"]} />
        <ambientLight intensity={0.32} />
        <directionalLight position={[4, 6, 6]} intensity={1.55} color="#fff4e2" />
        <directionalLight position={[-6, 2, 4]} intensity={0.75} color="#e8ecff" />
        <directionalLight position={[0, -4, 3]} intensity={0.45} color="#ffffff" />

        <Suspense fallback={null}>
          {TIERS.map((tier, i) => (
            <Card key={tier.key} tier={tier} x={(i - 2.5) * spacing} />
          ))}
          <Environment resolution={256} frames={1}>
            <Lightformer form="rect" intensity={1.5} position={[0, 5, 4]} scale={[12, 3, 1]} color="#ffffff" />
            <Lightformer form="rect" intensity={1.0} position={[-7, 1, 3]} scale={[3, 8, 1]} color="#ffe9d6" />
            <Lightformer form="rect" intensity={0.8} position={[7, 0, 3]} scale={[3, 8, 1]} color="#dfe8ff" />
          </Environment>

        </Suspense>
      </Canvas>
    </div>
  );
}
