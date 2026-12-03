import * as THREE from "three";
import type { CardData, TierConfig } from "./card-tiers";

const W = 1024;
const H = 1536;
const HW = 512;
const HH = 768;

const cache = new Map<string, { map: THREE.CanvasTexture; normalMap: THREE.CanvasTexture; roughnessMap: THREE.CanvasTexture }>();

function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

function noise(ctx: CanvasRenderingContext2D, w: number, h: number, alpha: number, size = 2) {
  for (let i = 0; i < (w * h) / (size * size * 6); i++) {
    const x = Math.random() * w;
    const y = Math.random() * h;
    ctx.fillStyle = `rgba(0,0,0,${Math.random() * alpha})`;
    ctx.fillRect(x, y, size, size);
  }
}

function guilloche(ctx: CanvasRenderingContext2D, w: number, h: number, color: string, alpha: number) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.1;
  const cx = w / 2;
  const cy = h * 0.42;
  for (let r = 40; r < w * 0.72; r += 9) {
    ctx.beginPath();
    for (let a = 0; a <= Math.PI * 2 + 0.01; a += 0.06) {
      const rr = r + Math.sin(a * 14) * 5 + Math.cos(a * 6) * 3;
      const x = cx + Math.cos(a) * rr;
      const y = cy + Math.sin(a) * rr * 1.15;
      if (a === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.restore();
}

function strata(ctx: CanvasRenderingContext2D, w: number, h: number, color: string, count: number, alpha: number) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  for (let i = 0; i < count; i++) {
    const y0 = (i / count) * h;
    ctx.lineWidth = 0.8 + (i % 4) * 0.35;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 12) {
      const y = y0 + Math.sin(x / 90 + i) * 12 + Math.sin(x / 34 + i * 2) * 4;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.restore();
}

function topo(ctx: CanvasRenderingContext2D, w: number, h: number, color: string) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.globalAlpha = 0.5;
  const cx = w * 0.5;
  const cy = h * 0.55;
  for (let r = 30; r < w * 0.66; r += 16) {
    ctx.lineWidth = 1 + (r % 48 === 0 ? 0.8 : 0);
    ctx.beginPath();
    for (let a = 0; a <= Math.PI * 2 + 0.01; a += 0.04) {
      const rr = r + Math.sin(a * 5 + r) * 16 + Math.cos(a * 9) * 7;
      const x = cx + Math.cos(a) * rr;
      const y = cy + Math.sin(a) * rr * 0.78;
      if (a === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.restore();
}

function chartPath(ctx: CanvasRenderingContext2D, prices: number[], x: number, y: number, w: number, h: number) {
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const span = max - min || 1;
  ctx.beginPath();
  prices.forEach((p, i) => {
    const px = x + (i / (prices.length - 1)) * w;
    const py = y + h - ((p - min) / span) * h;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  });
}

function paintAlbedo(tier: TierConfig, data: CardData) {
  const c = canvas(W, H);
  const ctx = c.getContext("2d")!;
  const { ink, accent, paper, body, curve } = tier;

  // ---- surface
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, W, H);

  if (curve === "printed") {
    noise(ctx, W, H, 0.10, 2);
    ctx.globalAlpha = 0.16;
    for (let i = 0; i < 26; i++) {
      ctx.fillStyle = i % 3 === 0 ? "#8c2a17" : "#1d1a16";
      const r = 10 + Math.random() * 46;
      ctx.beginPath();
      ctx.arc(Math.random() * W, Math.random() * H * 0.5, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.strokeStyle = "rgba(33,29,24,0.35)";
    ctx.lineWidth = 8;
    ctx.strokeRect(14, 14, W - 28, H - 28);
  }

  if (curve === "verified") {
    guilloche(ctx, W, H, "#1b3fd0", 0.22);
    ctx.globalAlpha = 0.10;
    strata(ctx, W, H, "#1b3fd0", 10, 0.5);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = "rgba(27,63,208,0.55)";
    ctx.lineWidth = 6;
    ctx.strokeRect(18, 18, W - 36, H - 36);
    // verification window
    ctx.fillStyle = "rgba(27,63,208,0.18)";
    ctx.fillRect(W - 210, 60, 150, 150);
    ctx.strokeStyle = "rgba(27,63,208,0.6)";
    ctx.lineWidth = 2;
    ctx.strokeRect(W - 210, 60, 150, 150);
  }

  if (curve === "layered") {
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, "#efe9fb");
    g.addColorStop(0.45, "#dcd6f7");
    g.addColorStop(0.75, "#cfe6f7");
    g.addColorStop(1, "#e8f3fb");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 0.35;
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = i === 0 ? "rgba(176,124,255,0.35)" : i === 1 ? "rgba(80,220,255,0.28)" : "rgba(255,255,255,0.4)";
      ctx.save();
      ctx.translate(W * 0.5, H * (0.2 + i * 0.22));
      ctx.rotate(-0.5);
      ctx.fillRect(-W, -90, W * 2, 180);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }

  if (curve === "archived") {
    ctx.fillStyle = "#d8351b";
    ctx.fillRect(0, 0, W, H);
    strata(ctx, W, H, "#7d1c08", 42, 0.35);
    noise(ctx, W, H, 0.06, 2);
    // silver seal
    ctx.save();
    ctx.globalAlpha = 0.9;
    const sg = ctx.createRadialGradient(W - 170, H - 320, 10, W - 170, H - 320, 80);
    sg.addColorStop(0, "#f2f2f2");
    sg.addColorStop(0.6, "#b9b9b9");
    sg.addColorStop(1, "#7c7c7c");
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.arc(W - 170, H - 320, 74, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#4a4a4a";
    ctx.font = '600 26px "JetBrains Mono", monospace';
    ctx.textAlign = "center";
    ctx.fillText("R", W - 170, H - 312);
    ctx.font = '500 12px "JetBrains Mono", monospace';
    ctx.fillText("PROOF", W - 170, H - 290);
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  if (curve === "sculpted") {
    const g = ctx.createLinearGradient(0, 0, W * 0.4, H);
    g.addColorStop(0, "#f4efe4");
    g.addColorStop(1, "#e2dacb");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    topo(ctx, W, H, "#b9ae98");
    ctx.globalAlpha = 0.35;
    topo(ctx, W, H, "#ffffff");
    ctx.globalAlpha = 1;
    // frosted window
    ctx.save();
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = "#fbf8f1";
    ctx.beginPath();
    ctx.ellipse(W * 0.52, H * 0.52, 250, 300, -0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (curve === "absolute") {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "rgba(228,223,214,0.10)";
    ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 0.25;
    strata(ctx, W, H, "#8f8a80", 60, 0.5);
    ctx.globalAlpha = 0.12;
    strata(ctx, W, H, "#e0431f", 12, 0.8);
    ctx.globalAlpha = 1;
  }

  // ---- content
  ctx.textAlign = "left";
  ctx.fillStyle = ink;

  // header
  ctx.globalAlpha = 0.9;
  ctx.font = '700 34px "Inter Tight", sans-serif';
  ctx.fillText("REWIND", 64, 96);
  ctx.globalAlpha = 0.5;
  ctx.font = '400 15px "JetBrains Mono", monospace';
  ctx.fillText("RANK / CREDENTIAL SERIES", 64, 122);
  ctx.globalAlpha = 0.85;
  ctx.textAlign = "right";
  ctx.fillText(tier.n, W - 64, 96);
  ctx.textAlign = "left";

  // tier label
  ctx.globalAlpha = 1;
  if (tier.key === "common") {
    ctx.strokeStyle = ink;
    ctx.lineWidth = 3;
    ctx.strokeRect(64, 170, 240, 62);
  }
  ctx.font = '700 40px "Inter Tight", sans-serif';
  ctx.fillText(tier.name, 78, 214);
  ctx.globalAlpha = 0.6;
  ctx.font = '400 15px "JetBrains Mono", monospace';
  ctx.fillText(tier.sub, 78, 262);

  // market curve
  ctx.save();
  ctx.globalAlpha = curve === "absolute" ? 0.9 : 0.85;
  ctx.strokeStyle = accent;
  ctx.lineWidth = curve === "sculpted" ? 5 : 3.4;
  ctx.lineJoin = "round";
  chartPath(ctx, data.prices, 78, 300, W - 156, 330);
  ctx.stroke();
  if (curve === "absolute") {
    ctx.globalAlpha = 0.35;
    ctx.strokeStyle = "#efe9dc";
    chartPath(ctx, data.prices.map((p, i) => p + Math.sin(i) * 4), 78, 300, W - 156, 330);
    ctx.stroke();
  }
  ctx.restore();

  // score
  ctx.textAlign = "left";
  ctx.fillStyle = accent;
  ctx.font = '400 250px "Instrument Serif", Georgia, serif';
  const score = String(data.score);
  ctx.fillText(score, 58, 900);

  // handle + rank
  ctx.fillStyle = ink;
  ctx.globalAlpha = 0.95;
  ctx.font = '600 34px "Inter Tight", sans-serif';
  ctx.fillText(data.handle, 78, 960);
  ctx.globalAlpha = 0.55;
  ctx.font = '400 16px "JetBrains Mono", monospace';
  ctx.fillText(`RANK #${data.rank}`, 78, 992);

  // stats
  const sy = 1080;
  ctx.globalAlpha = 0.3;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(78, sy - 46);
  ctx.lineTo(W - 78, sy - 46);
  ctx.moveTo(78, sy + 66);
  ctx.lineTo(W - 78, sy + 66);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(W / 3, sy - 46);
  ctx.lineTo(W / 3, sy + 66);
  ctx.moveTo((W * 2) / 3, sy - 46);
  ctx.lineTo((W * 2) / 3, sy + 66);
  ctx.stroke();

  const stats: [string, string][] = [
    [`${data.accuracy}%`, "ACCURACY"],
    [String(data.runs), "RUNS"],
    [`${data.streak}d`, "STREAK"],
  ];
  stats.forEach(([v, l], i) => {
    const x = (W / 3) * (i + 0.5);
    ctx.textAlign = "center";
    ctx.globalAlpha = 1;
    ctx.fillStyle = ink;
    ctx.font = '500 44px "JetBrains Mono", monospace';
    ctx.fillText(v, x, sy + 24);
    ctx.globalAlpha = 0.55;
    ctx.font = '400 16px "JetBrains Mono", monospace';
    ctx.fillText(l, x, sy + 56);
  });

  // proof / entry
  ctx.textAlign = "left";
  ctx.globalAlpha = 0.75;
  ctx.fillStyle = ink;
  ctx.font = '400 20px "JetBrains Mono", monospace';
  ctx.fillText(`PROOF ${data.proof}`, 78, 1210);
  ctx.fillText(`${data.asset}  ${data.entry} → ${data.exit}`, 78, 1248);
  ctx.globalAlpha = 0.45;
  ctx.font = '400 15px "JetBrains Mono", monospace';
  ctx.fillText(data.id, 78, 1282);

  // barcode
  ctx.globalAlpha = 0.7;
  ctx.fillStyle = ink;
  for (let i = 0; i < 52; i++) {
    const w = i % 3 === 0 ? 4 : 2;
    ctx.fillRect(78 + i * 8.4, H - 150, w, 54);
  }
  ctx.textAlign = "right";
  ctx.globalAlpha = 0.55;
  ctx.font = '400 18px "JetBrains Mono", monospace';
  ctx.fillText(tier.n + " / 06", W - 78, H - 108);
  ctx.font = 'italic 400 26px "Instrument Serif", Georgia, serif';
  ctx.fillText("R", W - 78, H - 64);

  return c;
}

function paintHeight(tier: TierConfig) {
  const c = canvas(HW, HH);
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, HW, HH);

  const dot = (x: number, y: number, r: number, v: number) => {
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  };

  if (tier.curve === "printed") {
    for (let i = 0; i < 4200; i++) dot(Math.random() * HW, Math.random() * HH, 1 + Math.random() * 2, 100 + Math.random() * 90);
  } else if (tier.curve === "verified") {
    guilloche(ctx, HW, HH, "#d8d8d8", 0.9);
  } else if (tier.curve === "layered") {
    for (let i = 0; i < 700; i++) dot(Math.random() * HW, Math.random() * HH, 2 + Math.random() * 5, 120 + Math.random() * 40);
  } else if (tier.curve === "archived") {
    strata(ctx, HW, HH, "#d0d0d0", 46, 0.9);
  } else if (tier.curve === "sculpted") {
    topo(ctx, HW, HH, "#e8e8e8");
    topo(ctx, HW, HH, "#404040");
  } else {
    for (let i = 0; i < 900; i++) dot(Math.random() * HW, Math.random() * HH, 1 + Math.random() * 1.6, 120 + Math.random() * 30);
  }

  return c;
}

function heightToNormal(height: HTMLCanvasElement): HTMLCanvasElement {
  const ctx = height.getContext("2d")!;
  const src = ctx.getImageData(0, 0, height.width, height.height).data;
  const out = canvas(height.width, height.height);
  const octx = out.getContext("2d")!;
  const img = octx.createImageData(height.width, height.height);
  const w = height.width;
  const h = height.height;
  const strength = 2.2;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const l = src[(y * w + Math.max(0, x - 1)) * 4] / 255;
      const r = src[(y * w + Math.min(w - 1, x + 1)) * 4] / 255;
      const u = src[(Math.max(0, y - 1) * w + x) * 4] / 255;
      const d = src[(Math.min(h - 1, y + 1) * w + x) * 4] / 255;
      const nx = (l - r) * strength;
      const ny = (u - d) * strength;
      const nz = 1;
      const len = Math.sqrt(nx * nx + ny * ny + nz * nz);
      img.data[i] = ((nx / len) * 0.5 + 0.5) * 255;
      img.data[i + 1] = ((ny / len) * 0.5 + 0.5) * 255;
      img.data[i + 2] = ((nz / len) * 0.5 + 0.5) * 255;
      img.data[i + 3] = 255;
    }
  }
  octx.putImageData(img, 0, 0);
  return out;
}

export function getCardTextures(tier: TierConfig, data: CardData) {
  const key = `${tier.key}:${data.id}:${data.score}`;
  const hit = cache.get(key);
  if (hit) return hit;

  const map = new THREE.CanvasTexture(paintAlbedo(tier, data));
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;

  const normalMap = new THREE.CanvasTexture(heightToNormal(paintHeight(tier)));
  normalMap.anisotropy = 4;

  const roughCanvas = paintHeight(tier);
  const rctx = roughCanvas.getContext("2d")!;
  const rimg = rctx.getImageData(0, 0, roughCanvas.width, roughCanvas.height);
  for (let i = 0; i < rimg.data.length; i += 4) {
    const v = 255 - rimg.data[i] * 0.6;
    rimg.data[i] = v;
    rimg.data[i + 1] = v;
    rimg.data[i + 2] = v;
  }
  rctx.putImageData(rimg, 0, 0);
  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.anisotropy = 4;

  const entry = { map, normalMap, roughnessMap };
  cache.set(key, entry);
  return entry;
}
