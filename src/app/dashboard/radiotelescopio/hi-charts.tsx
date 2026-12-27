"use client";
// Grafici aggiuntivi della dashboard: spettro dinamico di tutti i profili e andamento di picco e intensità integrata.
import { useEffect, useMemo, useRef, type PointerEvent } from "react";
import { rgb } from "./maps";
import { ramp } from "../theme-ramp";

export type ChartProfile = { key: string; ora: string; ok: boolean; t: (number | null)[]; peak: number; integral: number; provvisoria: boolean };


/** Spettro dinamico: una riga per profilo (in ordine di tempo), una colonna per velocità. Clic o trascinamento scelgono il profilo. */
export function Waterfall({ list, V, max, selected, v, onPick, onV, labels }: {
  list: ChartProfile[]; V: number[]; max: number; selected: number; v: number | null; labels: { vel: string; hint: string };
  onPick: (i: number) => void; onV: (v: number | null) => void;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const drag = useRef(false);
  useEffect(() => {
    const cv = ref.current; if (!cv) return;
    cv.width = V.length; cv.height = list.length;
    const ctx = cv.getContext("2d")!, img = ctx.createImageData(V.length, list.length);
    list.forEach((p, r) => p.t.forEach((x, c) => {
      const o = (r * V.length + c) * 4;
      let k: number[] = ramp(0.05); // velocità non misurata
      if (x !== null) { k = rgb(Math.pow(Math.max(0, x) / max, 0.6)); if (!p.ok) k = k.map((q) => Math.round(q * 0.45 + 40)); }
      img.data[o] = k[0]; img.data[o + 1] = k[1]; img.data[o + 2] = k[2]; img.data[o + 3] = 255;
    }));
    ctx.putImageData(img, 0, 0);
  }, [list, V, max]);
  const at = (e: PointerEvent<HTMLDivElement>) => {
    const b = e.currentTarget.getBoundingClientRect();
    return [Math.min(1, Math.max(0, (e.clientX - b.left) / b.width)), Math.min(1, Math.max(0, (e.clientY - b.top) / b.height))] as const;
  };
  const pick = (e: PointerEvent<HTMLDivElement>) => { const [, y] = at(e); onPick(Math.min(list.length - 1, Math.floor(y * list.length))); };
  const hover = (e: PointerEvent<HTMLDivElement>) => { const [x] = at(e); onV(V[Math.min(V.length - 1, Math.round(x * (V.length - 1)))]); if (drag.current) pick(e); };
  const px = (u: number) => ((u - V[0]) / (V[V.length - 1] - V[0])) * 100;
  const ticks = [-100, -50, 0, 50, 100].filter((u) => u >= V[0] && u <= V[V.length - 1]);
  return (
    <div className="hw">
      <div className="hw-box" onPointerDown={(e) => { drag.current = true; e.currentTarget.setPointerCapture(e.pointerId); pick(e); }}
        onPointerMove={hover} onPointerUp={() => { drag.current = false; }} onPointerLeave={() => onV(null)} role="img" aria-label={labels.hint}>
        <canvas ref={ref} />
        <i className="hw-row" style={{ top: `${(selected / list.length) * 100}%`, height: `${100 / list.length}%` }} />
        {v !== null && <i className="hw-col" style={{ left: `${px(v)}%` }} />}
      </div>
      <div className="hw-axis">{ticks.map((u) => <span key={u} style={{ left: `${px(u)}%` }}>{u}</span>)}<em>{labels.vel}</em></div>
    </div>
  );
}

const W = 560, H = 200, L = 42, R = 8, T = 10, B = 26;
const niceMax = (m: number) => { const p = 10 ** Math.floor(Math.log10(Math.max(m, 1e-6))); return ([1, 2, 2.5, 5, 10].map((k) => k * p).find((s) => s >= m * 1.05)) ?? 10 * p; };

/** Andamento di una grandezza lungo i profili; i profili disturbati sono cerchi vuoti color ambra. */
export function Trend({ list, field, color, unit, selected, onPick, dayLabel, digits = 1 }: {
  list: ChartProfile[]; field: "peak" | "integral"; color: string; unit: string; selected: number; onPick: (i: number) => void; dayLabel: (iso: string) => string; digits?: number;
}) {
  // la geometria dipende solo dai dati, non dal profilo scelto: si calcola una volta e si ridisegna solo il cursore
  const g = useMemo(() => {
    const vals = list.map((p) => p[field]), max = niceMax(Math.max(...vals.filter((_, i) => list[i].ok), 1));
    const n = list.length, x = (i: number) => L + (n <= 1 ? 0 : (i / (n - 1)) * (W - L - R)), y = (q: number) => T + (1 - Math.min(1, Math.max(0, q / max))) * (H - T - B);
    const segs: string[][] = []; let cur: string[] = [];
    list.forEach((p, i) => { if (p.ok) cur.push(`${x(i).toFixed(1)},${y(vals[i]).toFixed(1)}`); else if (cur.length) { segs.push(cur); cur = []; } }); if (cur.length) segs.push(cur);
    const days: number[] = []; let prev = ""; list.forEach((p, i) => { const d = dayLabel(p.ora); if (d !== prev) days.push(i); prev = d; });
    const step = Math.max(1, Math.ceil(days.length / 8));
    return { vals, max, n, x, y, segs, step, days: days.filter((_, k) => k % step === 0).map((i) => [i, dayLabel(list[i].ora)] as const), bad: list.flatMap((p, i) => (p.ok ? [] : [i])) };
  }, [list, field, dayLabel]);
  const { vals, max, n, x, y, segs, days, bad } = g;
  const move = (e: PointerEvent<SVGSVGElement>) => {
    const b = e.currentTarget.getBoundingClientRect(), fx = ((e.clientX - b.left) / b.width) * W;
    onPick(Math.min(n - 1, Math.max(0, Math.round(((fx - L) / (W - L - R)) * (n - 1)))));
  };
  const id = "g" + color.replace(/\W/g, "");
  const grid = [0, 0.25, 0.5, 0.75, 1].map((f) => f * max);
  const shape = useMemo(() => (
    <>
      <defs><linearGradient id={id} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={color} stopOpacity=".38" /><stop offset="1" stopColor={color} stopOpacity="0" /></linearGradient></defs>
      {grid.map((q) => <g key={q}><line x1={L} x2={W - R} y1={y(q)} y2={y(q)} className="ht-g" /><text x={L - 6} y={y(q) + 4} textAnchor="end">{+q.toFixed(digits)}</text></g>)}
      {segs.map((s, k) => s.length > 1 && <g key={k}><polygon points={`${s[0].split(",")[0]},${y(0)} ${s.join(" ")} ${s[s.length - 1].split(",")[0]},${y(0)}`} fill={`url(#${id})`} /><polyline points={s.join(" ")} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" /></g>)}
      {bad.map((i) => <circle key={i} cx={x(i)} cy={y(vals[i])} r="2.6" fill="none" stroke="#fbbf24" strokeWidth="1.2" />)}
      {days.map(([i, label]) => <text key={i} x={x(i)} y={H - 8} textAnchor="middle">{label}</text>)}
      <text x={L} y={T - 1} className="ht-u">{unit}</text>
    </>
    // eslint-disable-next-line react-hooks/exhaustive-deps
  ), [g, color, unit, digits]);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="ht" role="img" onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); move(e); }} onPointerMove={(e) => { if (e.buttons) move(e); }}>
      {shape}
      <line x1={x(selected)} x2={x(selected)} y1={T} y2={H - B} className="ht-c" />
      <circle cx={x(selected)} cy={y(vals[selected])} r="4.5" fill={color} stroke="#fff" strokeWidth="1.4" />
    </svg>
  );
}
