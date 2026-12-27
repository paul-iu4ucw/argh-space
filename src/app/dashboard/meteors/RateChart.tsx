"use client";
import { useMemo, useState } from "react";
import type { Cls, Rate } from "./lib/types";
import { CLS, p2, niceMax, ticks } from "./lib/format";
import { useWidth } from "./lib/api";

const ORDER: Cls[] = ["underdense", "overdense", "head_echo", "fragment", "aircraft", "interference", "carrier"];

export default function RateChart({ rate }: { rate: Rate | null }) {
  const [ref, W] = useWidth<HTMLDivElement>();
  const [off, setOff] = useState<Set<Cls>>(new Set());
  const [hov, setHov] = useState<number | null>(null);
  const H = 280, L = 34, R = 8, T = 10, B = 26;

  const keys = useMemo(() => ORDER.filter((k) => rate?.counts[k]), [rate]);
  if (!rate) return <div ref={ref} className="m-skel" style={{ height: H }} />;
  const on = keys.filter((k) => !off.has(k));
  const totals = Array.from({ length: rate.hours }, (_, i) => on.reduce((s, k) => s + (rate.counts[k]![i] || 0), 0));
  const max = niceMax(Math.max(4, ...totals));
  const iw = Math.max(10, W - L - R), ih = H - T - B, bw = iw / rate.hours, y = (v: number) => T + ih - (v / max) * ih;
  const hourDate = (i: number) => new Date((rate.start + i * 3600) * 1000);
  const tip = hov != null ? hov : null;

  return (
    <div>
      <div className="cw" ref={ref} onMouseLeave={() => setHov(null)}>
        {W > 0 && (
          <svg width={W} height={H} onMouseMove={(e) => {
            const x = e.clientX - e.currentTarget.getBoundingClientRect().left - L;
            const i = Math.floor(x / bw); setHov(i >= 0 && i < rate.hours ? i : null);
          }}>
            {ticks(max, 4).map((t) => (<g key={t}><line x1={L} x2={W - R} y1={y(t)} y2={y(t)} className="gridl" /><text x={L - 8} y={y(t) + 4} textAnchor="end" className="m-axis">{t}</text></g>))}
            {tip != null && <rect x={L + tip * bw} y={T} width={bw} height={ih} fill="rgba(var(--acc-rgb),.08)" />}
            {Array.from({ length: rate.hours }, (_, i) => {
              let acc = 0;
              return on.map((k, j) => {
                const v = rate.counts[k]![i] || 0; if (!v) return null;
                const y0 = y(acc), y1 = y(acc + v); acc += v;
                return <rect key={k + i} x={L + i * bw + 1} width={Math.max(1, bw - 2)} y={y1} height={Math.max(0, y0 - y1 - (j ? 1.5 : 0))} rx={2} fill={CLS[k].color} opacity={tip == null || tip === i ? 1 : .55} />;
              });
            })}
            {Array.from({ length: rate.hours }, (_, i) => {
              const d = hourDate(i), h = d.getUTCHours();
              if (h % 6) return null;
              return <text key={i} x={L + i * bw + bw / 2} y={H - 6} textAnchor="middle" className="m-axis" fill={h === 0 ? "var(--acc)" : undefined} style={h === 0 ? { fill: "var(--acc)" } : undefined}>{h === 0 ? `${p2(d.getUTCDate())}/${p2(d.getUTCMonth() + 1)}` : `${p2(h)}h`}</text>;
            })}
          </svg>
        )}
        {tip != null && (() => {
          const d = hourDate(tip);
          return (
            <div className="m-tip" style={{ left: Math.min(Math.max(L + tip * bw + bw / 2, 90), W - 90), top: Math.max(30, y(totals[tip]) - 8) }}>
              <div className="tip-t">{p2(d.getUTCDate())}/{p2(d.getUTCMonth() + 1)} · {p2(d.getUTCHours())}:00–{p2(d.getUTCHours())}:59 UTC</div>
              {on.map((k) => <div key={k} className="tip-row"><i style={{ background: CLS[k].color }} />{CLS[k].name}<b>{rate.counts[k]![tip] || 0}</b></div>)}
              <div className="tip-row" style={{ marginTop: 4, borderTop: "1px solid var(--line)", paddingTop: 4 }}>Totale<b>{totals[tip]}</b></div>
            </div>
          );
        })()}
      </div>
      <div className="legend">
        {keys.map((k) => (
          <button key={k} className={"lg" + (off.has(k) ? " m-off" : "")} style={{ "--c": CLS[k].color } as React.CSSProperties}
            onClick={() => setOff((s) => { const n = new Set(s); n.has(k) ? n.delete(k) : n.add(k); return n; })}><i />{CLS[k].name}</button>
        ))}
      </div>
    </div>
  );
}
