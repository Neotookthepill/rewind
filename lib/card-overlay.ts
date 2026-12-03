import type { CardData, TierConfig } from "./card-tiers";
import { ZONES } from "./card-zones";

const W = 1200;
const H = 1800;

const cache = new Map<string, HTMLCanvasElement>();

function fill(ctx: CanvasRenderingContext2D, hex: string) {
  ctx.fillStyle = hex;
}

export function drawOverlay(tier: TierConfig, data: CardData): HTMLCanvasElement {
  const key = `${tier.key}:${data.id}:${data.score}:${data.runs}:${data.accuracy}:${data.streak}`;
  const hit = cache.get(key);
  if (hit) return hit;

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;
  const z = ZONES[tier.key];
  const ink = z.fieldsHex ?? tier.ink;
  const scoreHex = z.scoreHex ?? (z.scoreColor === "accent" ? tier.accent : ink);

  const px = (v: number) => v * W;
  const py = (v: number) => v * H;

  // score
  const [sx, sy, sw, sh] = [px(z.score.x), py(z.score.y), px(z.score.w), py(z.score.h)];
  const size = px(0.26) * (z.scoreScale ?? 1);
  ctx.save();
  ctx.font = `400 ${size}px "Instrument Serif", Georgia, serif`;
  ctx.textBaseline = "middle";
  ctx.textAlign = z.align === "center" ? "center" : z.align === "right" ? "right" : "left";
  fill(ctx, scoreHex);
  const tx = z.align === "center" ? sx + sw / 2 : z.align === "right" ? sx + sw : sx;
  ctx.fillText(String(data.score), tx, sy + sh / 2);
  ctx.restore();

  // stats
  const values = [`${data.accuracy}%`, String(data.runs), `${data.streak}d`];
  const labels = ["ACCURACY", "RUNS", "STREAK"];
  z.stats.forEach((zone, i) => {
    const [x, y, w, h] = [px(zone.x), py(zone.y), px(zone.w), py(zone.h)];
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    fill(ctx, ink);
    ctx.globalAlpha = 0.95;
    ctx.font = `500 ${px(0.064)}px "JetBrains Mono", monospace`;
    ctx.fillText(values[i], x + w / 2, y);
    ctx.globalAlpha = 0.55;
    ctx.font = `400 ${px(0.024)}px "JetBrains Mono", monospace`;
    ctx.fillText(labels[i], x + w / 2, y + h * 0.95);
    ctx.restore();
  });

  // proof
  if (z.proof) {
    const [x, y, w] = [px(z.proof.x), py(z.proof.y), px(z.proof.w)];
    ctx.save();
    fill(ctx, z.proofHex ?? ink);
    ctx.globalAlpha = z.proofHex ? 0.85 : 0.7;
    ctx.font = `400 ${px(0.027)}px "JetBrains Mono", monospace`;
    ctx.textAlign = z.align === "center" ? "center" : "left";
    ctx.textBaseline = "middle";
    ctx.fillText(`PROOF ${data.proof}`, z.align === "center" ? x + w / 2 : x, y + py(0.015));
    ctx.restore();
  }

  // handle
  if (z.handle) {
    ctx.save();
    fill(ctx, ink);
    ctx.globalAlpha = 0.9;
    ctx.font = `600 ${px(0.042)}px "Inter Tight", sans-serif`;
    ctx.textBaseline = "middle";
    ctx.fillText(data.handle, px(z.handle.x), py(z.handle.y) + py(0.015));
    ctx.restore();
  }

  // rank
  if (z.rank) {
    ctx.save();
    fill(ctx, z.proofHex ?? ink);
    ctx.globalAlpha = 0.75;
    ctx.font = `400 ${px(0.027)}px "JetBrains Mono", monospace`;
    ctx.textBaseline = "middle";
    ctx.fillText(`RANK #${data.rank}`, px(z.rank.x), py(z.rank.y) + py(0.015));
    ctx.restore();
  }

  cache.set(key, canvas);

  if (typeof document !== "undefined" && document.fonts?.status !== "loaded") {
    document.fonts.ready.then(() => cache.delete(key));
  }

  return canvas;
}
