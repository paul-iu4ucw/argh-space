"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { EvFull } from "./lib/types";
import { API, getJson, useWidth } from "./lib/api";
import { CLS, fx, signed, mass, utcFull } from "./lib/format";
import { b64, hot } from "./lib/colormap";
import { audioPos, playEvent, stopEvent } from "./lib/audio";

function Waterfall({ e, pos }: { e: EvFull; pos: number | null }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current; if (!c || !e.wf) return;
    const raw = b64(e.wf), R = e.wf_rows, C = e.wf_cols;
    const off = document.createElement("canvas"); off.width = R; off.height = C;
    const g = off.getContext("2d")!, img = g.createImageData(R, C);
    // contrasto automatico per evento: il rumore tipico (70° percentile) è il nero, il massimo dell'evento il colore più chiaro
    const hist = new Array(256).fill(0); let mxv = 0;
    for (let i = 0; i < R * C; i++) { hist[raw[i]]++; if (raw[i] > mxv) mxv = raw[i]; }
    let acc = 0, lo = 0; for (; lo < 255; lo++) { acc += hist[lo]; if (acc >= R * C * 0.7) break; }
    const hi = Math.max(mxv, lo + 40);
    for (let r = 0; r < R; r++) for (let k = 0; k < C; k++) {
      const [a, b, d] = hot(Math.pow(Math.max(0, (raw[r * C + k] - lo) / (hi - lo)), 0.8)), o = ((C - 1 - k) * R + r) * 4;
      img.data[o] = a; img.data[o + 1] = b; img.data[o + 2] = d; img.data[o + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    c.width = 900; c.height = 300;
    const x = c.getContext("2d")!; x.imageSmoothingEnabled = true; x.imageSmoothingQuality = "high"; x.drawImage(off, 0, 0, 900, 300);
  }, [e]);
  if (!e.wf) return <div className="empty wf">Waterfall non salvato per questo evento</div>;
  const span = e.wf_rows * (e.wf_dt || e.lc_dt || 0.025);
  return (
    <div className="wfw">
      <canvas ref={ref} className="wf" style={{ aspectRatio: "3/1" }} />
      {pos != null && <i className="playhead" style={{ left: Math.min(100, (pos / span) * 100) + "%" }} />}
    </div>
  );
}

function Light({ e, pos }: { e: EvFull; pos: number | null }) {
  const [ref, W] = useWidth<HTMLDivElement>();
  const lc = e.lightcurve || [], H = 150, L = 34, B = 22, T = 8, R = 6, c = CLS[e.class].color;
  if (!lc.length) return null;
  const dt = e.lc_dt || .025, t = (i: number) => i * dt + e.lc_t0 - e.ts_start;
  const t0 = t(0), t1 = t(lc.length - 1), mx = Math.max(10, ...lc), mn = -3;
  const iw = Math.max(10, W - L - R), ih = H - T - B;
  const X = (v: number) => L + ((v - t0) / (t1 - t0)) * iw, Y = (v: number) => T + ih - ((v - mn) / (mx - mn)) * ih;
  const d = lc.map((v, i) => `${i ? "L" : "M"}${X(t(i)).toFixed(1)},${Y(v).toFixed(1)}`).join("");
  return (
    <div className="cw" ref={ref} style={{ marginTop: 14 }}>
      <div className="dim" style={{ fontSize: 12, marginBottom: 4 }}>Curva di luce radio · SNR (dB) nel tempo</div>
      {W > 0 && <svg width={W} height={H}>
        <defs><linearGradient id="lcg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c} stopOpacity=".4" /><stop offset="1" stopColor={c} stopOpacity="0" /></linearGradient></defs>
        {[0, mx / 2, mx].map((v) => <g key={v}><line x1={L} x2={W - R} y1={Y(v)} y2={Y(v)} className="gridl" /><text x={L - 6} y={Y(v) + 4} textAnchor="end" className="m-axis">{v.toFixed(0)}</text></g>)}
        <line x1={X(0)} x2={X(0)} y1={T} y2={T + ih} stroke="rgba(var(--ink-rgb),.3)" strokeDasharray="3 3" />
        {pos != null && (() => { const x = X(pos + e.lc_t0 - e.ts_start); return <line x1={x} x2={x} y1={T} y2={T + ih} className="playhead-l" />; })()}
        <path d={`${d}L${X(t1)},${Y(0)}L${X(t0)},${Y(0)}Z`} fill="url(#lcg)" />
        <path d={d} fill="none" stroke={c} strokeWidth={2} strokeLinejoin="round" />
        {[t0, 0, t1].map((v, i) => <text key={i} x={X(v)} y={H - 6} textAnchor={i === 0 ? "start" : i === 2 ? "end" : "middle"} className="m-axis">{v.toFixed(1)} s</text>)}
      </svg>}
    </div>
  );
}

export default function EventModal({ id, onClose }: { id: number; onClose: () => void }) {
  const [e, setE] = useState<EvFull | null>(null);
  const [err, setErr] = useState(false);
  const [pos, setPos] = useState<number | null>(null);
  const raf = useRef(0);
  // la barra si aggiorna ~30 volte al secondo finché l'audio suona
  const follow = () => {
    clearInterval(raf.current);
    raf.current = window.setInterval(() => { const p = audioPos(); setPos(p); if (p == null) clearInterval(raf.current); }, 33);
  };
  const play = () => {
    clearInterval(raf.current);
    if (pos != null) { stopEvent(); setPos(null); return; }
    if (e && playEvent(e)) follow();
  };
  // onClose cambia a ogni aggiornamento della pagina: se fosse tra le dipendenze, ogni aggiornamento fermerebbe l'audio
  const closeRef = useRef(onClose);
  useEffect(() => { closeRef.current = onClose; });
  useEffect(() => {
    getJson<EvFull>(API + "/event/" + id).then(setE).catch(() => setErr(true));
    const k = (ev: KeyboardEvent) => ev.key === "Escape" && closeRef.current();
    window.addEventListener("keydown", k);
    return () => { window.removeEventListener("keydown", k); clearInterval(raf.current); stopEvent(); };
  }, [id]);

  const rows: [string, string][] = e ? [
    ["Durata", fx(e.duration, 2) + " s"], ["SNR di picco", fx(e.peak_snr) + " dB"], ["Energia", fx(e.energy) + " dB·s"],
    ["Doppler al picco", fx(e.doppler_peak) + " Hz"], ["Deriva Doppler", fx(e.doppler_drift) + " Hz/s"], ["Escursione Doppler", fx(e.doppler_span) + " Hz"],
    ["Larghezza −6 dB", fx(e.width) + " Hz"], ["Tempo al picco", fx(e.rise, 2) + " s"],
    ["Decadimento τ", e.tau == null || (e.decay_r2 ?? 0) < .5 ? "–" : fx(e.tau, 2) + " s"], ["Fit esponenziale R²", fx(e.decay_r2, 2)],
    ["Plateau", e.plateau == null ? "–" : Math.round(e.plateau * 100) + " %"], ["Fading", String(e.fading ?? "–")],
    ["Densità elettronica q", e.q == null ? "–" : e.q.toExponential(1) + " e⁻/m"], ["Magnitudine stimata", signed(e.mag)],
    ["Massa stimata", mass(e.mass_g)], ["Diametro stimato", e.diam_mm == null ? "–" : fx(e.diam_mm, 2) + " mm"],
    ["Velocità assunta", e.v_assumed == null ? "–" : e.v_assumed + " km/s" + (e.shower ? ` (${e.shower})` : " (sporadica)")],
  ] : [];
  // fuori dalla pagina (nel body): così il riquadro copre tutta la finestra anche dentro schede con effetti di sfocatura
  return createPortal(
    <div className="mt"><div className="modal" onClick={(ev) => ev.target === ev.currentTarget && onClose()}>
      <div className="m-card">
        <div className="card-h">
          <div><h2 style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
            {e && <span className="m-pill" style={{ "--c": CLS[e.class].color } as React.CSSProperties}><i />{CLS[e.class].name}</span>}
            {e ? utcFull(e.ts_start) + " UTC" : "Evento #" + id}</h2>
            <p>Waterfall: tempo → destra · frequenza Doppler ↑ (±300 Hz attorno a 143.050 MHz)</p></div>
          <div style={{ display: "flex", gap: 8 }}>
            {e && <button className="m-btn p" onClick={play}>{pos != null ? "⏹ Ferma" : "🔊 Ascolta"}</button>}
            <button className="m-btn" onClick={onClose}>Chiudi ✕</button>
          </div>
        </div>
        {err && <div className="empty">Evento non raggiungibile.</div>}
        {!e && !err && <div className="m-skel" style={{ height: 320 }} />}
        {e && <div className="m-grid">
          <div><Waterfall e={e} pos={pos} /><Light e={e} pos={pos} /></div>
          <div><dl className="dl">{rows.map(([k, v]) => <><dt key={k}>{k}</dt><dd key={k + "v"}>{v}</dd></>)}</dl>
            <p className="cap">q, magnitudine, massa e diametro sono stime indicative.</p></div>
        </div>}
      </div>
    </div></div>,
    document.body,
  );
}
