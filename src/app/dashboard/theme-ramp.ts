// Colori delle mappe e degli spettri ricavati dal tema scelto dall'utente (variabili --bg, --acc, --acc2 della pagina).
// Sul server, o se le variabili non si leggono, valgono i colori del tema predefinito.
export type RGB = [number, number, number];
export type Stop = [number, number, number, number];

const parse = (s: string): RGB | null => {
  s = s.trim();
  const h = /^#([0-9a-f]{6})$/i.exec(s);
  if (h) return [0, 2, 4].map((i) => parseInt(h[1].slice(i, i + 2), 16)) as RGB;
  const r = /^rgba?\(\s*(\d+)[ ,]+(\d+)[ ,]+(\d+)/i.exec(s);
  return r ? [+r[1], +r[2], +r[3]] : null;
};
const mix = (a: RGB, b: RGB, t: number): RGB => [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * t) as RGB;
const lum = (c: RGB) => (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255;
const BLACK: RGB = [0, 0, 0], WHITE: RGB = [255, 255, 255];

export type Theme = { bg: RGB; acc: RGB; acc2: RGB };
const DEFAULT: Theme = { bg: [5, 8, 22], acc: [41, 182, 246], acc2: [139, 108, 255] };

let cache: { at: number; theme: Theme; stops: Stop[]; seq: Stop[] } | null = null;

export function theme(): Theme {
  if (typeof document === "undefined") return DEFAULT;
  const cs = getComputedStyle(document.documentElement);
  return { bg: parse(cs.getPropertyValue("--bg")) ?? DEFAULT.bg, acc: parse(cs.getPropertyValue("--acc")) ?? DEFAULT.acc, acc2: parse(cs.getPropertyValue("--acc2")) ?? DEFAULT.acc2 };
}

function build() {
  const t = theme();
  // con il tema chiaro lo sfondo è chiaro: la scala parte comunque dal buio, perché le mappe sono disegnate su fondo scuro
  const night = lum(t.bg) > 0.3 ? mix(t.acc2, BLACK, 0.9) : t.bg;
  const stops: Stop[] = [
    [0, ...night], [0.16, ...mix(night, t.acc2, 0.24)], [0.36, ...mix(t.acc2, BLACK, 0.32)], [0.56, ...t.acc2],
    [0.76, ...t.acc], [0.9, ...mix(t.acc, WHITE, 0.6)], [1, ...mix(t.acc, WHITE, 0.95)],
  ];
  const seq: Stop[] = [[0, ...mix(night, t.acc, 0.16)], [0.35, ...mix(night, t.acc, 0.5)], [0.7, ...t.acc], [1, ...mix(t.acc, WHITE, 0.85)]];
  return { at: performance.now(), theme: t, stops, seq };
}
// la lettura costa: è rinnovata al massimo una volta al secondo, anche se la funzione è chiamata per ogni pixel
const cur = () => (cache && performance.now() - cache.at < 1000 ? cache : (cache = build()));

const interp = (stops: Stop[], f: number): RGB => {
  const x = Math.max(0, Math.min(1, f));
  let i = 1; while (i < stops.length - 1 && x > stops[i][0]) i++;
  const a = stops[i - 1], b = stops[i], k = (x - a[0]) / (b[0] - a[0]);
  return [1, 2, 3].map((c) => Math.round(a[c] + (b[c] - a[c]) * k)) as RGB;
};
/** Scala principale: buio → accento 2 → accento → bianco. */
export const ramp = (f: number) => interp(cur().stops, f);
/** Scala a un solo colore (heatmap): sfondo → accento → quasi bianco. */
export const seqRamp = (f: number) => interp(cur().seq, f);
export const rampGradient = () => `linear-gradient(90deg,${[0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875, 1].map((f) => `rgb(${ramp(f).join(",")})`).join(",")})`;
export const rgbCss = (c: RGB) => `rgb(${c.join(",")})`;
export const themeRgb = () => cur().theme;
/** Zona non osservata: poco più chiara del fondo dei valori nulli. */
export const unobserved = () => { const s = cur().stops; return rgbCss(mix([s[0][1], s[0][2], s[0][3]], cur().theme.acc2, 0.2)); };
export const lowest = (): RGB => ramp(0);

/** Valore di una variabile CSS della pagina (per i disegni su canvas, che non leggono var()). */
export const cssVar = (name: string, fallback: string) => (typeof document === "undefined" ? fallback : getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback);
