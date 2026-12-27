"use client";
import { useState } from "react";
import type { Cls, Daily } from "./lib/types";
import { CLS, p2, it, niceMax, ticks } from "./lib/format";
import { useWidth } from "./lib/api";

const ORDER: Cls[] = ["underdense", "overdense", "head_echo"];
const DAY = 86400;
const dm = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;

export default function DailyChart({ data }: { data: Daily | null }) {
  const [ref, W] = useWidth<HTMLDivElement>();
  const [hov, setHov] = useState<number | null>(null);
  const H = 300, L = 40, R = 10, B = 28;
  if (!data) return <div ref={ref} className="m-skel" style={{ height: H }} />;

  const n = data.days, day = (i: number) => data.start + i * DAY;
  const dayIso = (i: number) => new Date(day(i) * 1000).toISOString().slice(0, 10);
  const totals = Array.from({ length: n }, (_, i) => ORDER.reduce((s, k) => s + (data.counts[k]?.[i] || 0), 0));
  const max = niceMax(Math.max(4, ...totals));
  const bands = data.showers.map((s) => ({
    ...s, a: Math.max(0, (Date.parse(s.from) / 1000 - data.start) / DAY), b: Math.min(n, (Date.parse(s.to) / 1000 - data.start) / DAY + 1),
    p: (Date.parse(s.peak) / 1000 - data.start) / DAY + 0.5,
  }));
  // corsie per le etichette: sciami sovrapposti su righe diverse
  const laneEnd: number[] = [];
  const lanes = bands.map((s) => { let l = laneEnd.findIndex((e) => e <= s.a + 0.01); if (l < 0) l = laneEnd.length; laneEnd[l] = s.b; return l; });
  const T = 10 + Math.max(0, laneEnd.length) * 15;
  const iw = Math.max(10, W - L - R), ih = H - T - B, bw = iw / n, y = (v: number) => T + ih - (v / max) * ih;
  const hueOf = (name: string) => [...name].reduce((a, c) => a + c.charCodeAt(0), 0) % 360;
  const step = n > 200 ? 30 : n > 60 ? 14 : n > 35 ? 7 : n > 16 ? 3 : 1;
  const tipShowers = hov != null ? data.showers.filter((s) => dayIso(hov) >= s.from && dayIso(hov) <= s.to) : [];

  return (
    <div>
      <div className="cw" ref={ref} onMouseLeave={() => setHov(null)}>
        {W > 0 && (
          <svg width={W} height={H} onMouseMove={(e) => {
            const i = Math.floor((e.clientX - e.currentTarget.getBoundingClientRect().left - L) / bw); setHov(i >= 0 && i < n ? i : null);
          }}>
            {bands.map((s, i) => { const c = `hsl(${hueOf(s.name)} 80% 65%)`; const x = L + s.a * bw, w = (s.b - s.a) * bw; return (
              <g key={s.name + s.peak}>
                <rect x={x} y={T} width={w} height={ih} fill={c} opacity={.1} />
                <line x1={L + s.p * bw} x2={L + s.p * bw} y1={T} y2={T + ih} stroke={c} strokeWidth={1.3} strokeDasharray="4 3" opacity={.8} />
                <rect x={x} y={4 + lanes[i] * 15} width={w} height={3} rx={1.5} fill={c} opacity={.9} />
                <text x={Math.min(Math.max(x + 3, L), W - R - 60)} y={4 + lanes[i] * 15 + 13} className="m-axis" style={{ fill: c, fontSize: 11 }}>{s.name}</text>
              </g>); })}
            {ticks(max, 4).map((t) => (<g key={t}><line x1={L} x2={W - R} y1={y(t)} y2={y(t)} className="gridl" /><text x={L - 8} y={y(t) + 4} textAnchor="end" className="m-axis">{t}</text></g>))}
            {hov != null && <rect x={L + hov * bw} y={T} width={bw} height={ih} fill="rgba(var(--acc-rgb),.1)" />}
            {Array.from({ length: n }, (_, i) => {
              let acc = 0;
              return ORDER.map((k, j) => {
                const v = data.counts[k]?.[i] || 0; if (!v) return null;
                const y0 = y(acc), y1 = y(acc + v); acc += v;
                return <rect key={k + i} x={L + i * bw + Math.min(1, bw * .12)} width={Math.max(1, bw - Math.min(2, bw * .24))} y={y1} height={Math.max(0, y0 - y1 - (j ? 1 : 0))} rx={Math.min(2, bw / 4)} fill={CLS[k].color} opacity={hov == null || hov === i ? 1 : .6} />;
              });
            })}
            {Array.from({ length: n }, (_, i) => {
              const d = new Date(day(i) * 1000);
              if ((n - 1 - i) % step) return null;
              return <text key={i} x={L + i * bw + bw / 2} y={H - 8} textAnchor="middle" className="m-axis">{p2(d.getUTCDate())}/{p2(d.getUTCMonth() + 1)}</text>;
            })}
          </svg>
        )}
        {hov != null && (
          <div className="m-tip" style={{ left: Math.min(Math.max(L + hov * bw + bw / 2, 100), W - 100), top: Math.max(T + 20, y(totals[hov]) - 8) }}>
            <div className="tip-t">{dm(dayIso(hov))}/{dayIso(hov).slice(0, 4)} · giornata UTC</div>
            {ORDER.map((k) => <div key={k} className="tip-row"><i style={{ background: CLS[k].color }} />{CLS[k].name}<b>{data.counts[k]?.[hov] || 0}</b></div>)}
            <div className="tip-row" style={{ marginTop: 4, borderTop: "1px solid var(--line)", paddingTop: 4 }}>Totale<b>{it(totals[hov])}</b></div>
            {tipShowers.map((s) => <div key={s.name} className="tip-row" style={{ color: `hsl(${hueOf(s.name)} 80% 70%)` }}>✦ {s.name}{dayIso(hov) === s.peak ? " · picco" : ""}</div>)}
          </div>
        )}
      </div>
      <div className="legend">
        {ORDER.map((k) => <span key={k} className="lg" style={{ "--c": CLS[k].color, cursor: "default" } as React.CSSProperties}><i />{CLS[k].name}</span>)}
        {bands.length > 0 && <span className="lg" style={{ cursor: "default" }}>✦ fascia colorata = periodo di attività dello sciame, linea tratteggiata = massimo ({bands.map((s) => `${s.name} ${dm(s.peak)}`).join(" · ")})</span>}
      </div>
    </div>
  );
}
