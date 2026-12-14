"use client";

/**
 * Tiny synthesised sound design — no assets, no network.
 * Browsers require a gesture before audio can start, so every call is safe
 * to make and simply does nothing until the user has interacted.
 */
let ctx: AudioContext | null = null;
let enabled = false;

export function setSound(on: boolean) {
  enabled = on;
  try {
    window.localStorage.setItem("rewind:sound", on ? "1" : "0");
  } catch {
    // storage blocked
  }
  if (on) ensure();
}

export function soundEnabled(): boolean {
  try {
    return window.localStorage.getItem("rewind:sound") === "1";
  } catch {
    return false;
  }
}

function ensure(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function tone(freq: number, dur: number, type: OscillatorType, gain = 0.06, slideTo?: number) {
  const c = ensure();
  if (!c || !enabled) return;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, c.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, c.currentTime + dur);
  g.gain.setValueAtTime(gain, c.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
  osc.connect(g).connect(c.destination);
  osc.start();
  osc.stop(c.currentTime + dur);
}

/** the clock of the market */
export function tick() {
  tone(880, 0.05, "square", 0.02);
}

/** placing a call */
export function whoosh() {
  const c = ensure();
  if (!c || !enabled) return;
  const buffer = c.createBuffer(1, c.sampleRate * 0.25, c.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = c.createBufferSource();
  src.buffer = buffer;
  const filter = c.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(300, c.currentTime);
  filter.frequency.exponentialRampToValueAtTime(2400, c.currentTime + 0.24);
  const g = c.createGain();
  g.gain.setValueAtTime(0.08, c.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.25);
  src.connect(filter).connect(g).connect(c.destination);
  src.start();
}

/** the close */
export function impact(won: boolean) {
  if (won) {
    tone(440, 0.18, "triangle", 0.09);
    setTimeout(() => tone(660, 0.22, "triangle", 0.08), 110);
    setTimeout(() => tone(880, 0.32, "triangle", 0.07), 220);
  } else {
    tone(160, 0.35, "sawtooth", 0.07, 70);
  }
}
