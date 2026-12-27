"use client";
import { useMemo, useState } from "react";
import { useWidth } from "./lib/api";
import { p2 } from "./lib/format";

export default function NoiseChart({ data }: { data: [number, number][] | undefined }) {
  const [ref, W] = useWidth<HTMLDivElement>();
  const [range, setRange] = useState(48);
  const [hov, setHov] = useState<number | null>(null);
  const H = 190, L = 44, R = 10, T = 10, B = 24;
  const pts = useMemo(() => {
    if (!data?.length) return [];
    const t1 = data[data.length - 1][0], t0 = t1 - range * 3600;
    return data.filter((p) => p[0] >= t0);
  }, [data, range]);
  if (!data) return <div ref={ref} className="m-skel" style={{ height: H }} />;
  // gli spike (lo strumento va in saturazione o riparte) schiacciano la scala: limiti robusti sui percentili
  const s = pts.map((p) => p[1]).sort((a, b) => a - b);
  const lo0 = s[Math.floor(s.length * 0.02)] ?? -100, hi0 = s[Math.floor(s.length * 0.98)] ?? -80;
  const pad = Math.max(1, (hi0 - lo0) * 0.15), lo = lo0 - pad, hi = hi0 + pad;
  const t0 = pts[0]?.[0] ?? 0, t1 = pts[pts.length - 1]?.[0] ?? 1;
  const iw = Math.max(10, W - L - R), ih = H - T - B;
  const X = (t: number) => L + ((t - t0) / Math.max(1, t1 - t0)) * iw;
  const Y = (v: number) => T + ih - ((Math.max(lo, Math.min(hi, v)) - lo) / (hi - lo)) * ih;
  const path = pts.map((p, i) => `${i ? "L" : "M"}${X(p[0]).toFixed(1)},${Y(p[1]).toFixed(1)}`).join("");
  const hp = hov != null ? pts[hov] : null;
  const yt = [0, 1, 2, 3].map((i) => lo + ((hi - lo) * i) / 3);
  const xt = Array.from({ length: 6 }, (_, i) => t0 + ((t1 - t0) * i) / 5);
  const hm = (t: number) => { const d = new Date(t * 1000); return `${p2(d.getUTCDate())}/${p2(d.getUTCMonth() + 1)} ${p2(d.getUTCHours())}:${p2(d.getUTCMinutes())}`; };
  return (
    <div>
      <div className="card-h" style={{ marginBottom: 0 }}>
        <div><h2>Rumore di fondo</h2><p>Livello del ricevitore nel tempo: sale con i disturbi, scende quando la banda è pulita</p></div>
        <div className="pills">{[[6, "6 h"], [48, "48 h"], [168, "7 g"], [720, "30 g"]].map(([v, l]) => <button key={v} className={range === v ? "m-on" : ""} onClick={() => setRange(v as number)}>{l}</button>)}</div>
      </div>
      <div className="cw" ref={ref} onMouseLeave={() => setHov(null)}>
        {W > 0 && pts.length > 1 ? (
          <svg width={W} height={H} onMouseMove={(e) => {
            const t = t0 + ((e.clientX - e.currentTarget.getBoundingClientRect().left - L) / iw) * (t1 - t0);
            let b = 0, bd = Infinity; pts.forEach((p, i) => { const d = Math.abs(p[0] - t); if (d < bd) { bd = d; b = i; } }); setHov(b);
          }}>
            <defs><linearGradient id="nz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4ade80" stopOpacity=".35" /><stop offset="1" stopColor="#4ade80" stopOpacity="0" /></linearGradient></defs>
            {yt.map((t) => (<g key={t}><line x1={L} x2={W - R} y1={Y(t)} y2={Y(t)} className="gridl" /><text x={L - 8} y={Y(t) + 4} textAnchor="end" className="m-axis">{t.toFixed(0)}</text></g>))}
            {xt.map((t, i) => <text key={i} x={X(t)} y={H - 6} textAnchor={i === 0 ? "start" : i === 5 ? "end" : "middle"} className="m-axis">{hm(t)}</text>)}
            <text x={L} y={T - 1} className="m-axis" style={{ fill: "var(--ok)" }}>dB</text>
            <path d={`${path}L${X(t1)},${T + ih}L${X(t0)},${T + ih}Z`} fill="url(#nz)" />
            <path d={path} fill="none" stroke="#4ade80" strokeWidth={2} strokeLinejoin="round" />
            {hp && <g><line x1={X(hp[0])} x2={X(hp[0])} y1={T} y2={T + ih} stroke="rgba(var(--ink-rgb),.35)" /><circle cx={X(hp[0])} cy={Y(hp[1])} r={4.5} fill="#4ade80" stroke="#050816" strokeWidth={2} /></g>}
          </svg>
        ) : <div className="empty" style={{ height: H }}>Nessun dato di rumore in questo intervallo</div>}
        {hp && <div className="m-tip" style={{ left: Math.min(Math.max(X(hp[0]), 80), W - 80), top: Math.max(34, Y(hp[1]) - 10) }}>
          <div className="tip-t">{hm(hp[0])} UTC</div><div className="tip-row">Rumore<b>{hp[1].toFixed(1)} dB</b></div></div>}
      </div>
    </div>
  );
}
