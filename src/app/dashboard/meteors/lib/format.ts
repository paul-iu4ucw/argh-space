import type { Cls } from "./types";

export const CLS: Record<Cls, { name: string; short: string; color: string }> = {
  underdense: { name: "Sottodenso", short: "Sotto", color: "var(--acc)" },
  overdense: { name: "Sovradenso", short: "Sovra", color: "#fbbf24" },
  head_echo: { name: "Head echo", short: "Head", color: "#ff5fa2" },
  fragment: { name: "Frammentazione", short: "Frammenti", color: "#2dd4bf" },
  aircraft: { name: "Aereo / satellite", short: "Aerei", color: "#8b97b8" },
  interference: { name: "Disturbo", short: "Disturbi", color: "#5d688f" },
  carrier: { name: "Portante", short: "Portanti", color: "var(--acc2)" },
};

export const p2 = (n: number) => String(n).padStart(2, "0");
export const fx = (v: number | null | undefined, d = 1) => (v == null || !isFinite(v) ? "–" : v.toFixed(d));
export const signed = (v: number | null | undefined, d = 1) => (v == null ? "–" : (v > 0 ? "+" : "") + v.toFixed(d));
export const it = (n: number) => n.toLocaleString("it-IT");
export const utcFull = (t: number) => new Date(t * 1000).toISOString().replace("T", " ").slice(0, 19);
export const utcHM = (t: number) => new Date(t * 1000).toISOString().slice(11, 16);
export const dayMonth = (t: number) => { const d = new Date(t * 1000); return `${p2(d.getUTCDate())}/${p2(d.getUTCMonth() + 1)}`; };
export const mass = (g: number | null | undefined) =>
  g == null ? "–" : g >= 1 ? g.toFixed(1) + " g" : g >= 1e-3 ? (g * 1e3).toFixed(g >= 0.01 ? 0 : 1) + " mg" : (g * 1e6).toFixed(0) + " µg";
export const dur = (s: number | null | undefined) => {
  if (s == null) return "–";
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60);
  return h >= 24 ? `${Math.floor(h / 24)} g ${h % 24} h` : h ? `${h} h ${m} min` : `${m} min`;
};
export const ago = (t: number, now: number) => {
  const s = Math.max(0, Math.round(now / 1000 - t));
  return s < 60 ? `${s} s fa` : s < 3600 ? `${Math.floor(s / 60)} min fa` : s < 86400 ? `${Math.floor(s / 3600)} h fa` : `${Math.floor(s / 86400)} g fa`;
};

/** Estremi "puliti" per un asse. */
export function niceMax(v: number): number {
  if (v <= 0) return 1;
  const p = Math.pow(10, Math.floor(Math.log10(v))), f = v / p;
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p;
}
export function ticks(max: number, n = 4): number[] {
  const step = niceMax(max / n) ; const out: number[] = [];
  for (let v = 0; v <= max + 1e-9; v += step) out.push(v);
  return out;
}
