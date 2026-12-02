"use client";

import { useEffect, useRef } from "react";

export type Marker = { index: number; type: "in" | "out" };

type Props = {
  theme?: "dark" | "paper";
  candles: number[];
  progress: number;
  markers?: Marker[];
  future?: number[];
  height?: number;
  animate?: boolean;
  showDot?: boolean;
};

const LIME = "#c6ff3d";
const GREEN = "#35e08f";
const RED = "#ff5d6c";
const GRID = "rgba(255,255,255,0.05)";
const TEXT = "#5b6274";

export function fmtPrice(p: number): string {
  if (!Number.isFinite(p)) return "—";
  if (p >= 1000) return p.toLocaleString("en-US", { maximumFractionDigits: 0 });
  if (p >= 10) return p.toFixed(2);
  if (p >= 1) return p.toFixed(3);
  if (p >= 0.01) return p.toFixed(4);
  if (p >= 0.0001) return p.toFixed(6);
  return p.toPrecision(3);
}

export function PriceChart({
  theme = "dark",
  candles,
  progress,
  markers = [],
  future = [],
  height = 460,
  animate = true,
  showDot = true,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const animRef = useRef({ from: 0, to: 0, raf: 0 });
  const dataRef = useRef({ candles, future, markers, progress, showDot });

  dataRef.current = { candles, future, markers, progress, showDot };

  const P =
    theme === "paper"
      ? {
          grid: "rgba(11,11,12,0.07)",
          text: "#857e73",
          base: "rgba(11,11,12,0.18)",
          up: "#0f7a4a",
          down: "#c2261b",
          area: ["rgba(15,122,74,0.10)", "rgba(15,122,74,0)"],
          future: "rgba(11,11,12,0.28)",
          markerOut: "rgba(11,11,12,0.35)",
        }
      : {
          grid: "rgba(255,255,255,0.05)",
          text: "#5b6274",
          base: "rgba(255,255,255,0.16)",
          up: "#c6ff3d",
          down: "#ff5d6c",
          area: ["rgba(198,255,61,0.16)", "rgba(198,255,61,0)"],
          future: "rgba(255,255,255,0.28)",
          markerOut: "rgba(255,255,255,0.5)",
        };

  const draw = (p: number) => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;

    const { candles: prices, future: fut, markers: marks, showDot: dot } = dataRef.current;
    if (prices.length < 2) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = wrap.clientWidth;
    const h = wrap.clientHeight;
    if (w === 0 || h === 0) return;

    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const padL = 12;
    const padR = 72;
    const padT = 26;
    const padB = 26;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;

    const all = fut.length ? [...prices, ...fut] : prices;
    const n = all.length;
    let min = Infinity;
    let max = -Infinity;
    for (const v of all) {
      if (v < min) min = v;
      if (v > max) max = v;
    }
    if (!Number.isFinite(min) || !Number.isFinite(max) || max === min) return;

    const spread = max - min;
    min -= spread * 0.08;
    max += spread * 0.08;

    const x = (i: number) => padL + (i / (n - 1)) * plotW;
    const y = (v: number) => padT + (1 - (v - min) / (max - min)) * plotH;

    // grid + price labels
    ctx.font = "10px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    for (let g = 0; g <= 4; g++) {
      const value = min + ((max - min) * g) / 4;
      const gy = y(value);
      ctx.strokeStyle = P.grid;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(padL, gy + 0.5);
      ctx.lineTo(padL + plotW, gy + 0.5);
      ctx.stroke();
      ctx.fillStyle = P.text;
      ctx.fillText(fmtPrice(value), padL + plotW + 10, gy);
    }

    // start baseline
    const baseY = y(prices[0]);
    ctx.save();
    ctx.setLineDash([4, 5]);
    ctx.strokeStyle = P.base;
    ctx.beginPath();
    ctx.moveTo(padL, baseY);
    ctx.lineTo(padL + plotW, baseY);
    ctx.stroke();
    ctx.restore();

    const upto = Math.max(0, Math.min(n - 1, p));
    const lastIdx = Math.floor(upto);
    const frac = upto - lastIdx;

    type Pt = { px: number; py: number };
    const points: Pt[] = [];
    for (let i = 0; i <= lastIdx; i++) points.push({ px: x(i), py: y(all[i]) });
    if (frac > 0 && lastIdx + 1 < n) {
      const v = all[lastIdx] + (all[lastIdx + 1] - all[lastIdx]) * frac;
      points.push({ px: x(upto), py: y(v) });
    }

    if (points.length > 1) {
      // area
      const area = ctx.createLinearGradient(0, padT, 0, padT + plotH);
      area.addColorStop(0, P.area[0]);
      area.addColorStop(1, P.area[1]);
      ctx.beginPath();
      ctx.moveTo(points[0].px, padT + plotH);
      for (const pt of points) ctx.lineTo(pt.px, pt.py);
      ctx.lineTo(points[points.length - 1].px, padT + plotH);
      ctx.closePath();
      ctx.fillStyle = area;
      ctx.fill();

      // line
      const rising = all[Math.min(lastIdx, n - 1)] >= prices[0];
      const grad = ctx.createLinearGradient(padL, 0, padL + plotW, 0);
      grad.addColorStop(0, rising ? (theme === "paper" ? "rgba(15,122,74,0.35)" : "rgba(198,255,61,0.55)") : (theme === "paper" ? "rgba(194,38,27,0.35)" : "rgba(255,93,108,0.55)"));
      grad.addColorStop(1, rising ? P.up : P.down);

      ctx.beginPath();
      ctx.moveTo(points[0].px, points[0].py);
      for (let i = 1; i < points.length; i++) ctx.lineTo(points[i].px, points[i].py);
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2;
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      ctx.shadowColor = rising ? "rgba(120,180,120,0.18)" : "rgba(194,38,27,0.18)";
      ctx.shadowBlur = 14;
      ctx.stroke();
      ctx.shadowBlur = 0;

      // future continuation (result page)
      if (fut.length && p >= prices.length - 1.01) {
        ctx.beginPath();
        ctx.moveTo(x(prices.length - 1), y(prices[prices.length - 1]));
        for (let i = 0; i < fut.length; i++) ctx.lineTo(x(prices.length + i), y(fut[i]));
        ctx.setLineDash([3, 4]);
        ctx.strokeStyle = P.future;
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // markers
      for (const marker of marks) {
        if (marker.index > lastIdx) continue;
        const px = x(marker.index);
        const py = y(all[marker.index]);
        ctx.beginPath();
        ctx.arc(px, py, 2.6, 0, Math.PI * 2);
        ctx.fillStyle = marker.type === "in" ? P.up : P.markerOut;
        ctx.fill();
      }
    }

    // current point
    if (dot && points.length) {
      const last = points[points.length - 1];
      const rising = all[Math.min(lastIdx, n - 1)] >= prices[0];
      const color = rising ? P.up : P.down;
      ctx.beginPath();
      ctx.arc(last.px, last.py, 9, 0, Math.PI * 2);
      ctx.fillStyle = rising ? (theme === "paper" ? "rgba(15,122,74,0.12)" : "rgba(198,255,61,0.14)") : "rgba(194,38,27,0.12)";
      ctx.fill();
      ctx.beginPath();
      ctx.arc(last.px, last.py, 3.2, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = 12;
      ctx.fill();
      ctx.shadowBlur = 0;
    }
  };

  useEffect(() => {
    const from = animRef.current.to;
    const to = progress;
    animRef.current.to = to;

    if (!animate || Math.abs(to - from) < 0.001) {
      draw(to);
      return;
    }

    const start = performance.now();
    const duration = 620;
    const frame = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      draw(from + (to - from) * eased);
      if (t < 1) animRef.current.raf = requestAnimationFrame(frame);
    };

    cancelAnimationFrame(animRef.current.raf);
    animRef.current.raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(animRef.current.raf);
  }, [progress, animate, candles, future, markers]);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const observer = new ResizeObserver(() => draw(animRef.current.to));
    observer.observe(wrap);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={wrapRef} style={{ width: "100%", height }}>
      <canvas ref={canvasRef} className="chart-canvas" aria-label="Price chart" />
    </div>
  );
}
