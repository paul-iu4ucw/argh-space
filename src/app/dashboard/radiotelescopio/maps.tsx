"use client";
// Le quattro mappe di arghhi/mappe.py, interattive: stesse griglie, pesi, limiti e oggetti di riferimento.
import { useEffect, useMemo, useRef, useState, type PointerEvent as RPointerEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Globe, Maximize2, Minus, Plus, Scan } from "lucide-react";
import dynamic from "next/dynamic";
// il cielo 3D (codice pesante) si scarica solo quando si apre: la dashboard resta leggera sui telefoni
const Sky3D = dynamic(() => import("./sky3d").then((m) => m.Sky3D), { ssr: false });
import type { SkyObj } from "@/lib/sky-defaults";
import { ramp, rampGradient, unobserved, lowest } from "../theme-ramp";
import { SkyBoundary } from "./sky-boundary";

export type MapProfile = { key: string; session?: string; provvisoria?: boolean; ora?: string; ra?: number; dec?: number; l: number; b: number; ok: boolean; fascio: number; integral: number; t: (number | null)[] };
type Lang = "it" | "en";
/** Dove guardava la parabola all'istante t (ms): da lì la posizione si fa avanzare con la rotazione terrestre. */
export type LiveSpot = { ra: number; dec: number; t: number; fascio: number };

export const R0 = 8.15, V0 = 236, RAD = Math.PI / 180;

// scala di colori del tema scelto dall'utente (vedi ../theme-ramp.ts)
export const rgb = (f: number) => ramp(f);
export const color = (f: number) => `rgb(${rgb(f).join(",")})`;

export const radialVelocity = (l: number, d: number, b = 0) => {
  const r = Math.sqrt(R0 * R0 + d * d - 2 * R0 * d * Math.cos(l * RAD));
  return V0 * Math.sin(l * RAD) * (R0 / r - 1) * Math.cos(b * RAD);
};
/** Posizione nella vista dall'alto di un punto a longitudine l e distanza d dal Sole. */
const sunView = (l: number, d: number): [number, number] => [d * Math.sin(l * RAD), R0 - d * Math.cos(l * RAD)];
/** Distanza dal Sole alla quale la direzione l esce dalla Galassia disegnata (raggio 16 kpc attorno al centro). */
const GALAXY_R = 16;
const edgeOf = (l: number) => { const c = Math.cos(l * RAD); return R0 * c + Math.sqrt(R0 * R0 * c * c - R0 * R0 + GALAXY_R * GALAXY_R); };
const wrap = (d: number) => ((d + 540) % 360) - 180;

// Oggetti di riferimento: nome, longitudine, distanza (kpc), spostamento etichetta
const LANDMARKS: [string, number, number, number, number][] = [
  ["Nebulosa Velo", 74, 0.74, -60, 42], ["Nord America (NGC 7000)", 85.2, 0.8, 34, -46], ["Cygnus X", 79.5, 1.4, 58, -22], ["Cygnus X-1", 71.3, 2.2, 20, 28],
  ["W3", 133.9, 2, 7, -5], ["Cas A", 111.7, 3.4, 7, -5], ["Nebulosa del Granchio", 184.6, 2, 8, 0], ["Orione", 209, 0.41, -8, -8], ["SS 433", 39.7, 5.5, -8, 6], ["W51", 49.5, 5.4, 9, -4], ["W49", 43.2, 11.1, 9, 4],
];
const CONSTELLATIONS: [string, number][] = [["Sagittario", 5], ["Aquila", 45], ["Cigno", 80], ["Cassiopea", 120], ["Perseo", 150], ["Auriga", 175], ["Orione / Gemelli", 200], ["Cane Maggiore", 235], ["Vele", 265]];
const FAR: [string, number][] = [["verso il Cigno", 80], ["verso l'Aquila", 45], ["verso Cassiopea", 120], ["verso Orione", 205]];

/** Equatoriali J2000 → galattiche (gradi). */
const toGalactic = (ra: number, dec: number): [number, number] => {
  const a = ra * RAD, d = dec * RAD, ag = 192.85948 * RAD, dg = 27.12825 * RAD, lc = 122.93192 * RAD;
  const b = Math.asin(Math.sin(dg) * Math.sin(d) + Math.cos(dg) * Math.cos(d) * Math.cos(a - ag));
  const l = lc - Math.atan2(Math.cos(d) * Math.sin(a - ag), Math.cos(dg) * Math.sin(d) - Math.sin(dg) * Math.cos(d) * Math.cos(a - ag));
  return [(((l / RAD) % 360) + 360) % 360, b / RAD];
};
/**
 * Traiettoria della parabola in una registrazione: puntamento fisso in azimut/elevazione, quindi declinazione costante e ascensione retta che cresce
 * a velocità siderale (15,041°/h). La linea è continua dal primo all'ultimo profilo, anche dove mancano dati.
 */
function trackOf(run: MapProfile[]): [number, number][] {
  const pts = run.filter((q) => q.ora && q.ra !== undefined && q.dec !== undefined).map((q) => ({ t: Date.parse(q.ora!) / 3.6e6, ra: q.ra!, dec: q.dec! })).sort((a, b) => a.t - b.t);
  if (pts.length < 2) return run.map((q) => [q.l, q.b]);
  // giro completo: 360° di ascensione retta (un giorno siderale, 23,934 h) a partire dal primo profilo, così il percorso si vede anche dove non c'è registrazione
  const t0 = pts[0].t, tEnd = pts[pts.length - 1].t, out: [number, number][] = [];
  let k = 0;
  for (let t = t0; t <= t0 + 360 / 15.0410686 + 1e-9; t += 1 / 12) {
    while (k < pts.length - 2 && pts[k + 1].t < t) k++;
    const a = pts[k], b = pts[k + 1], f = t >= tEnd ? 1 : b.t === a.t ? 0 : (t - a.t) / (b.t - a.t);
    out.push(toGalactic(pts[0].ra + 15.0410686 * (t - t0), a.dec + (b.dec - a.dec) * f));
  }
  return out;
}

// ───────── griglie ─────────
export type Grid = { nx: number; ny: number; x0: number; y0: number; dx: number; dy: number; v: Float32Array; max: number; missing?: Uint8Array };
const finish = (g: Omit<Grid, "max">): Grid => {
  let max = 0;
  for (const x of g.v) if (x > max) max = x;
  return { ...g, max: max || 1 };
};

/** Cielo intero: media pesata dell'intensità integrata, fascio gaussiano fino a metà potenza. x = −l (l cresce verso sinistra). */
function skyGrid(ps: MapProfile[]): Grid {
  const step = 2, nx = 180, ny = 90, v = new Float32Array(nx * ny).fill(NaN);
  const pre = ps.map((p) => ({ p, s: Math.sin(p.b * RAD), c: Math.cos(p.b * RAD) }));
  for (let j = 0; j < ny; j++) {
    const b = -90 + (j + 0.5) * step, sb = Math.sin(b * RAD), cb = Math.cos(b * RAD);
    for (let i = 0; i < nx; i++) {
      const l = -(-180 + (i + 0.5) * step);
      let sum = 0, norm = 0;
      for (const { p, s, c } of pre) {
        if (Math.abs(b - p.b) > p.fascio / 2) continue;
        const d = Math.acos(Math.max(-1, Math.min(1, sb * s + cb * c * Math.cos((l - p.l) * RAD)))) / RAD;
        if (d > p.fascio / 2) continue;
        const w = Math.exp(-4 * Math.LN2 * (d / p.fascio) ** 2);
        sum += w * p.integral; norm += w;
      }
      if (norm > 1e-6) v[j * nx + i] = sum / norm;
    }
  }
  return finish({ nx, ny, x0: -180, y0: -90, dx: step, dy: step, v });
}

/** Longitudine-velocità dai profili entro 5° dal piano. x = −l (da 360 a 0). */
function lvGrid(ps: MapProfile[], V: number[]): Grid {
  const nx = 360, ny = V.length, v = new Float32Array(nx * ny).fill(NaN);
  const near = ps.filter((p) => Math.abs(p.b) <= 5);
  for (let i = 0; i < nx; i++) {
    const l = 360 - (i + 0.5);
    const used = near.map((p) => ({ p, d: wrap(l - p.l) })).filter(({ p, d }) => Math.abs(d) <= p.fascio / 4)
      .map(({ p, d }) => ({ p, w: Math.exp(-4 * Math.LN2 * (d / (p.fascio / 2)) ** 2) }));
    if (!used.length) continue;
    for (let j = 0; j < ny; j++) {
      let sum = 0, norm = 0;
      for (const { p, w } of used) { const t = p.t[j]; if (t !== null) { sum += w * t; norm += w; } }
      if (norm > 1e-6) v[j * nx + i] = sum / norm;
    }
  }
  return finish({ nx, ny, x0: -360, y0: V[0] - 0.5, dx: 1, dy: 1, v });
}

/** Vista dall'alto per distanza cinematica (rotazione piatta), profili entro 10° dal piano. */
function planeGrid(ps: MapProfile[], V: number[]): Grid {
  const size = 18, step = 0.2, n = 180, total = new Float64Array(n * n), norm = new Float64Array(n * n), seen = new Uint8Array(n * n);
  // profili raggruppati per longitudine (1°): per ogni cella si guardano solo quelli del suo fascio
  const bins: { p: MapProfile; first: number; last: number }[][] = Array.from({ length: 360 }, () => []);
  let reach = 0;
  for (const p of ps) {
    if (Math.abs(p.b) > 10) continue;
    const first = p.t.findIndex((t) => t !== null);
    let last = p.t.length - 1; while (last > 0 && p.t[last] === null) last--;
    bins[Math.floor(((p.l % 360) + 360) % 360) % 360].push({ p, first, last });
    reach = Math.max(reach, p.fascio / 4);
  }
  const span = Math.ceil(reach) + 1;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const gx = -size + (i + 0.5) * step, gy = -size + (j + 0.5) * step, dx = gx, dy = R0 - gy;
    const radius = Math.hypot(gx, gy);
    if (radius < 3 || radius > 16) continue;
    const lon = (Math.atan2(dx, dy) / RAD + 360) % 360;
    if (Math.abs(Math.sin(lon * RAD)) < 0.25) continue;
    const k = j * n + i, at = (radialVelocity(lon, Math.hypot(dx, dy)) - V[0]) / (V[1] - V[0]);
    const lo = Math.floor(at), hi = Math.ceil(at), c = Math.floor(lon);
    for (let o = -span; o <= span; o++) for (const { p, first, last } of bins[(((c + o) % 360) + 360) % 360]) {
      const delta = wrap(lon - p.l);
      if (Math.abs(delta) > p.fascio / 4) continue;
      seen[k] = 1;
      if (at < first || at > last) continue;
      const a = p.t[lo], b = p.t[hi];
      if (a === null || b === null) continue;
      const w = Math.exp(-4 * Math.LN2 * (delta / (p.fascio / 2)) ** 2) * Math.exp(-((p.b / 5) ** 2));
      total[k] += w * (a + (b - a) * (at - lo)); norm[k] += w;
    }
  }
  const v = new Float32Array(n * n).fill(NaN), missing = new Uint8Array(n * n);
  for (let k = 0; k < n * n; k++) { if (norm[k] > 1e-9) v[k] = total[k] / norm[k]; else if (seen[k]) missing[k] = 1; }
  return finish({ nx: n, ny: n, x0: -size, y0: -size, dx: step, dy: step, v, missing });
}

const sample = (g: Grid, x: number, y: number) => {
  const i = Math.floor((x - g.x0) / g.dx), j = Math.floor((y - g.y0) / g.dy);
  if (i < 0 || j < 0 || i >= g.nx || j >= g.ny) return null;
  const v = g.v[j * g.nx + i];
  return Number.isNaN(v) ? null : v;
};

// ───────── tela con zoom e trascinamento ─────────
type Win = { x0: number; x1: number; y0: number; y1: number };
type Proj = { X: (x: number) => number; Y: (y: number) => number; w: number; h: number };
type CanvasProps = {
  grid: Grid; home: Win; equal: boolean; ratio: number; focus?: Win; presets: { label: string; win: Win }[]; label: string;
  overlay: (ctx: CanvasRenderingContext2D, p: Proj) => void; read: (x: number, y: number) => string; onPick?: (x: number, y: number) => void;
  xTick: (x: number) => string; yTick?: (y: number) => string; xTitle: string; yTitle: string; help: string; zoomIn: string; zoomOut: string; reset: string; note?: string;
  start?: Win; narrow?: number; // finestra di apertura e proporzione su telefono
};

const nice = (span: number, n: number) => {
  const raw = span / n, mag = 10 ** Math.floor(Math.log10(raw));
  return [1, 2, 3, 5, 6, 10].map((m) => m * mag).find((s) => s >= raw) ?? 10 * mag;
};

function MapCanvas({ grid, home, equal, ratio, presets, label, overlay, read, onPick, xTick, yTick, xTitle, yTitle, help, zoomIn, zoomOut, reset, note, start, narrow = 1.15 }: CanvasProps) {
  const box = useRef<HTMLDivElement>(null), ref = useRef<HTMLCanvasElement>(null);
  const [width, setWidth] = useState(900);
  const [win, setWin] = useState<Win>(start ?? home);
  const [info, setInfo] = useState("");
  const drag = useRef<{ x: number; y: number; win: Win; moved: boolean } | null>(null);

  useEffect(() => {
    const el = box.current; if (!el) return;
    const ro = new ResizeObserver(() => setWidth(Math.max(280, el.clientWidth)));
    ro.observe(el); return () => ro.disconnect();
  }, []);

  const ML = width < 560 ? 34 : 52, MB = 38, MT = 6, MR = 8;
  const pw = width - ML - MR;
  const ph = Math.round(Math.min(640, Math.max(width < 560 ? pw * Math.max(ratio, narrow) : pw * ratio, 220)));
  const height = ph + MT + MB;
  // con scala uguale sui due assi, la finestra si allarga per riempire il riquadro senza deformare
  const view = useMemo(() => {
    if (!equal) return win;
    const cx = (win.x0 + win.x1) / 2, cy = (win.y0 + win.y1) / 2;
    const unit = Math.max((win.x1 - win.x0) / pw, (win.y1 - win.y0) / ph);
    return { x0: cx - (unit * pw) / 2, x1: cx + (unit * pw) / 2, y0: cy - (unit * ph) / 2, y1: cy + (unit * ph) / 2 };
  }, [win, equal, pw, ph]);

  // la finestra non può uscire dalla mappa né allargarsi oltre la vista iniziale: si può ingrandire e spostarsi, non allontanarsi
  const clamp = (w: Win): Win => {
    const fit = (a: number, b: number, lo: number, hi: number): [number, number] => { const size = Math.min(b - a, hi - lo), start = Math.max(lo, Math.min(hi - size, a)); return [start, start + size]; };
    const [x0, x1] = fit(w.x0, w.x1, home.x0, home.x1), [y0, y1] = fit(w.y0, w.y1, home.y0, home.y1);
    return { x0, x1, y0, y1 };
  };

  const image = useMemo(() => {
    // la pagina viene generata anche sul server, dove non c'è il browser: l'immagine si prepara solo lì dove si disegna
    if (typeof document === "undefined") return null;
    const cv = document.createElement("canvas"); cv.width = grid.nx; cv.height = grid.ny;
    const ctx = cv.getContext("2d")!, img = ctx.createImageData(grid.nx, grid.ny);
    for (let j = 0; j < grid.ny; j++) for (let i = 0; i < grid.nx; i++) {
      const k = j * grid.nx + i, o = ((grid.ny - 1 - j) * grid.nx + i) * 4, v = grid.v[k];
      let c: number[] | null = null;
      if (!Number.isNaN(v)) c = rgb(v / grid.max);
      else if (grid.missing?.[k]) c = (i + j) % 3 === 0 ? [127, 139, 176] : lowest(); // tratteggio: guardato, senza dato
      if (c) { img.data[o] = c[0]; img.data[o + 1] = c[1]; img.data[o + 2] = c[2]; img.data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return cv;
  }, [grid]);

  const proj: Proj = { X: (x) => ML + ((x - view.x0) / (view.x1 - view.x0)) * pw, Y: (y) => MT + ((view.y1 - y) / (view.y1 - view.y0)) * ph, w: pw, h: ph };
  const world = (px: number, py: number): [number, number] => [view.x0 + ((px - ML) / pw) * (view.x1 - view.x0), view.y1 - ((py - MT) / ph) * (view.y1 - view.y0)];

  useEffect(() => {
    const cv = ref.current, ctx = cv?.getContext("2d"); if (!cv || !ctx) return;
    const dpr = window.devicePixelRatio || 1;
    cv.width = width * dpr; cv.height = height * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.save(); ctx.beginPath(); ctx.rect(ML, MT, pw, ph); ctx.clip();
    ctx.fillStyle = unobserved(); ctx.fillRect(ML, MT, pw, ph);
    ctx.imageSmoothingEnabled = false;
    const gx1 = grid.x0 + grid.nx * grid.dx, gy1 = grid.y0 + grid.ny * grid.dy;
    if (image) ctx.drawImage(image, proj.X(grid.x0), proj.Y(gy1), proj.X(gx1) - proj.X(grid.x0), proj.Y(grid.y0) - proj.Y(gy1));
    overlay(ctx, proj);
    ctx.restore();
    const css = getComputedStyle(cv);
    ctx.fillStyle = css.color; ctx.strokeStyle = css.color; ctx.font = "11px system-ui"; ctx.lineWidth = 1;
    const sx = nice(view.x1 - view.x0, Math.max(3, Math.floor(pw / 70))), sy = nice(view.y1 - view.y0, Math.max(3, Math.floor(ph / 50)));
    ctx.textAlign = "center";
    for (let x = Math.ceil(view.x0 / sx) * sx; x <= view.x1; x += sx) { ctx.fillRect(proj.X(x), MT + ph, 1, 4); ctx.fillText(xTick(x), proj.X(x), MT + ph + 17); }
    ctx.textAlign = "right";
    for (let y = Math.ceil(view.y0 / sy) * sy; y <= view.y1; y += sy) { ctx.fillRect(ML - 4, proj.Y(y), 4, 1); ctx.fillText(yTick ? yTick(y) : String(+y.toFixed(1)), ML - 7, proj.Y(y) + 4); }
    ctx.textAlign = "center";
    ctx.fillText(xTitle, ML + pw / 2, height - 4);
    ctx.save(); ctx.translate(10, MT + ph / 2); ctx.rotate(-Math.PI / 2); ctx.fillText(yTitle, 0, 0); ctx.restore();
  });

  const zoom = (f: number, px = ML + pw / 2, py = MT + ph / 2) => {
    const [x, y] = world(px, py);
    const span = (view.x1 - view.x0) * f, full = home.x1 - home.x0;
    if (span < full / 40) return;
    setWin(clamp({ x0: x + (view.x0 - x) * f, x1: x + (view.x1 - x) * f, y0: y + (view.y0 - y) * f, y1: y + (view.y1 - y) * f }));
  };
  const wheel = useRef(zoom);
  useEffect(() => { wheel.current = zoom; });
  useEffect(() => {
    const cv = ref.current; if (!cv) return;
    // lo zoom con la rotella richiede Ctrl (o il gesto a due dita del touchpad): così la pagina scorre normalmente
    const on = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      const r = cv.getBoundingClientRect();
      wheel.current(e.deltaY > 0 ? 1.15 : 1 / 1.15, e.clientX - r.left, e.clientY - r.top);
    };
    cv.addEventListener("wheel", on, { passive: false });
    return () => cv.removeEventListener("wheel", on);
  }, []);

  const local = (e: RPointerEvent) => { const r = e.currentTarget.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] as const; };
  const move = (e: RPointerEvent<HTMLCanvasElement>) => {
    const [px, py] = local(e);
    const d = drag.current;
    if (d) {
      const dx = ((px - d.x) / pw) * (d.win.x1 - d.win.x0), dy = ((py - d.y) / ph) * (d.win.y1 - d.win.y0);
      if (Math.abs(px - d.x) + Math.abs(py - d.y) > 4) d.moved = true;
      if (d.moved) setWin(clamp({ x0: d.win.x0 - dx, x1: d.win.x1 - dx, y0: d.win.y0 + dy, y1: d.win.y1 + dy }));
    }
    if (px >= ML && px <= ML + pw && py >= MT && py <= MT + ph) setInfo(read(...world(px, py)));
  };

  return (
    <div className="map" ref={box}>
      <div className="map-bar">
        {presets.map((p) => <button key={p.label} type="button" onClick={() => setWin(p.win)}><Scan size={13} /> {p.label}</button>)}
        <span />
        <button type="button" onClick={() => zoom(1 / 1.35)} title={zoomIn} aria-label={zoomIn}><Plus size={15} /></button>
        <button type="button" onClick={() => zoom(1.35)} title={zoomOut} aria-label={zoomOut}><Minus size={15} /></button>
        <button type="button" onClick={() => setWin(home)} title={reset} aria-label={reset}><Maximize2 size={14} /></button>
      </div>
      <canvas ref={ref} role="img" aria-label={label} style={{ width: "100%", height }}
        onPointerDown={(e) => { const [x, y] = local(e); drag.current = { x, y, win: view, moved: false }; e.currentTarget.setPointerCapture(e.pointerId); move(e); }}
        onPointerMove={move}
        onPointerUp={(e) => { const d = drag.current; drag.current = null; if (d && !d.moved && onPick) onPick(...world(...local(e))); }}
        onPointerCancel={() => { drag.current = null; }} />
      <p className="map-read" aria-live="polite">{info || help}</p>
      <div className="map-key"><span>0</span><i style={{ background: rampGradient() }} /><span>{Math.round(grid.max)}</span></div>
    </div>
  );
}

// ───────── le quattro mappe ─────────
const TXT = {
  it: {
    tabs: { sky: "Cielo", lv: "Longitudine–velocità", top: "Galassia dall'alto", ref: "Riferimenti" },
    help: {
      sky: "Idrogeno osservato finora, tutto il cielo in coordinate galattiche. Grigio: ancora da osservare.",
      lv: "Velocità del gas al variare della longitudine, profili entro 5° dal piano galattico.",
      top: "La Galassia dall'alto per quanto osservato (profili entro 10° dal piano). Tratteggio: guardato ma senza un dato affidabile.",
      ref: "Per orientarsi: oggetti noti e direzioni delle costellazioni. Questi oggetti non sono stati rivelati dalle misure; distanze indicative.",
    },
    hint: "Passa il mouse (o tocca) per leggere i valori, trascina per spostarti, + e − o Ctrl + rotella per lo zoom. Un clic sceglie il profilo più vicino.",
    all: "Tutto", observed: "Zona osservata", around: "Attorno al Sole", galaxy: "Tutta la Galassia",
    notUsed: (b: string, max: number) => `Il profilo scelto (b = ${b}°) non è usato in questa mappa: contano solo quelli entro ${max}° dal piano galattico.`, bad: "Il profilo scelto è disturbato: è escluso dalle mappe.",
    one: (v: number, d: string) => `${v} km/s in questa direzione: ${d} kpc dal Sole.`, two: (v: number, a: string, b: string) => `${v} km/s: due posizioni possibili, A a ${a} kpc o B a ${b} kpc. La velocità da sola non dice quale sia.`, zero: (v: number) => `${v} km/s non è compatibile con nessun punto in questa direzione (rotazione piatta).`,
    none: "non osservato", unit: "K km/s", lon: "longitudine galattica l (°)", lat: "latitudine b (°)", vel: "velocità LSR (km/s)", sun: "Sole", centre: "centro galattico", from: "dal Sole", expected: "velocità attesa",
    zoomIn: "Ingrandisci", zoomOut: "Riduci", reset: "Vista iniziale",
  },
  en: {
    tabs: { sky: "Sky", lv: "Longitude–velocity", top: "Galaxy from above", ref: "Landmarks" },
    help: {
      sky: "Hydrogen observed so far, the whole sky in galactic coordinates. Grey: still to be observed.",
      lv: "Gas velocity against longitude, profiles within 5° of the galactic plane.",
      top: "The Galaxy from above as far as observed (profiles within 10° of the plane). Hatching: looked at, but no reliable value.",
      ref: "To get your bearings: known objects and constellation directions. These objects were not detected by the measurements; distances are indicative.",
    },
    hint: "Hover (or tap) to read values, drag to move, + and − or Ctrl + wheel to zoom. A click picks the nearest profile.",
    all: "All", observed: "Observed area", around: "Around the Sun", galaxy: "Whole Galaxy",
    notUsed: (b: string, max: number) => `The selected profile (b = ${b}°) is not used in this map: only those within ${max}° of the galactic plane count.`, bad: "The selected profile is disturbed: it is left out of the maps.",
    one: (v: number, d: string) => `${v} km/s in this direction: ${d} kpc from the Sun.`, two: (v: number, a: string, b: string) => `${v} km/s: two possible positions, A at ${a} kpc or B at ${b} kpc. Velocity alone cannot tell which.`, zero: (v: number) => `${v} km/s matches no point in this direction (flat rotation).`,
    none: "not observed", unit: "K km/s", lon: "galactic longitude l (°)", lat: "latitude b (°)", vel: "LSR velocity (km/s)", sun: "Sun", centre: "galactic centre", from: "from the Sun", expected: "expected velocity",
    zoomIn: "Zoom in", zoomOut: "Zoom out", reset: "Initial view",
  },
} as const;
type Tab = keyof (typeof TXT)["it"]["tabs"];

function label(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, fill = "#fff", align: CanvasTextAlign = "center") {
  ctx.textAlign = align; ctx.lineWidth = 3; ctx.strokeStyle = "rgba(0,0,0,.85)"; ctx.strokeText(text, x, y); ctx.fillStyle = fill; ctx.fillText(text, x, y);
}

function useLazy<T>(need: boolean, make: () => T, deps: unknown[]): T | null {
  const ref = useRef<{ deps: unknown[]; v: T } | null>(null);
  if (need && (!ref.current || ref.current.deps.some((d, i) => d !== deps[i]))) ref.current = { deps, v: make() };
  return ref.current?.v ?? null;
}

export function Maps({ startTab, open3d: start3d, objects, spectrum, profiles, V, selected, v, onSelect, onNote, live, legend, lang }: { startTab?: Tab; open3d?: boolean; objects: SkyObj[]; spectrum?: ReactNode; profiles: MapProfile[]; V: number[]; selected: MapProfile; v: number | null; onSelect: (k: string) => void; onNote: (text: string | undefined) => void; live: LiveSpot | null; legend?: string; lang: Lang }) {
  const T = TXT[lang];
  const [tab, setTabState] = useState<Tab>(startTab ?? "sky");
  // la scheda scelta sta nell'indirizzo (?vista=…): con F5 il server la disegna subito, senza passare da quella di partenza
  const setTab = (k: Tab) => { setTabState(k); const u = new URL(window.location.href); u.searchParams.set("vista", k); window.history.replaceState(null, "", u); };
  const [open3d, setOpen3d] = useState(!!start3d);
  const ok = useMemo(() => profiles.filter((p) => p.ok), [profiles]);
  // le griglie sono pesanti: si calcolano solo per la mappa che si guarda (e si tengono)
  // il server non disegna le mappe (sono canvas): le griglie si calcolano nel browser, dopo il primo disegno della pagina
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const sky = useLazy(ready && (tab === "sky" || open3d), () => skyGrid(ok), [ok]);
  const lv = useLazy(ready && tab === "lv", () => lvGrid(ok, V), [ok, V]);
  const plane = useLazy(ready && (tab === "top" || tab === "ref"), () => planeGrid(ok, V), [ok, V]);

  // posizione attuale della parabola (solo se il puntamento è stato stimato): si aggiorna da sola, il cielo scorre a 15°/h
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { if (!live) return; const id = window.setInterval(() => setNow(Date.now()), 20_000); return () => window.clearInterval(id); }, [live]);
  const here = useMemo(() => (live ? toGalactic(live.ra + (15.0410686 * (now - live.t)) / 3.6e6, live.dec) : null), [live, now]);
  const GREEN = "#3ddc84";

  const nearest = (l: number, b: number | null, only: (p: MapProfile) => boolean = () => true) => {
    let best: MapProfile | null = null, bd = Infinity;
    for (const p of profiles) { if (!only(p)) continue; const d = Math.hypot(wrap(l - p.l) * (b === null ? 1 : Math.cos(p.b * RAD)), b === null ? 0 : b - p.b); if (d < bd) { bd = d; best = p; } }
    if (best && bd < 15) onSelect(best.key);
  };
  const lonOf = (x: number) => (((-x % 360) + 360) % 360);

  const skyOverlay = (ctx: CanvasRenderingContext2D, p: Proj) => {
    ctx.strokeStyle = "rgba(255,255,255,.12)"; ctx.lineWidth = 1;
    for (let x = -180; x <= 180; x += 30) { ctx.beginPath(); ctx.moveTo(p.X(x), p.Y(90)); ctx.lineTo(p.X(x), p.Y(-90)); ctx.stroke(); }
    for (let y = -60; y <= 60; y += 30) { ctx.beginPath(); ctx.moveTo(p.X(-180), p.Y(y)); ctx.lineTo(p.X(180), p.Y(y)); ctx.stroke(); }
    ctx.strokeStyle = "rgba(255,255,255,.8)"; ctx.setLineDash([2, 4]); ctx.beginPath(); ctx.moveTo(p.X(-180), p.Y(0)); ctx.lineTo(p.X(180), p.Y(0)); ctx.stroke(); ctx.setLineDash([]);
    const x = (l: number) => p.X(-wrap(l));
    // percorso della parabola durante la registrazione scelta, continuo anche dove mancano profili; ai bordi (l = ±180°) esce da un lato e rientra dall'altro
    const track = trackOf(profiles.filter((q) => q.session === selected.session));
    if (track.length > 1) {
      ctx.strokeStyle = "#29e6ff"; ctx.lineWidth = 2; ctx.lineJoin = "round"; ctx.beginPath();
      for (let i = 1; i < track.length; i++) {
        const x0 = -wrap(track[i - 1][0]), y0 = track[i - 1][1], y1 = track[i][1];
        const x1 = -wrap(track[i][0]), shift = x1 - x0 > 180 ? -360 : x1 - x0 < -180 ? 360 : 0;
        // segmento vicino a x0 (esce dal bordo) e, se attraversa il bordo, la sua copia che rientra dal lato opposto
        ctx.moveTo(p.X(x0), p.Y(y0)); ctx.lineTo(p.X(x1 + shift), p.Y(y1));
        if (shift) { ctx.moveTo(p.X(x0 - shift), p.Y(y0)); ctx.lineTo(p.X(x1), p.Y(y1)); }
      }
      ctx.stroke();
    }
    // profili provvisori (sessione in corso, da validare): cerchietti ambra tratteggiati
    ctx.strokeStyle = "#ffb347"; ctx.lineWidth = 1.2; ctx.setLineDash([2, 2]);
    for (const q of profiles) if (q.provvisoria) { ctx.beginPath(); ctx.arc(x(q.l), p.Y(q.b), 3, 0, 7); ctx.stroke(); }
    ctx.setLineDash([]);
    if (here && live) {
      const rr = Math.abs(p.Y(live.fascio / 2) - p.Y(0));
      ctx.strokeStyle = GREEN; ctx.lineWidth = 2; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.arc(x(here[0]), p.Y(here[1]), rr, 0, 7); ctx.stroke(); ctx.setLineDash([]);
      ctx.beginPath(); ctx.arc(x(here[0]), p.Y(here[1]), 4, 0, 7); ctx.fillStyle = GREEN; ctx.fill(); ctx.strokeStyle = "#000"; ctx.lineWidth = 1; ctx.stroke();
    }
    // Impronta del fascio: cerchio sulla sfera (raggio = metà fascio) proiettato come la mappa, quindi si allarga in longitudine verso i poli.
    const rho = (selected.fascio / 2) * RAD, b0 = selected.b * RAD;
    ctx.strokeStyle = "#29e6ff"; ctx.lineWidth = 1.5; ctx.setLineDash([4, 4]); ctx.beginPath();
    for (let i = 0; i <= 120; i++) {
      const th = (i / 120) * 2 * Math.PI;
      const sb = Math.max(-1, Math.min(1, Math.sin(b0) * Math.cos(rho) + Math.cos(b0) * Math.sin(rho) * Math.cos(th)));
      const bb = Math.asin(sb);
      const dl = Math.atan2(Math.sin(th) * Math.sin(rho) * Math.cos(b0), Math.cos(rho) - Math.sin(b0) * sb) / RAD;
      const X = p.X(-wrap(selected.l) - dl), Y = p.Y(bb / RAD);
      if (i) ctx.lineTo(X, Y); else ctx.moveTo(X, Y);
    }
    ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = "#29e6ff"; ctx.beginPath(); ctx.arc(x(selected.l), p.Y(selected.b), 5, 0, 7); ctx.fill();
  };

  const lvOverlay = (ctx: CanvasRenderingContext2D, p: Proj) => {
    ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.setLineDash([2, 4]); ctx.beginPath(); ctx.moveTo(p.X(-360), p.Y(0)); ctx.lineTo(p.X(0), p.Y(0)); ctx.stroke(); ctx.setLineDash([]);
    if (here) { ctx.strokeStyle = GREEN; ctx.lineWidth = 2; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.moveTo(p.X(-here[0]), p.Y(V[V.length - 1])); ctx.lineTo(p.X(-here[0]), p.Y(V[0])); ctx.stroke(); ctx.setLineDash([]); }
    if (!selected.ok || Math.abs(selected.b) > 5) return; // non contribuisce al diagramma: lo dice la nota sotto
    const x = p.X(-selected.l);
    ctx.strokeStyle = "#29e6ff"; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(x, p.Y(V[V.length - 1])); ctx.lineTo(x, p.Y(V[0])); ctx.stroke();
    if (v !== null) { ctx.fillStyle = "#29e6ff"; ctx.beginPath(); ctx.arc(x, p.Y(v), 4.5, 0, 7); ctx.fill(); }
  };

  const planeBase = (ctx: CanvasRenderingContext2D, p: Proj, refs: boolean) => {
    const px = (km: number) => Math.abs(p.X(km) - p.X(0));
    ctx.strokeStyle = "rgba(255,255,255,.55)";
    for (const r of [4, R0, 12, 16]) { ctx.lineWidth = r === R0 ? 1.3 : 0.8; ctx.setLineDash(r === R0 ? [] : [2, 4]); ctx.beginPath(); ctx.arc(p.X(0), p.Y(0), px(r), 0, 7); ctx.stroke(); }
    ctx.setLineDash([]); ctx.lineWidth = 0.8; ctx.font = "11px system-ui";
    const ray = (l: number, d: number, from = 0) => { ctx.beginPath(); ctx.moveTo(p.X(sunView(l, from)[0]), p.Y(sunView(l, from)[1])); ctx.lineTo(p.X(sunView(l, d)[0]), p.Y(sunView(l, d)[1])); ctx.stroke(); };
    const at = (l: number, d: number) => [p.X(sunView(l, d)[0]), p.Y(sunView(l, d)[1])] as const;
    ctx.strokeStyle = "rgba(255,255,255,.28)";
    if (!refs) for (let l = 0; l < 360; l += 30) { ctx.strokeStyle = "rgba(255,255,255,.28)"; ctx.lineWidth = 0.8; ray(l, 8.5); if (px(1) >= 8 || l % 60 === 30) label(ctx, `l=${l}`, ...at(l, 9.4)); }
    else {
      const close = px(1) > 30; // vista ravvicinata: costellazioni e oggetti vicini; da lontano le direzioni principali
      if (close) for (const [name, l] of CONSTELLATIONS) { ray(l, 4.8, 0.25); const [x, y] = at(l, 5.3); label(ctx, name, x, y, "#ffd54a"); label(ctx, `l=${l}`, x, y + 13, "#ffd54a"); ctx.strokeStyle = "rgba(255,255,255,.28)"; ctx.lineWidth = 0.8; }
      else for (const [name, l] of FAR) { ctx.strokeStyle = "rgba(255,255,255,.28)"; ctx.lineWidth = 0.8; ray(l, 9.5); label(ctx, name, ...at(l, 9.5), "#ffd54a"); }
      for (const [name, l, d, ox, oy] of LANDMARKS) {
        if (close ? d >= 6 : d < 3) continue;
        const [x, y] = at(l, d), far = close && Math.hypot(ox, oy) > 15, dx = far ? ox : ox < 0 ? -9 : 9, dy = far ? oy : oy;
        if (far) { ctx.strokeStyle = "rgba(255,255,255,.7)"; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + dx, y + dy); ctx.stroke(); }
        ctx.beginPath(); ctx.arc(x, y, 3.5, 0, 7); ctx.fillStyle = "#5fe3ff"; ctx.fill(); ctx.strokeStyle = "#000"; ctx.lineWidth = 1; ctx.stroke();
        label(ctx, name, x + dx, y + dy + 4, "#fff", dx < 0 ? "right" : "left");
      }
    }
    // Centro galattico e Sole
    ctx.strokeStyle = "#fff"; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(p.X(0) - 7, p.Y(0)); ctx.lineTo(p.X(0) + 7, p.Y(0)); ctx.moveTo(p.X(0), p.Y(0) - 7); ctx.lineTo(p.X(0), p.Y(0) + 7); ctx.stroke();
    label(ctx, T.centre, p.X(0), p.Y(0) + 21);
    const sx = p.X(0), sy = p.Y(R0);
    ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5 - Math.PI / 2, r = i % 2 ? 3.6 : 9; ctx.lineTo(sx + r * Math.cos(a), sy + r * Math.sin(a)); } ctx.closePath();
    ctx.fillStyle = "#ffd54a"; ctx.fill(); ctx.strokeStyle = "#000"; ctx.lineWidth = 1; ctx.stroke();
    label(ctx, T.sun, sx - 14, sy - 8, "#ffd54a", "right");
  };

  // distanze a cui la rotazione piatta prevede la velocità scelta sullo spettro (null: qui non si possono stimare)
  const dists = useMemo(() => {
    if (v === null || !selected.ok || Math.abs(selected.b) > 10 || Math.abs(Math.sin(selected.l * RAD)) < 0.25) return null;
    const out: number[] = [];
    // solo dentro la Galassia disegnata: oltre il bordo non ci sono dati e il punto uscirebbe dalla linea
    let prev = radialVelocity(selected.l, 0.1) - v;
    const edge = edgeOf(selected.l);
    for (let d = 0.15; d <= edge; d += 0.05) {
      const cur = radialVelocity(selected.l, d) - v;
      if (prev * cur < 0) out.push(d - 0.025);
      prev = cur;
    }
    return out;
  }, [v, selected]);
  const distNote = v === null || dists === null ? undefined : dists.length === 0 ? T.zero(v) : dists.length === 1 ? T.one(v, dists[0].toFixed(1)) : T.two(v, dists[0].toFixed(1), dists[1].toFixed(1));

  const planeOverlay = (ctx: CanvasRenderingContext2D, p: Proj) => {
    planeBase(ctx, p, false);
    if (here) { const [gx, gy] = sunView(here[0], edgeOf(here[0])); ctx.strokeStyle = GREEN; ctx.lineWidth = 2; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.moveTo(p.X(0), p.Y(R0)); ctx.lineTo(p.X(gx), p.Y(gy)); ctx.stroke(); ctx.setLineDash([]); }
    if (!selected.ok) return;
    // la direzione di vista va dal Sole fino al bordo della Galassia (raggio 16 kpc), da qualunque parte guardi;
    // se il profilo è lontano dal piano non entra nella mappa: la riga resta (tratteggiata e più tenue) per seguire la registrazione
    const [ex, ey] = sunView(selected.l, edgeOf(selected.l)), off = Math.abs(selected.b) > 10;
    ctx.strokeStyle = off ? "rgba(41,230,255,.55)" : "#29e6ff"; ctx.lineWidth = 1.2; ctx.setLineDash(off ? [5, 4] : []); ctx.beginPath(); ctx.moveTo(p.X(0), p.Y(R0)); ctx.lineTo(p.X(ex), p.Y(ey)); ctx.stroke(); ctx.setLineDash([]);
    if (off) return;
    // dove si troverebbe il gas alla velocità indicata sullo spettro; con due soluzioni, A è la più vicina
    (dists ?? []).forEach((d, i) => {
      const [x, y] = sunView(selected.l, d);
      ctx.beginPath(); ctx.arc(p.X(x), p.Y(y), 5.5, 0, 7); ctx.fillStyle = "#29e6ff"; ctx.fill(); ctx.strokeStyle = "#000"; ctx.lineWidth = 1; ctx.stroke();
      ctx.font = "bold 12px system-ui";
      label(ctx, `${dists!.length > 1 ? (i ? "B · " : "A · ") : ""}${d.toFixed(1)} kpc`, p.X(x) + 8, p.Y(y) - 8, "#29e6ff", "left");
    });
  };

  const planeRead = (x: number, y: number) => {
    const d = Math.hypot(x, R0 - y), l = (Math.atan2(x, R0 - y) / RAD + 360) % 360, t = plane ? sample(plane, x, y) : null;
    return `l ${l.toFixed(0)}° · ${d.toFixed(1)} kpc ${T.from} · ${T.expected} ${radialVelocity(l, d).toFixed(0)} km/s · ${t === null ? T.none : `${t.toFixed(1)} K`}`;
  };
  // solo i profili che formano la mappa (buoni, entro 10° dal piano) e solo la direzione: così la riga arriva dove hai cliccato
  const pickPlane = (x: number, y: number) => nearest((Math.atan2(x, R0 - y) / RAD + 360) % 360, null, (q) => q.ok && Math.abs(q.b) <= 10);

  const note = (max: number) => (!selected.ok ? T.bad : Math.abs(selected.b) > max ? T.notUsed(selected.b.toFixed(1), max) : undefined);
  // i messaggi non stanno sopra il grafico (lo sposterebbero): li mostra chi usa la mappa, sotto la riproduzione
  const message = tab === "lv" ? note(5) : tab === "top" ? note(10) ?? distNote : undefined;
  useEffect(() => { onNote(message); }, [message, onNote]);
  const common = { zoomIn: T.zoomIn, zoomOut: T.zoomOut, reset: T.reset, help: T.hint };
  const kpc = (n: number) => String(+n.toFixed(1));
  const ls = ok.map((p) => p.l), bs = ok.map((p) => p.b);
  const observed: Win = ok.length ? { x0: -(Math.max(...ls) + 10), x1: -(Math.min(...ls) - 10), y0: Math.min(...bs) - 9, y1: Math.max(...bs) + 9 } : { x0: -180, x1: 180, y0: -90, y1: 90 };
  const wholeSky: Win = { x0: -180, x1: 180, y0: -90, y1: 90 };
  const galaxy: Win = { x0: -18, x1: 18, y0: -18, y1: 18 };
  const around: Win = { x0: -6, x1: 6, y0: R0 - 6, y1: R0 + 6 };

  return (
    <section className="maps">
      {/* a tutto schermo: fuori dal riquadro (un antenato con sfocatura fa da riferimento al posizionamento fisso) */}
      {ready && open3d && sky && createPortal(<SkyBoundary lang={lang} onClose={() => setOpen3d(false)}><Sky3D objects={objects} spectrum={spectrum} grid={sky} profiles={profiles} selected={selected} onSelect={onSelect} lang={lang} onClose={() => setOpen3d(false)} dish={here && live ? { l: here[0], b: here[1], fascio: live.fascio } : null} /></SkyBoundary>, document.body)}
      <div className="maps-top">
        <div className="sig-tabs" role="tablist">
          {(Object.keys(T.tabs) as Tab[]).map((k) => <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => setTab(k)}>{T.tabs[k]}</button>)}
        </div>
        <button type="button" className="btn small" onClick={() => setOpen3d(true)}><Globe size={14} aria-hidden /> {lang === "it" ? "Esplora il cielo in 3D" : "Explore the 3D sky"}</button>
      </div>
      <p>{T.help[tab]}</p>
      {!(tab === "sky" ? sky : tab === "lv" ? lv : plane) && <div className="m-skel" style={{ height: 420 }} aria-busy="true" />}
      {tab === "sky" && sky && <MapCanvas key="sky" {...common} narrow={0.9} grid={sky} home={wholeSky} equal ratio={0.5} label={T.tabs.sky} presets={[{ label: T.all, win: wholeSky }]}
        overlay={skyOverlay} xTick={(x) => `${lonOf(x).toFixed(0)}°`} yTick={(y) => `${y.toFixed(0)}°`} xTitle={T.lon} yTitle={T.lat}
        read={(x, y) => { const t = sample(sky, x, y); return `l ${lonOf(x).toFixed(1)}° · b ${y.toFixed(1)}° · ${t === null ? T.none : `${t.toFixed(0)} ${T.unit}`}`; }}
        onPick={(x, y) => nearest(lonOf(x), y)} />}
      {tab === "lv" && lv && <MapCanvas key="lv" {...common} start={{ x0: observed.x0, x1: observed.x1, y0: -140, y1: 140 }} narrow={0.9} grid={lv} home={{ x0: -270, x1: 0, y0: -150, y1: 150 }} equal={false} ratio={0.5} label={T.tabs.lv}
        presets={[{ label: T.observed, win: { x0: observed.x0, x1: observed.x1, y0: -140, y1: 140 } }, { label: T.all, win: { x0: -270, x1: 0, y0: -150, y1: 150 } }]}
        overlay={lvOverlay} xTick={(x) => `${(-x).toFixed(0)}°`} xTitle={T.lon} yTitle={T.vel}
        read={(x, y) => { const t = sample(lv, x, y); return `l ${(-x).toFixed(1)}° · v ${y.toFixed(0)} km/s · ${t === null ? T.none : `${t.toFixed(1)} K`}`; }}
        onPick={(x) => nearest(-x, 0)} />}
      {tab === "top" && plane && <MapCanvas key="top" {...common} grid={plane} home={galaxy} equal ratio={0.72} label={T.tabs.top} presets={[{ label: T.galaxy, win: galaxy }, { label: T.around, win: around }]}
        overlay={planeOverlay} xTick={kpc} xTitle="kpc" yTitle="kpc" read={planeRead} onPick={pickPlane} />}
      {tab === "ref" && plane && <MapCanvas key="ref" {...common} grid={plane} home={around} equal ratio={0.72} label={T.tabs.ref} presets={[{ label: T.around, win: around }, { label: T.galaxy, win: galaxy }]}
        overlay={(ctx, p) => planeBase(ctx, p, true)} xTick={kpc} xTitle="kpc" yTitle="kpc" read={planeRead} onPick={pickPlane} />}
    {legend && <p className="map-legend">{legend}</p>}
    </section>
  );
}
