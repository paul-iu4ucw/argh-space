"use client";
import { useEffect, useRef } from "react";

type Star = { x: number; y: number; r: number; a: number; sp: number; ph: number; hue: number };
type Meteor = { x: number; y: number; vx: number; vy: number; life: number };

export default function Starfield({ shooting = true }: { shooting?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = ref.current!;
    const ctx = c.getContext("2d")!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0, h = 0, raf = 0, stars: Star[] = [];
    const meteors: Meteor[] = [];
    let nextMeteor = performance.now() + 4000;
    let mx = 0, my = 0, tx = 0, ty = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const box = c.parentElement!.getBoundingClientRect();
      w = Math.max(1, Math.round(box.width)); h = Math.max(1, Math.round(box.height));
      c.width = w * dpr; c.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round((w * h) / 5200);
      stars = Array.from({ length: n }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        r: Math.random() ** 3 * 1.5 + 0.25,
        a: Math.random() * 0.6 + 0.3,
        sp: Math.random() * 1.4 + 0.4,
        ph: Math.random() * 6.28,
        hue: Math.random() < 0.18 ? 195 : Math.random() < 0.12 ? 265 : 220,
      }));
    };
    const onMove = (e: PointerEvent) => {
      tx = (e.clientX / window.innerWidth - 0.5) * 2; ty = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    const frame = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      mx += (tx - mx) * 0.04; my += (ty - my) * 0.04;
      for (const s of stars) {
        const par = s.r * 6;
        const x = s.x + mx * par, y = s.y + my * par;
        const tw = reduce ? 1 : 0.55 + 0.45 * Math.sin(t / 1000 * s.sp + s.ph);
        ctx.globalAlpha = s.a * tw;
        ctx.fillStyle = `hsl(${s.hue} 90% 85%)`;
        ctx.beginPath(); ctx.arc(x, y, s.r, 0, 6.283); ctx.fill();
      }
      if (!reduce && shooting) {
        if (t > nextMeteor) {
          nextMeteor = t + 6000 + Math.random() * 9000;
          const fromLeft = Math.random() < 0.5;
          meteors.push({ x: fromLeft ? Math.random() * w * 0.5 : w * (0.5 + Math.random() * 0.5), y: Math.random() * h * 0.35,
            vx: (fromLeft ? 1 : -1) * (9 + Math.random() * 5), vy: 3 + Math.random() * 3, life: 1 });
        }
        for (let i = meteors.length - 1; i >= 0; i--) {
          const m = meteors[i];
          m.x += m.vx; m.y += m.vy; m.life -= 0.018;
          if (m.life <= 0) { meteors.splice(i, 1); continue; }
          const g = ctx.createLinearGradient(m.x, m.y, m.x - m.vx * 9, m.y - m.vy * 9);
          g.addColorStop(0, `rgba(190,235,255,${m.life})`); g.addColorStop(1, "rgba(41,182,246,0)");
          ctx.globalAlpha = 1; ctx.strokeStyle = g; ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.moveTo(m.x, m.y); ctx.lineTo(m.x - m.vx * 9, m.y - m.vy * 9); ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(frame);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(c.parentElement!);
    window.addEventListener("pointermove", onMove);
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
    };
  }, [shooting]);

  return <canvas ref={ref} className="starfield" aria-hidden />;
}
