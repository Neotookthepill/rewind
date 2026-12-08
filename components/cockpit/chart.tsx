"use client";

import { useEffect, useRef } from "react";

/**
 * The sealed tape: candles drawn on a canvas, lime for up, coral for down.
 * Deliberately dependency-free so the cockpit never waits on a library.
 */
export function CockpitChart({ candles, revealAt = 0.7 }: { candles: number[]; revealAt?: number }) {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || candles.length === 0) return;
    const parent = canvas.parentElement;
    if (!parent) return;

    const draw = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = parent.clientWidth;
      const h = parent.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      const pad = { l: 46, r: 64, t: 96, b: 34 };
      const iw = w - pad.l - pad.r;
      const ih = h - pad.t - pad.b;
      const min = Math.min(...candles);
      const max = Math.max(...candles);
      const span = max - min || 1;
      const y = (v: number) => pad.t + ih - ((v - min) / span) * ih;
      const step = iw / candles.length;
      const bw = Math.max(3, step * 0.52);

      // grid
      ctx.strokeStyle = "rgba(37,42,46,0.55)";
      ctx.lineWidth = 1;
      for (let i = 0; i <= 4; i++) {
        const gy = pad.t + (ih / 4) * i;
        ctx.beginPath();
        ctx.moveTo(pad.l, gy);
        ctx.lineTo(w - pad.r, gy);
        ctx.stroke();
        ctx.fillStyle = "#5f686d";
        ctx.font = "9px 'JetBrains Mono', monospace";
        ctx.textAlign = "right";
        ctx.fillText((max - (span / 4) * i).toFixed(2), w - pad.r + 52, gy + 3);
      }

      // "you are here" marker
      const revealX = pad.l + iw * revealAt;
      ctx.strokeStyle = "rgba(216,255,63,0.55)";
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(revealX, pad.t);
      ctx.lineTo(revealX, pad.t + ih);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "#d8ff3f";
      ctx.fillRect(revealX + 4, pad.t + 8, 92, 18);
      ctx.fillStyle = "#090b0c";
      ctx.font = "9px 'JetBrains Mono', monospace";
      ctx.textAlign = "left";
      ctx.fillText("YOU ARE HERE", revealX + 10, pad.t + 20);

      // candles
      candles.forEach((v, i) => {
        const prev = i === 0 ? v : candles[i - 1];
        const up = v >= prev;
        const x = pad.l + step * i + step / 2;
        const top = y(Math.max(v, prev));
        const bottom = y(Math.min(v, prev));
        ctx.fillStyle = up ? "#d8ff3f" : "#ff563b";
        ctx.globalAlpha = x > revealX ? 0.45 : 1;
        ctx.fillRect(x - bw / 2, top, bw, Math.max(2, bottom - top));
        // wick
        ctx.fillRect(x - 1, top - 6, 2, bottom - top + 12);
      });
      ctx.globalAlpha = 1;

      // last price tag
      const last = candles[candles.length - 1];
      ctx.fillStyle = "#d8ff3f";
      ctx.fillRect(w - pad.r + 4, y(last) - 9, 56, 18);
      ctx.fillStyle = "#090b0c";
      ctx.font = "10px 'JetBrains Mono', monospace";
      ctx.textAlign = "left";
      ctx.fillText(last.toFixed(1), w - pad.r + 8, y(last) + 3);
    };

    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(parent);
    return () => ro.disconnect();
  }, [candles, revealAt]);

  return <canvas ref={ref} className="ck-chart" />;
}
