"use client";
import { useEffect, useRef, useState } from "react";
import type { Heat } from "./lib/types";
import { seq } from "./lib/colormap";
import { cssVar, themeRgb } from "../theme-ramp";
import { p2 } from "./lib/format";
import { useWidth } from "./lib/api";

export default function Heatmap({ heat, days }: { heat: Heat | null; days: number }) {
  const [ref, W] = useWidth<HTMLDivElement>();
  const cv = useRef<HTMLCanvasElement>(null);
  const [hov, setHov] = useState<{ d: number; h: number; x: number; y: number } | null>(null);
  const L = 34, T = 6, B = 22, ch = 12, H = T + B + 24 * ch;
  const nd = heat?.matrix.length ?? days;
  const cw = (W - L) / Math.max(1, nd);
  const mx = heat ? Math.max(1, ...heat.matrix.map((r) => Math.max(...r))) : 1;

  useEffect(() => {
    const c = cv.current; if (!c || !heat || !W) return;
    const dpr = window.devicePixelRatio || 1;
    c.width = W * dpr; c.height = H * dpr; c.style.height = H + "px";
    const g = c.getContext("2d")!; g.scale(dpr, dpr); g.clearRect(0, 0, W, H);
    heat.matrix.forEach((row, i) => row.forEach((v, h) => {
      g.fillStyle = v === 0 ? `rgba(${themeRgb().acc.join(",")},.07)` : seq(Math.sqrt(v / mx));
      const x = L + i * cw, y = T + (23 - h) * ch, gap = cw > 5 ? 1.5 : cw > 2.5 ? .6 : 0;
      g.beginPath(); (g as CanvasRenderingContext2D & { roundRect: (...a: number[]) => void }).roundRect(x, y, Math.max(1, cw - gap), ch - 1.5, cw > 5 ? 2 : 0); g.fill();
    }));
    g.fillStyle = cssVar("--mute", "#7f8bb0"); g.font = "11px Play, system-ui";
    for (let h = 0; h < 24; h += 3) g.fillText(p2(h) + "h", 2, T + (23 - h) * ch + ch - 2);
    const step = Math.max(1, Math.ceil(46 / Math.max(cw, 1)));
    heat.labels.forEach((l, i) => { if (i % step === 0) g.fillText(l, L + i * cw, H - 6); });
    if (hov) { g.strokeStyle = cssVar("--fg", "#fff"); g.lineWidth = 1.5; g.strokeRect(L + hov.d * cw, T + (23 - hov.h) * ch, Math.max(1, cw - 1), ch - 1.5); }
  }, [heat, W, cw, mx, H, hov]);

  if (!heat) return <div ref={ref} className="m-skel" style={{ height: H }} />;
  const total = heat.matrix.reduce((s, r) => s + r.reduce((a, b) => a + b, 0), 0);
  return (
    <div>
      <div className="cw" ref={ref} onMouseLeave={() => setHov(null)}>
        <canvas ref={cv} style={{ width: "100%" }} onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
          const d = Math.floor((x - L) / cw), h = 23 - Math.floor((y - T) / ch);
          setHov(d >= 0 && d < nd && h >= 0 && h < 24 ? { d, h, x, y } : null);
        }} />
        {hov && <div className="m-tip" style={{ left: Math.min(Math.max(hov.x, 80), W - 80), top: Math.max(40, hov.y - 14) }}>
          <div className="tip-t">{heat.labels[hov.d]} · {p2(hov.h)}:00 UTC</div>
          <div className="tip-row">Meteore<b>{heat.matrix[hov.d][hov.h]}</b></div></div>}
      </div>
      <div className="hm-leg"><span>0</span><div className="cbar" /><span>{mx} / ora</span><span style={{ marginLeft: "auto" }}>{total.toLocaleString("it-IT")} meteore nel periodo · colore ∝ √conteggio</span></div>
    </div>
  );
}
