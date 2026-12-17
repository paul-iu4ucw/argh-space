// Coordinate del cielo: conversioni equatoriali (J2000) ↔ galattiche, e lettura/scrittura in ore-minuti-secondi.
const RAD = Math.PI / 180;
const wrap360 = (d: number) => ((d % 360) + 360) % 360;

/** Righe = assi galattici espressi in coordinate equatoriali J2000 (matrice standard equatoriali → galattiche). */
export const TG = [[-0.0548755604, -0.8734370902, -0.4838350155], [0.4941094279, -0.44482963, 0.7469822445], [-0.867666149, -0.1980763734, 0.4559837762]];

/** ra, dec in gradi → l, b in gradi. */
export const eqToGal = (ra: number, dec: number): [number, number] => {
  const e = [Math.cos(dec * RAD) * Math.cos(ra * RAD), Math.cos(dec * RAD) * Math.sin(ra * RAD), Math.sin(dec * RAD)];
  const g = TG.map((r) => r[0] * e[0] + r[1] * e[1] + r[2] * e[2]);
  return [wrap360(Math.atan2(g[1], g[0]) / RAD), Math.asin(Math.max(-1, Math.min(1, g[2]))) / RAD];
};
/** l, b in gradi → ra, dec in gradi. */
export const galToEq = (l: number, b: number): [number, number] => {
  const g = [Math.cos(b * RAD) * Math.cos(l * RAD), Math.cos(b * RAD) * Math.sin(l * RAD), Math.sin(b * RAD)];
  const e = [0, 1, 2].map((j) => TG[0][j] * g[0] + TG[1][j] * g[1] + TG[2][j] * g[2]);
  return [wrap360(Math.atan2(e[1], e[0]) / RAD), Math.asin(Math.max(-1, Math.min(1, e[2]))) / RAD];
};

/** Legge «12h 30m 49.4s», «12:30:49.4», «−5°23′28″» o un numero decimale. Restituisce l'unità di partenza (ore o gradi) oppure null. */
export function parseSexagesimal(text: string): number | null {
  const t = text.trim().replace(/[−–—]/g, "-").replace(/,/g, ".");
  if (!t) return null;
  const neg = t.startsWith("-");
  const parts = t.replace(/^[+-]/, "").split(/[^0-9.]+/).filter(Boolean).map(Number);
  if (!parts.length || parts.length > 3 || parts.some((n) => !Number.isFinite(n))) return null;
  const [d, m = 0, s = 0] = parts;
  const v = d + m / 60 + s / 3600;
  return neg ? -v : v;
}
export const parseRa = (text: string): number | null => { const h = parseSexagesimal(text); return h === null || h < 0 || h >= 24 ? null : h * 15; };
export const parseDec = (text: string): number | null => { const d = parseSexagesimal(text); return d === null || Math.abs(d) > 90 ? null : d; };

const pad = (n: number, w = 2) => String(n).padStart(w, "0");
/** 187.7059° → «12h 30m 49.4s» */
export function formatRa(ra: number): string {
  const total = Math.round((wrap360(ra) / 15) * 36000) / 10; // secondi, 1 decimale
  const h = Math.floor(total / 3600) % 24, m = Math.floor((total % 3600) / 60), s = total % 60;
  return `${pad(h)}h ${pad(m)}m ${s.toFixed(1).padStart(4, "0")}s`;
}
/** 12.3911° → «+12° 23′ 28″» */
export function formatDec(dec: number): string {
  const total = Math.round(Math.abs(dec) * 3600), d = Math.floor(total / 3600), m = Math.floor((total % 3600) / 60), s = total % 60;
  return `${dec < 0 ? "−" : "+"}${pad(d)}° ${pad(m)}′ ${pad(s)}″`;
}
