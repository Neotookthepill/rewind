"use client";

import { useEffect, useRef, useState } from "react";

/** Full-bleed market curtain behind the hero: the market is the backdrop. */
export function CandleCurtain({ candles, liveId = "bitcoin" }: { candles: number[]; liveId?: string }) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  const [series, setSeries] = useState(candles);

  // the last candle follows the live price, like the handoff asks
  useEffect(() => {
    let alive = true;
    const tick = async () => {
      try {
        const res = await fetch("/api/live/quote", { cache: "no-store" });
        const data = (await res.json()) as { quotes: { id: string; price: number }[] };
        const q = data.quotes?.find((x) => x.id === liveId);
        if (!alive || !q) return;
        setSeries((prev) => {
          if (!prev.length) return prev;
          const next = [...prev];
          next[next.length - 1] = q.price;
          return next;
        });
      } catch {
        // keep the last frame
      }
    };
    tick();
    const t = setInterval(tick, 10000);
    return () => {
      alive = false;
      clearInterval(t);
    };
  }, [liveId]);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || !series.length) return;
    const draw = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      const min = Math.min(...series);
      const max = Math.max(...series);
      const span = max - min || 1;
      const pad = 60;
      const y = (v: number) => h - pad - ((v - min) / span) * (h - pad * 2);
      const step = w / series.length;
      const bw = Math.max(4, step * 0.34);

      // live price line + tag: the market is being written as you watch
      const lastPrice = series[series.length - 1];
      const ly = y(lastPrice);
      ctx.strokeStyle = "rgba(216,255,63,0.55)";
      ctx.setLineDash([6, 6]);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, ly);
      ctx.lineTo(w - 96, ly);
      ctx.stroke();
      ctx.setLineDash([]);

      series.forEach((v, i) => {
        const prev = i === 0 ? v : series[i - 1];
        const up = v >= prev;
        const x = step * i + step / 2;
        const top = y(Math.max(v, prev));
        const bottom = y(Math.min(v, prev));
        const grad = ctx.createLinearGradient(0, top, 0, bottom + 40);
        grad.addColorStop(0, up ? "rgba(216,255,63,1)" : "rgba(255,86,59,1)");
        grad.addColorStop(1, up ? "rgba(216,255,63,0.28)" : "rgba(255,86,59,0.28)");
        ctx.fillStyle = grad;
        ctx.fillRect(x - bw / 2, top, bw, Math.max(3, bottom - top));
        ctx.fillRect(x - 1, top - 18, 2, bottom - top + 36);
      });

      // price tag on the right edge, updated with every poll
      const tagW = 96;
      ctx.fillStyle = "#d8ff3f";
      ctx.fillRect(w - tagW, ly - 14, tagW, 28);
      ctx.fillStyle = "#080a0b";
      ctx.font = "600 13px 'JetBrains Mono', monospace";
      ctx.textAlign = "left";
      ctx.fillText(`$${lastPrice >= 1000 ? lastPrice.toLocaleString("en-US", { maximumFractionDigits: 0 }) : lastPrice.toFixed(2)}`, w - tagW + 10, ly + 5);
    };
    draw();
    window.addEventListener("resize", draw);
    return () => window.removeEventListener("resize", draw);
  }, [series]);

  return <canvas ref={ref} className="ck-curtain" aria-hidden />;
}
