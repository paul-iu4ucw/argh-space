// Spettri impilati (disegno illustrativo). Generatore deterministico: il disegno è uguale a ogni caricamento.
const W = 560, H = 600, LINES = 34, N = 120;

function random(seed: number) {
  return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
}

export function Ridges() {
  const rnd = random(1420);
  const paths = Array.from({ length: LINES }, (_, row) => {
    const base = 70 + (row * (H - 100)) / (LINES - 1);
    // due o tre nubi di idrogeno, che si spostano lentamente di riga in riga
    const clouds = [
      { c: 0.5 + 0.09 * Math.sin(row / 5), a: 34 + rnd() * 26, w: 0.035 + rnd() * 0.02 },
      { c: 0.38 + 0.06 * Math.cos(row / 4), a: 12 + rnd() * 22, w: 0.025 + rnd() * 0.02 },
      { c: 0.65 + 0.05 * Math.sin(row / 3), a: rnd() * 20, w: 0.03 },
    ];
    let noise = 0;
    const pts = Array.from({ length: N + 1 }, (_, i) => {
      const x = i / N;
      noise = noise * 0.55 + (rnd() - 0.5) * 3.2;
      const v = clouds.reduce((s, k) => s + k.a * Math.exp(-((x - k.c) ** 2) / (2 * k.w ** 2)), 0);
      return `${(x * W).toFixed(1)},${(base - v - noise).toFixed(1)}`;
    });
    return `M${pts.join(" L")}`;
  });
  return (
    <svg viewBox={`0 0 ${W} ${H}`} aria-hidden>
      {paths.map((d, i) => (
        // il riempimento color carta copre le righe che stanno dietro
        <g key={i}><path d={`${d} L${W},${H} L0,${H} Z`} className="pv-fill" /><path d={d} className={i === 21 ? "pv-line hot" : "pv-line"} /></g>
      ))}
    </svg>
  );
}
