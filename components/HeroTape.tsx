"use client";

import { useEffect, useRef } from "react";

/**
 * Full-bleed animated tape behind the hero.
 * A synthetic price line that drifts, with a scan highlight and a soft glow.
 * Synthetic on purpose — today's challenge chart must stay hidden.
 */
export function HeroTape() {
  const ref = useRef<HTMLCanvasElement | null>(null);
  const raf = useRef(0);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // deterministic random walk, wide enough to wrap seamlessly
    const N = 520;
    const pts: number[] = [];
    let v = 0.42;
    let velocity = 0;
    let seed = 7;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647 - 0.5;
    };
    for (let i = 0; i < N; i++) {
      velocity = velocity * 0.965 + rand() * 0.012;
      v = Math.min(0.92, Math.max(0.08, v + velocity));
      pts.push(v);
    }

    let width = 0;
    let height = 0;
    let dpr = 1;

    const resize = () => {
      const rect = canvas.parentElement?.getBoundingClientRect();
      width = rect?.width ?? window.innerWidth;
      height = rect?.height ?? window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    };

    resize();
    const observer = new ResizeObserver(resize);
    if (canvas.parentElement) observer.observe(canvas.parentElement);

    const span = width * 1.6;
    const step = span / (N - 1);

    const draw = (time: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const offset = reduced ? 0 : (time * 0.018) % span;
      const y = (p: number) => height * (0.93 - p * 0.40);

      // glow behind the curve
      const glow = ctx.createRadialGradient(width * 0.62, height * 0.5, 0, width * 0.62, height * 0.5, width * 0.55);
      glow.addColorStop(0, "rgba(198,255,61,0.10)");
      glow.addColorStop(0.55, "rgba(198,255,61,0.03)");
      glow.addColorStop(1, "rgba(198,255,61,0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      const stroke = ctx.createLinearGradient(0, 0, width, 0);
      stroke.addColorStop(0, "rgba(198,255,61,0)");
      stroke.addColorStop(0.25, "rgba(198,255,61,0.28)");
      stroke.addColorStop(0.72, "rgba(198,255,61,0.42)");
      stroke.addColorStop(1, "rgba(198,255,61,0)");

      for (const pass of [0, 1]) {
        ctx.beginPath();
        for (let i = 0; i < N; i++) {
          const x = i * step - offset + pass * span;
          const py = y(pts[i]);
          if (i === 0) ctx.moveTo(x, py);
          else ctx.lineTo(x, py);
        }
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 1.5;
        ctx.lineJoin = "round";
        ctx.shadowColor = "rgba(198,255,61,0.35)";
        ctx.shadowBlur = 18;
        ctx.stroke();
        ctx.shadowBlur = 0;
      }

      // the "now" dot
      if (!reduced) {
        const t = (time * 0.018) % span;
        const idx = Math.round((t / span) * (N - 1)) % N;
        const x = idx * step;
        const py = y(pts[idx]);
        ctx.beginPath();
        ctx.arc(x, py, 7, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(198,255,61,0.12)";
        ctx.fill();
        ctx.beginPath();
        ctx.arc(x, py, 2.6, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(214,255,120,0.9)";
        ctx.fill();
      }

      raf.current = requestAnimationFrame(draw);
    };

    raf.current = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf.current);
      observer.disconnect();
    };
  }, []);

  return <canvas ref={ref} className="hero-tape" aria-hidden />;
}
