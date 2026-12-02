export const usd = (v: number, digits = 0) =>
  v.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: digits, minimumFractionDigits: digits });

export const pct = (v: number, digits = 1) => `${v >= 0 ? "+" : ""}${(v * 100).toFixed(digits)}%`;

export const signedUsd = (v: number) => `${v >= 0 ? "+" : "−"}$${Math.abs(v).toFixed(0)}`;

export const shortHash = (h: string, n = 10) => `${h.slice(0, n)}…${h.slice(-6)}`;

export const dayLabel = (unix: number) =>
  new Date(unix * 1000).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" });

export const dayShort = (unix: number) =>
  new Date(unix * 1000).toLocaleDateString("en-GB", { day: "2-digit", month: "short", timeZone: "UTC" });

export const dateLabel = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });

export const ratingDelta = (a: number, b: number) => `${a >= b ? "+" : "−"}${Math.abs(Math.round(a - b))}`;

export function sanitizeHandle(raw: string): string | null {
  const h = raw.trim().toLowerCase().replace(/^@/, "");
  if (!/^[a-z0-9_\-]{2,20}$/.test(h)) return null;
  return h;
}

export const titleize = (value: string) =>
  value.replace(/[-_]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
