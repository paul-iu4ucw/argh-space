"use client";
import { useState } from "react";
import type { Hist } from "./lib/types";
import { niceMax, ticks } from "./lib/format";
import { useWidth } from "./lib/api";

export default function Histogram({ h, color, fmt, unit, label, zero }: {
  h: Hist | undefined; color: string; fmt: (edge: number) => string; unit: string; label: string; zero?: boolean;
}) {
  const [ref, W] = useWidth<HTMLDivElement>();
  const [hov, setHov] = useState<number | null>(null);
  const H = 200, L = 28, R = 4, T = 8, B = 24;
  if (!h) return <div ref={ref} className="m-skel" style={{ height: H }} />;
  const n = h.counts.length, max = niceMax(Math.max(3, ...h.counts)), iw = Math.max(10, W - L - R), ih = H - T - B, bw = iw / n;
  const y = (v: number) => T + ih - (v / max) * ih, total = h.counts.reduce((a, b) => a + b, 0);
  const xs = (i: number) => L + i * bw;
  const every = [1, 2, 3, 4, 5, 6, 8, 10, 12].find((s) => n / s <= 8) ?? 12;
  return (
    <div className="cw" ref={ref} onMouseLeave={() => setHov(null)}>
      {W > 0 && (
        <svg width={W} height={H} onMouseMove={(e) => {
          const i = Math.floor((e.clientX - e.currentTarget.getBoundingClientRect().left - L) / bw); setHov(i >= 0 && i < n ? i : null);
        }}>
          {ticks(max, 3).map((t) => (<g key={t}><line x1={L} x2={W - R} y1={y(t)} y2={y(t)} className="gridl" /><text x={L - 6} y={y(t) + 4} textAnchor="end" className="m-axis">{t}</text></g>))}
          {zero && h.edges[0] < 0 && h.edges[n] > 0 && (() => { const z = L + (-h.edges[0] / (h.edges[n] - h.edges[0])) * iw; return <line x1={z} x2={z} y1={T} y2={T + ih} stroke="rgba(var(--ink-rgb),.3)" strokeDasharray="3 3" />; })()}
          {h.counts.map((v, i) => v > 0 && <rect key={i} x={xs(i) + (bw > 6 ? 1 : 0)} width={Math.max(1, bw - (bw > 6 ? 2 : 0))} y={y(v)} height={ih - (y(v) - T)} rx={Math.min(3, bw / 3)} fill={color} opacity={hov == null || hov === i ? 1 : .5} />)}
          {hov != null && <rect x={xs(hov)} y={T} width={bw} height={ih} fill="rgba(var(--ink-rgb),.06)" />}
          {h.counts.map((_, i) => i % every === 0 && <text key={i} x={xs(i)} y={H - 6} textAnchor="middle" className="m-axis">{fmt(h.edges[i])}</text>)}
        </svg>
      )}
      {hov != null && <div className="m-tip" style={{ left: Math.min(Math.max(xs(hov) + bw / 2, 80), W - 80), top: Math.max(34, y(h.counts[hov]) - 8) }}>
        <div className="tip-t">{label} {fmt(h.edges[hov])} → {fmt(h.edges[hov + 1])} {unit}</div>
        <div className="tip-row">Eventi<b>{h.counts[hov]}</b></div>
        <div className="tip-row">Quota<b>{total ? ((100 * h.counts[hov]) / total).toFixed(0) : 0} %</b></div></div>}
    </div>
  );
}
