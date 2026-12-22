import type { EvFull } from "./types";
import { b64 } from "./colormap";

let ctx: AudioContext | null = null;
let src: AudioBufferSourceNode | null = null;

export function stopEvent() { try { src?.stop(); } catch { /* già fermo */ } src = null; }

/**
 * Ricostruisce il "ping" come si sentirebbe in USB su 143.049 MHz: un tono a 1000 Hz spostato dal Doppler,
 * con intensità presa dalla curva di luce, seguendo la traccia Doppler del waterfall, più un po' di fruscio.
 */
export function playEvent(e: EvFull): boolean {
  const lc = e.lightcurve;
  if (!lc || !lc.length) return false;
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  ctx = ctx || new AC();
  stopEvent();
  const sr = ctx.sampleRate, dtl = e.lc_dt || 0.025, T = lc.length * dtl + 0.3;
  const n = Math.floor(T * sr), buf = ctx.createBuffer(1, n, sr), out = buf.getChannelData(0);

  let track: Float32Array | null = null;
  if (e.wf) {
    const raw = b64(e.wf), R = e.wf_rows, C = e.wf_cols;
    const ip = Math.max(0, Math.min(R - 1, Math.round((e.ts_peak - e.lc_t0) / (e.wf_dt || dtl))));
    let k = 0, best = -1;
    for (let c = 0; c < C; c++) { const v = raw[ip * C + c]; if (v > best) { best = v; k = c; } }
    track = new Float32Array(R);
    const kp = k;
    const follow = (r: number) => {
      let bb = -1, kk = k;
      for (let c = Math.max(0, k - 3); c < Math.min(C, k + 4); c++) { const v = raw[r * C + c]; if (v > bb) { bb = v; kk = c; } }
      if (bb / 4 - 5 > 8) k = kk;
      track![r] = e.wf_f0 + k * e.wf_df;
    };
    for (let r = ip; r < R; r++) follow(r);
    k = kp;
    for (let r = ip; r >= 0; r--) follow(r);
  }
  const dop = e.doppler_peak || 0;
  const tA = Math.max(0, e.ts_start - e.lc_t0 - 0.03), tB = e.ts_start - e.lc_t0 + (e.duration || 0.2) + 0.12;
  let peak = -99;
  for (let i = 0; i < lc.length; i++) { const ti = i * dtl; if (ti >= tA && ti <= tB) peak = Math.max(peak, lc[i]); }
  if (peak < 0) peak = Math.max(...lc);
  const sm = lc.map((v, i) => (lc[Math.max(0, i - 1)] + v + lc[Math.min(lc.length - 1, i + 1)]) / 3);
  let gate = false, ph = 0, lp = 0, env = 0;
  const kAtt = 1 - Math.exp(-1 / (0.004 * sr)), kRel = 1 - Math.exp(-1 / (0.025 * sr));
  for (let i = 0; i < n; i++) {
    const t = i / sr, x = t / dtl, i0 = Math.min(lc.length - 1, Math.floor(x)), i1 = Math.min(lc.length - 1, i0 + 1), fr = x - i0;
    const db = t < lc.length * dtl ? sm[i0] * (1 - fr) + sm[i1] * fr : -10;
    if (t < tA || t > tB) gate = false; else if (!gate && db >= 10) gate = true; else if (gate && db < 6) gate = false;
    const target = gate ? 0.55 * Math.pow(10, (db - peak) / 20) : 0;
    env += (target - env) * (target > env ? kAtt : kRel);
    const f = 1000 + (track ? track[Math.min(track.length - 1, Math.floor(t / (e.wf_dt || dtl)))] : dop);
    ph += (2 * Math.PI * f) / sr;
    lp = 0.7 * lp + 0.3 * (Math.random() * 2 - 1);
    const fade = Math.min(1, t / 0.05, (T - t) / 0.1);
    out[i] = (env * Math.sin(ph) + 0.06 * lp) * fade;
  }
  src = ctx.createBufferSource(); src.buffer = buf; src.connect(ctx.destination); src.start();
  return true;
}
