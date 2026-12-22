import type { EvFull } from "./types";
import { b64 } from "./colormap";

let ctx: AudioContext | null = null;
let src: AudioBufferSourceNode | null = null;
let startedAt = 0, total = 0;

/** Secondi di riproduzione (dall'inizio della curva di luce), oppure null se non sta suonando. */
export function audioPos(): number | null {
  if (!ctx || !src) return null;
  // orologio della pagina (non quello audio, che in alcuni browser resta fermo): meno la latenza di uscita
  const p = (performance.now() - startedAt) / 1000 - Math.min(0.2, ctx.outputLatency || ctx.baseLatency || 0);
  return p <= total ? Math.max(0, p) : null;
}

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
  if (ctx.state === "suspended") void ctx.resume();
  stopEvent();
  const sr = ctx.sampleRate, dtl = e.lc_dt || 0.025, T = lc.length * dtl + 0.6;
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
  // l'eco si sente solo mentre dura: poco prima dell'inizio e un breve strascico dopo la fine
  const tA = Math.max(0, e.ts_start - e.lc_t0 - 0.03), tB = e.ts_start - e.lc_t0 + (e.duration || 0.2) + 0.3;
  const sm = lc.map((v, i) => (lc[Math.max(0, i - 1)] + v + lc[Math.min(lc.length - 1, i + 1)]) / 3);
  // fruscio di fondo a livello fisso; il fischio ha la forza del segnale vero (SNR in dB sopra il fruscio), con una saturazione dolce
  const NOISE = 0.03, GAIN = 0.05, TOP = 0.8;
  const kAtt = 1 - Math.exp(-1 / (0.003 * sr)), kRel = 1 - Math.exp(-1 / (0.09 * sr)), kF = 1 - Math.exp(-1 / (0.01 * sr));
  let ph = 0, lp = 0, env = 0, fq = 1000 + (track ? track[0] : dop);
  for (let i = 0; i < n; i++) {
    const t = i / sr, x = t / dtl, i0 = Math.min(lc.length - 1, Math.floor(x)), i1 = Math.min(lc.length - 1, i0 + 1), fr = x - i0;
    const db = t < lc.length * dtl ? sm[i0] * (1 - fr) + sm[i1] * fr : -10;
    const lin = GAIN * Math.pow(10, Math.max(0, db) / 20);
    const target = t >= tA && t <= tB ? TOP * (1 - Math.exp(-lin / 0.35)) : 0;
    env += (target - env) * (target > env ? kAtt : kRel);
    const f = 1000 + (track ? track[Math.min(track.length - 1, Math.floor(t / (e.wf_dt || dtl)))] : dop);
    fq += (f - fq) * kF; // la frequenza cambia dolcemente: niente scatti
    ph += (2 * Math.PI * fq) / sr;
    lp = 0.7 * lp + 0.3 * (Math.random() * 2 - 1);
    const fade = Math.min(1, t / 0.05, (T - t) / 0.1);
    out[i] = (env * (Math.sin(ph) + 0.22 * Math.sin(2 * ph)) + NOISE * lp) * fade;
  }
  const s = (src = ctx.createBufferSource());
  s.buffer = buf; s.connect(ctx.destination);
  s.onended = () => { if (src === s) src = null; };
  total = T; startedAt = performance.now(); s.start();
  return true;
}
