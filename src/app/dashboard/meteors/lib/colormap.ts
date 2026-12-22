/** Mappa "calda" per waterfall: nero → blu → viola → arancio → giallo → bianco. */
const STOPS: [number, number, number, number][] = [
  [0.0, 4, 8, 24], [0.2, 24, 40, 120], [0.4, 110, 50, 170], [0.62, 240, 90, 90], [0.82, 252, 200, 70], [1.0, 255, 255, 235],
];
export function hot(t: number): [number, number, number] {
  t = Math.max(0, Math.min(1, t));
  for (let i = 1; i < STOPS.length; i++) {
    if (t <= STOPS[i][0]) {
      const a = STOPS[i - 1], b = STOPS[i], k = (t - a[0]) / (b[0] - a[0]);
      return [a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, a[3] + (b[3] - a[3]) * k];
    }
  }
  return [255, 255, 235];
}
export function lut(lo: number, hi: number): Uint8ClampedArray {
  const L = new Uint8ClampedArray(256 * 3);
  for (let v = 0; v < 256; v++) L.set(hot((v - lo) / Math.max(1, hi - lo)), v * 3);
  return L;
}
/** Mappa sequenziale (un solo colore) per la heatmap: navy → ciano → quasi bianco. */
const SEQ: [number, number, number, number][] = [
  [0, 18, 28, 66], [0.35, 30, 90, 190], [0.7, 41, 182, 246], [1, 214, 246, 255],
];
export function seq(t: number): string {
  t = Math.max(0, Math.min(1, t));
  for (let i = 1; i < SEQ.length; i++) {
    if (t <= SEQ[i][0]) {
      const a = SEQ[i - 1], b = SEQ[i], k = (t - a[0]) / (b[0] - a[0]);
      return `rgb(${Math.round(a[1] + (b[1] - a[1]) * k)},${Math.round(a[2] + (b[2] - a[2]) * k)},${Math.round(a[3] + (b[3] - a[3]) * k)})`;
    }
  }
  return "rgb(214,246,255)";
}
export const b64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
