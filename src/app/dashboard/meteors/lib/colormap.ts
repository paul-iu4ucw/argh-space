import { ramp, seqRamp } from "../../theme-ramp";

/** Scala di colori del waterfall: segue il tema scelto dall'utente (buio → accento 2 → accento → bianco). */
export function hot(t: number): [number, number, number] { return ramp(t); }
export function lut(lo: number, hi: number): Uint8ClampedArray {
  const L = new Uint8ClampedArray(256 * 3);
  for (let v = 0; v < 256; v++) L.set(hot((v - lo) / Math.max(1, hi - lo)), v * 3);
  return L;
}
/** Mappa a un solo colore per la heatmap, nel colore d'accento del tema. */
export function seq(t: number): string { return `rgb(${seqRamp(t).join(",")})`; }
export const b64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
