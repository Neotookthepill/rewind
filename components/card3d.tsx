"use client";

import { Suspense, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, RoundedBox } from "@react-three/drei";
import * as THREE from "three";

type TierKey = "common" | "rare" | "epic" | "legendary" | "mythic" | "god";

const TIERS: {
  key: TierKey;
  n: string;
  name: string;
  sub: string;
  accent: string;
  ink: string;
}[] = [
  { key: "common", n: "01", name: "Common", sub: "The Entry", accent: "#a99b86", ink: "#2a251d" },
  { key: "rare", n: "02", name: "Rare", sub: "The Invite", accent: "#0066ff", ink: "#dbe7f5" },
  { key: "epic", n: "03", name: "Epic", sub: "All Access", accent: "#a855f7", ink: "#f4e9ff" },
  { key: "legendary", n: "04", name: "Legendary", sub: "Backstage", accent: "#d4af37", ink: "#fbeccb" },
  { key: "mythic", n: "05", name: "Mythic", sub: "Inner Circle", accent: "#d8dce2", ink: "#1a1a1a" },
  { key: "god", n: "06", name: "God Tier", sub: "The One", accent: "#ffb347", ink: "#f4f0ff" },
];

const MATERIALS: Record<TierKey, Record<string, unknown>> = {
  common: { color: "#a99b86", metalness: 0.12, roughness: 0.86, clearcoat: 0.25, clearcoatRoughness: 0.7 },
  rare: { color: "#15191f", metalness: 0.92, roughness: 0.26, clearcoat: 1, clearcoatRoughness: 0.08, emissive: "#0066ff", emissiveIntensity: 0.08 },
  epic: { color: "#c4b5fd", metalness: 0.75, roughness: 0.12, iridescence: 1, iridescenceIOR: 1.4, clearcoat: 1, clearcoatRoughness: 0.05 },
  legendary: { color: "#1a1206", metalness: 1, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.06, emissive: "#d4af37", emissiveIntensity: 0.05 },
  mythic: { color: "#f5f5f0", metalness: 0.15, roughness: 0.05, transmission: 0.82, thickness: 0.7, ior: 1.5, clearcoat: 1 },
  god: { color: "#050508", metalness: 1, roughness: 0.07, emissive: "#5533aa", emissiveIntensity: 0.18, clearcoat: 1 },
};

const FW = 1024;
const FH = 1500;

function drawFace(tier: (typeof TIERS)[number], canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const ink = tier.ink;
  ctx.clearRect(0, 0, FW, FH);

  // ghost wordmark
  ctx.save();
  ctx.globalAlpha = 0.08;
  ctx.fillStyle = ink;
  ctx.font = '400 250px "Instrument Serif", Georgia, serif';
  ctx.textAlign = "center";
  ctx.fillText("REWIND", FW / 2, 300);
  ctx.restore();

  ctx.fillStyle = ink;
  ctx.textAlign = "left";
  ctx.font = '500 30px "JetBrains Mono", monospace';
  ctx.globalAlpha = 0.85;
  ctx.fillText(tier.n, 64, 96);

  ctx.textAlign = "right";
  ctx.fillText(tier.name.toUpperCase(), FW - 64, 96);
  ctx.globalAlpha = 0.55;
  ctx.font = '400 24px "JetBrains Mono", monospace';
  ctx.fillText(tier.sub.toUpperCase(), FW - 64, 132);

  // avatar
  ctx.globalAlpha = 1;
  const cx = FW / 2;
  const cy = 430;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, 86, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = "rgba(0,0,0,0.28)";
  ctx.fillRect(cx - 90, cy - 90, 180, 180);
  ctx.fillStyle = ink;
  ctx.globalAlpha = 0.85;
  ctx.beginPath();
  ctx.arc(cx, cy - 16, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(cx, cy + 66, 56, 46, 0, Math.PI, 0);
  ctx.fill();
  ctx.restore();
  ctx.globalAlpha = 0.35;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, 86, 0, Math.PI * 2);
  ctx.stroke();

  // handle
  ctx.globalAlpha = 0.95;
  ctx.fillStyle = ink;
  ctx.textAlign = "center";
  ctx.font = '600 40px "Inter Tight", sans-serif';
  ctx.fillText("@wake", cx, cy + 140);

  // score
  ctx.globalAlpha = 0.55;
  ctx.font = '400 22px "JetBrains Mono", monospace';
  ctx.fillText("RANK SCORE", cx, cy + 200);
  ctx.globalAlpha = 1;
  ctx.font = '500 120px "JetBrains Mono", monospace';
  ctx.fillText("1117", cx, cy + 310);

  // call block
  const bx = 64;
  const by = cy + 360;
  const bw = FW - 128;
  const bh = 360;
  ctx.globalAlpha = 0.16;
  ctx.fillStyle = ink;
  roundRect(ctx, bx, by, bw, bh, 24);
  ctx.fill();
  ctx.globalAlpha = 0.3;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2;
  roundRect(ctx, bx, by, bw, bh, 24);
  ctx.stroke();

  ctx.globalAlpha = 1;
  ctx.textAlign = "left";
  ctx.fillStyle = ink;
  ctx.font = '600 34px "JetBrains Mono", monospace';
  ctx.fillText("BTC", bx + 32, by + 62);

  ctx.globalAlpha = 0.9;
  ctx.fillStyle = "#2f7d52";
  roundRect(ctx, bx + bw - 150, by + 32, 118, 40, 8);
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.font = '500 22px "JetBrains Mono", monospace';
  ctx.textAlign = "center";
  ctx.fillText("LONG", bx + bw - 91, by + 60);

  ctx.textAlign = "left";
  ctx.globalAlpha = 0.55;
  ctx.fillStyle = ink;
  ctx.font = '400 20px "JetBrains Mono", monospace';
  ctx.fillText("ENTRY", bx + 32, by + 120);
  ctx.fillText("EXIT", bx + 32, by + 210);
  ctx.globalAlpha = 1;
  ctx.font = '500 32px "JetBrains Mono", monospace';
  ctx.fillText("38,430", bx + 32, by + 162);
  ctx.fillText("37,821", bx + 32, by + 252);

  // candles
  const cw = 260;
  const ch = 120;
  const cxs = bx + bw - cw - 40;
  const cys = by + 110;
  const vals = [38, 41, 39, 43, 40, 44, 46, 42, 47, 45, 48, 44, 41, 38, 36];
  const min = Math.min(...vals);
  const max = Math.max(...vals);
  for (let i = 0; i < vals.length - 1; i++) {
    const o = vals[i];
    const c = vals[i + 1];
    const x = cxs + (i / (vals.length - 1)) * cw;
    const yO = cys + ch - ((o - min) / (max - min || 1)) * ch;
    const yC = cys + ch - ((c - min) / (max - min || 1)) * ch;
    ctx.globalAlpha = 0.95;
    ctx.fillStyle = c >= o ? "#3f9d68" : "#c2261b";
    ctx.fillRect(x - 5, Math.min(yO, yC), 10, Math.max(4, Math.abs(yC - yO)));
  }

  ctx.globalAlpha = 1;
  ctx.fillStyle = "#3f9d68";
  ctx.textAlign = "right";
  ctx.font = '500 34px "JetBrains Mono", monospace';
  ctx.fillText("+64.8%", bx + bw - 32, by + 300);

  // stats
  const sy = by + bh + 60;
  ctx.globalAlpha = 0.35;
  ctx.strokeStyle = ink;
  ctx.beginPath();
  ctx.moveTo(64, sy - 34);
  ctx.lineTo(FW - 64, sy - 34);
  ctx.moveTo(64, sy + 74);
  ctx.lineTo(FW - 64, sy + 74);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(FW / 3, sy - 34);
  ctx.lineTo(FW / 3, sy + 74);
  ctx.moveTo((FW * 2) / 3, sy - 34);
  ctx.lineTo((FW * 2) / 3, sy + 74);
  ctx.stroke();

  const stats: [string, string][] = [
    ["58%", "ACCURACY"],
    ["12", "RUNS"],
    ["6d", "STREAK"],
  ];
  stats.forEach(([v, l], i) => {
    const x = (FW / 3) * (i + 0.5);
    ctx.globalAlpha = 1;
    ctx.fillStyle = ink;
    ctx.textAlign = "center";
    ctx.font = '500 36px "JetBrains Mono", monospace';
    ctx.fillText(v, x, sy + 20);
    ctx.globalAlpha = 0.55;
    ctx.font = '400 18px "JetBrains Mono", monospace';
    ctx.fillText(l, x, sy + 54);
  });

  // barcode + footer
  ctx.globalAlpha = 0.55;
  ctx.fillStyle = ink;
  for (let i = 0; i < 46; i++) {
    const w = i % 3 === 0 ? 3 : 1.5;
    ctx.fillRect(64 + i * 7, FH - 96, w, 46);
  }
  ctx.textAlign = "right";
  ctx.font = '400 26px "JetBrains Mono", monospace';
  ctx.fillText(tier.n + " / 06", FW - 100, FH - 60);
  ctx.font = 'italic 400 30px "Instrument Serif", Georgia, serif';
  ctx.fillText("R", FW - 56, FH - 60);
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function Card({ tier }: { tier: (typeof TIERS)[number] }) {
  const group = useRef<THREE.Group>(null);
  const target = useRef({ x: 0, y: 0 });

  useFrame((state, delta) => {
    const g = group.current;
    if (!g) return;
    const { x, y } = target.current;
    g.rotation.y += (x - g.rotation.y) * Math.min(1, delta * 4);
    g.rotation.x += (y - g.rotation.x) * Math.min(1, delta * 4);
    g.position.y = Math.sin(state.clock.elapsedTime * 0.6) * 0.04;
  });

  const mat = MATERIALS[tier.key];

  const faceTexture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = FW;
    canvas.height = FH;
    drawFace(tier, canvas);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    document.fonts?.ready.then(() => {
      drawFace(tier, canvas);
      tex.needsUpdate = true;
    });
    return tex;
  }, [tier]);

  useLayoutEffect(() => () => faceTexture.dispose(), [faceTexture]);

  return (
    <group
      ref={group}
      onPointerMove={(e) => {
        target.current = {
          x: (e.pointer.x ?? 0) * 0.45,
          y: -(e.pointer.y ?? 0) * 0.3,
        };
      }}
      onPointerOut={() => {
        target.current = { x: 0, y: 0 };
      }}
    >
      <RoundedBox args={[1.5, 2.2, 0.075]} radius={0.06} smoothness={8} castShadow>
        <meshPhysicalMaterial {...(mat as Record<string, never>)} />
      </RoundedBox>
      <mesh position={[0, 0, 0.045]}>
        <planeGeometry args={[1.42, 2.12]} />
        <meshStandardMaterial map={faceTexture} transparent roughness={0.55} metalness={0.05} />
      </mesh>
    </group>
  );
}

export function Card3D() {
  const [index, setIndex] = useState(1);
  const tier = TIERS[index];

  return (
    <div className="relative">
      <div className="h-[68vh] w-full">
        <Canvas
          dpr={[1, 2]}
          camera={{ position: [0, 0, 4.3], fov: 32 }}
          gl={{ antialias: true }}
          onCreated={({ gl }) => {
            gl.toneMapping = THREE.ACESFilmicToneMapping;
            gl.toneMappingExposure = 1.05;
          }}
        >
          <color attach="background" args={["#f2ede3"]} />
          <ambientLight intensity={0.35} />
          <directionalLight position={[3, 4, 5]} intensity={2.2} color="#fff6e8" />
          <directionalLight position={[-4, 1, 3]} intensity={1.4} color={tier.accent} />
          <directionalLight position={[0, -3, -4]} intensity={0.9} color="#ffffff" />

          <Suspense fallback={null}>
            <Card tier={tier} />
            <Environment resolution={256} frames={1}>
              <Lightformer form="rect" intensity={3} position={[0, 4, 3]} scale={[8, 4, 1]} color="#ffffff" />
              <Lightformer form="rect" intensity={2} position={[-5, 0, 2]} scale={[4, 8, 1]} color={tier.accent} />
              <Lightformer form="rect" intensity={1.4} position={[5, -1, 2]} scale={[4, 8, 1]} color="#ffe6cc" />
            </Environment>
          </Suspense>
        </Canvas>
      </div>

      <div className="mt-2 flex flex-wrap justify-center gap-2">
        {TIERS.map((t, i) => (
          <button
            key={t.key}
            onClick={() => setIndex(i)}
            className={`rounded-full border px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.16em] transition-colors ${
              i === index ? "border-ink bg-ink text-paper" : "border-ink/25 text-ink/70 hover:border-ink/60"
            }`}
          >
            {t.name}
          </button>
        ))}
      </div>
    </div>
  );
}
