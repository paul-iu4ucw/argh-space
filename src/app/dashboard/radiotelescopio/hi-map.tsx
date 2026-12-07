"use client";
// Mappa interattiva delle osservazioni HI di A.R.G.H. (dati da src/lib/hi-data.ts, gestiti in Gestione > Registrazioni).
// Stessa matematica delle mappe del software di analisi (arghhi/mappe.py): fascio gaussiano, rotazione piatta.
import { useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import { ChevronDown, Pause, Play } from "lucide-react";
import { Maps, color } from "./maps";
type Lang = "it" | "en";

type Profile = { key: string; session: string; ora: string; l: number; b: number; ra: number; dec: number; ok: boolean; t: (number | null)[]; fascio: number; integral: number; peak: number; vPeak: number; tsysMisurata: boolean };

type HiData = { fonte: string; aggiornato: string; sessioni: { id: string; az: number; el: number; fascio: number; tsysMisurata: boolean; v0: number; passo: number; profili: { ora: string; l: number; b: number; ra: number; dec: number; ok: boolean; t: (number | null)[] }[] }[] };

// ogni sessione copre un intervallo di velocità proprio: tutti i profili si riportano su una griglia comune
function model(data: HiData) {
  const STEP = data.sessioni[0].passo;
  const V_LO = Math.min(...data.sessioni.map((s) => s.v0)), V_HI = Math.max(...data.sessioni.map((s) => s.v0 + (s.profili[0].t.length - 1) * s.passo));
  const V = Array.from({ length: Math.round((V_HI - V_LO) / STEP) + 1 }, (_, i) => V_LO + i * STEP);
  const ALL: Profile[] = data.sessioni.flatMap((s) => s.profili.map((p, i) => {
    let integral = 0, peak = -Infinity, vPeak = 0;
    const t: (number | null)[] = V.map((v) => p.t[Math.round((v - s.v0) / s.passo)] ?? null);
    t.forEach((x, k) => { if (x === null) return; integral += x * s.passo; if (x > peak) { peak = x; vPeak = V[k]; } });
    return { ...p, t, key: `${s.id}-${i}`, session: s.id, fascio: s.fascio, tsysMisurata: s.tsysMisurata, integral, peak, vPeak };
  }));
  const MAX_T = Math.max(...ALL.filter((p) => p.ok).map((p) => p.peak));
  const MIN_T = Math.min(0, ...ALL.map((p) => Math.min(...p.t.filter((t): t is number => t !== null))));
  return { V, V_LO, ALL, MAX_T, MIN_T };
}
type Model = ReturnType<typeof model>;

const TXT = {
  it: {
    kProfiles: "Profili affidabili", kPeak: "Picco massimo", kVel: "Velocità con segnale", kLon: "Longitudini coperte", kExcluded: (n: number) => `${n} disturbati esclusi`, kAt: (l: string) => `a l = ${l}°`, kAbove: "sopra 3 K",
    advanced: "Avanzate", advancedHint: "osservazioni e riproduzione",
    sessions: "Osservazioni", selected: (n: number, tot: number) => (n === tot ? `Tutte selezionate (${n})` : n === 1 ? "1 selezionata" : `${n} selezionate`), selectAll: "Seleziona tutte", profiles: "profili", beam: "fascio", play: "Riproduci", pause: "Pausa", pick: "Profilo",
    sky: "Dove ha guardato la parabola", skyHint: "Colore = idrogeno totale lungo quella direzione. Tocca un punto per vedere il suo spettro. I cerchi vuoti sono profili disturbati, esclusi dalle mappe.",
    spec: "Spettro", specHint: "Scorri sul grafico: nelle mappe «Galassia dall'alto» e «Longitudine–velocità» compare dove si trova quella velocità.",
    fall: "Tutti i profili", fallHint: "Ogni riga è un profilo, in ordine di tempo; il colore è la temperatura d'antenna, il grigio le velocità non misurate.",
    top: "La Galassia vista dall'alto", topHint: "Distanze stimate dalla velocità (rotazione piatta), solo dai profili entro 10° dal piano.",
    lon: "longitudine galattica l", lat: "latitudine b", vel: "velocità rispetto al LSR (km/s)", plane: "piano galattico",
    sun: "Sole", centre: "Centro", disturbed: "disturbato", time: "ora italiana", integral: "intensità integrata", peak: "picco",
    away: "positiva = si allontana", dist: "distanza", ambiguous: "due distanze possibili", none: "nessun punto compatibile", offPlane: "troppo lontano dal piano per stimare una distanza", unreliable: "direzione in cui la velocità non indica la distanza",
    notes: "Cosa tenere presente",
    caveats: [
      "La parabola è un offset da 1 m: il fascio è largo circa 15°, quindi le strutture più piccole si confondono.",
      "Il puntamento è stato stimato confrontando i dati con la survey HI4PI, usata anche per correggere il riferimento: l'accordo con la survey non è una verifica indipendente.",
      "Il 29/11 la temperatura di sistema è misurata. Il 21/11 la scala in kelvin è normalizzata su HI4PI, non misurata.",
      "Le distanze assumono una rotazione piatta e sono indicative. Dentro l'orbita del Sole la stessa velocità corrisponde a due distanze.",
    ],
    source: "Dati e software di analisi su GitHub", updated: "dati aggiornati il",
  },
  en: {
    kProfiles: "Reliable profiles", kPeak: "Highest peak", kVel: "Velocities with signal", kLon: "Longitudes covered", kExcluded: (n: number) => `${n} disturbed left out`, kAt: (l: string) => `at l = ${l}°`, kAbove: "above 3 K",
    advanced: "Advanced", advancedHint: "observations and playback",
    sessions: "Observations", selected: (n: number, tot: number) => (n === tot ? `All selected (${n})` : `${n} selected`), selectAll: "Select all", profiles: "profiles", beam: "beam", play: "Play", pause: "Pause", pick: "Profile",
    sky: "Where the dish looked", skyHint: "Colour = total hydrogen along that direction. Tap a point to see its spectrum. Hollow circles are disturbed profiles, left out of the maps.",
    spec: "Spectrum", specHint: "Move over the chart: the «Galaxy from above» and «Longitude–velocity» maps show where that velocity falls.",
    fall: "All profiles", fallHint: "Each row is a profile, in time order; colour is antenna temperature, grey the velocities not measured.",
    top: "The Galaxy seen from above", topHint: "Distances estimated from velocity (flat rotation), only from profiles within 10° of the plane.",
    lon: "galactic longitude l", lat: "latitude b", vel: "velocity relative to the LSR (km/s)", plane: "galactic plane",
    sun: "Sun", centre: "Centre", disturbed: "disturbed", time: "Italian time", integral: "integrated intensity", peak: "peak",
    away: "positive = moving away", dist: "distance", ambiguous: "two possible distances", none: "no compatible point", offPlane: "too far from the plane to estimate a distance", unreliable: "direction where velocity does not give distance",
    notes: "Keep in mind",
    caveats: [
      "The dish is a 1 m offset antenna: the beam is about 15° wide, so smaller structures blend together.",
      "The pointing was estimated by comparing the data with the HI4PI survey, which also corrects the reference: agreement with the survey is not an independent check.",
      "On 29 November the system temperature was measured. On 21 November the kelvin scale is normalised on HI4PI, not measured.",
      "Distances assume flat rotation and are indicative. Inside the Sun's orbit the same velocity matches two distances.",
    ],
    source: "Data and analysis software on GitHub", updated: "data updated on",
  },
} as const;

// ───────── spettro del profilo ─────────
const PW = 560, PH = 250, PL = 40, PB = 34, PT = 10;
function Spectrum({ p, v, onV, T, M }: { M: Model; p: Profile; v: number | null; onV: (v: number | null) => void; T: (typeof TXT)[Lang] }) {
  const { V, MIN_T, MAX_T } = M;
  const lo = Math.floor(MIN_T / 5) * 5, hi = Math.ceil(MAX_T / 5) * 5, v0 = V[0], v1 = V[V.length - 1];
  const x = (u: number) => PL + ((u - v0) / (v1 - v0)) * (PW - PL - 8);
  const y = (t: number) => PT + (1 - (t - lo) / (hi - lo)) * (PH - PT - PB);
  const measured = V.filter((_, i) => p.t[i] !== null);
  const pts = p.t.map((t, i) => (t === null ? null : `${x(V[i]).toFixed(1)},${y(t).toFixed(1)}`)).filter(Boolean).join(" ");
  const move = (e: PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect(), px = ((e.clientX - r.left) / r.width) * PW;
    onV(Math.round(Math.max(v0, Math.min(v1, v0 + ((px - PL) / (PW - PL - 8)) * (v1 - v0)))));
  };
  const at = v === null ? null : p.t[V.indexOf(v)] ?? null;
  return (
    <svg viewBox={`0 0 ${PW} ${PH}`} className="him-svg him-spec" role="img" aria-label={T.spec} onPointerMove={move} onPointerDown={move}>
      {Array.from({ length: (hi - lo) / 10 + 1 }, (_, i) => lo + i * 10).map((t) => <g key={t}><line x1={PL} x2={PW - 8} y1={y(t)} y2={y(t)} className="him-grid" /><text x={PL - 6} y={y(t) + 4} textAnchor="end">{t} K</text></g>)}
      {[-100, -50, 0, 50, 100].map((u) => <g key={u}><line x1={x(u)} x2={x(u)} y1={PT} y2={PH - PB} className="him-grid" /><text x={x(u)} y={PH - 18} textAnchor="middle">{u}</text></g>)}
      <text x={(PL + PW) / 2} y={PH - 2} textAnchor="middle">{T.vel}</text>
      <polygon points={`${x(measured[0])},${y(0)} ${pts} ${x(measured[measured.length - 1])},${y(0)}`} className="him-area" />
      <polyline points={pts} className={`him-line${p.ok ? "" : " bad"}`} />
      {v !== null && <><line x1={x(v)} x2={x(v)} y1={PT} y2={PH - PB} className="him-cursor" />{at !== null && <circle cx={x(v)} cy={y(at)} r="4" className="him-mark" />}</>}
    </svg>
  );
}

// ───────── tutti i profili (spettro dinamico) ─────────
function Waterfall({ list, selected, onSelect, label, M }: { M: Model; list: Profile[]; selected: Profile; onSelect: (k: string) => void; label: string }) {
  const { V, V_LO, MAX_T } = M;
  const ref = useRef<HTMLCanvasElement>(null);
  const row = 6;
  useEffect(() => {
    const cv = ref.current, ctx = cv?.getContext("2d"); if (!cv || !ctx) return;
    cv.width = V.length; cv.height = list.length * row;
    list.forEach((p, y) => p.t.forEach((t, x) => { ctx.fillStyle = t === null ? "#3a3f4b" : color(t / MAX_T); ctx.fillRect(x, y * row, 1, row); }));
  }, [list, V, MAX_T]);
  const i = list.findIndex((p) => p.key === selected.key);
  return (
    <div className="him-fall">
      <canvas ref={ref} role="img" aria-label={label} onClick={(e) => {
        const r = e.currentTarget.getBoundingClientRect(), k = Math.floor(((e.clientY - r.top) / r.height) * list.length);
        if (list[k]) onSelect(list[k].key);
      }} />
      {i >= 0 && <i style={{ top: `${(i / list.length) * 100}%`, height: `${100 / list.length}%` }} />}
      <div className="him-axis">{[-100, -50, 0, 50, 100].map((u) => <span key={u} style={{ left: `${((u - V_LO + 0.5) / V.length) * 100}%` }}>{u}</span>)}<small>km/s</small></div>
    </div>
  );
}

type Option = { id: string; title: string; detail: string };
function MultiSelect({ label, summary, all, options, on, onToggle, onAll }: { label: string; summary: string; all: string; options: Option[]; on: Record<string, boolean>; onToggle: (id: string) => void; onAll: () => void }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const out = (e: globalThis.PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", out);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("pointerdown", out); document.removeEventListener("keydown", esc); };
  }, [open]);
  return (
    <div className="msel" ref={box}>
      <span className="msel-label">{label}</span>
      <button type="button" className="msel-btn" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span>{summary}</span><ChevronDown size={16} className={open ? "rot" : ""} />
      </button>
      {open && (
        <div className="msel-panel" role="group" aria-label={label}>
          {options.map((o) => (
            <label key={o.id}>
              <input type="checkbox" checked={on[o.id]} onChange={() => onToggle(o.id)} />
              <span><b>{o.title}</b><small>{o.detail}</small></span>
            </label>
          ))}
          <button type="button" onClick={onAll} disabled={options.every((o) => on[o.id])}>{all}</button>
        </div>
      )}
    </div>
  );
}

export function HiMap({ lang, data }: { lang: Lang; data: HiData }) {
  const M = useMemo(() => model(data), [data]);
  const { V, ALL } = M;
  const T = TXT[lang], loc = lang === "it" ? "it-IT" : "en-GB";
  const [on, setOn] = useState<Record<string, boolean>>(() => Object.fromEntries(data.sessioni.map((s) => [s.id, true])));
  const [key, setKey] = useState(() => ALL.filter((p) => p.ok).reduce((a, b) => (b.integral > a.integral ? b : a)).key);
  const [v, setV] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const list = useMemo(() => ALL.filter((p) => on[p.session]), [on, ALL]);
  const selected = list.find((p) => p.key === key) ?? list[0];
  const index = list.findIndex((p) => p.key === selected.key);
  const day = (iso: string) => new Date(iso).toLocaleDateString(loc, { day: "2-digit", month: "short", year: "numeric", timeZone: "Europe/Rome" });
  const hour = (iso: string) => new Date(iso).toLocaleTimeString(loc, { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Rome" });

  // indicatori sui profili affidabili delle osservazioni selezionate
  const good = list.filter((p) => p.ok);
  const top = good.reduce((a, b) => (b.peak > a.peak ? b : a), good[0]);
  const withSignal = V.filter((_, k) => good.some((p) => (p.t[k] ?? 0) > 3));
  const lons = good.map((p) => p.l);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => setKey((k) => list[(list.findIndex((p) => p.key === k) + 1) % list.length].key), 600);
    return () => window.clearInterval(id);
  }, [playing, list]);

  const toggle = (id: string) => setOn((o) => {
    const next = { ...o, [id]: !o[id] };
    return Object.values(next).some(Boolean) ? next : o; // almeno un'osservazione resta accesa
  });

  return (
    <div className="him">
      <dl className="kpis">
        <div><dt>{T.kProfiles}</dt><dd>{good.length}</dd><small>{T.kExcluded(list.length - good.length)}</small></div>
        <div><dt>{T.kPeak}</dt><dd>{top.peak.toFixed(1)} <i>K</i></dd><small>{T.kAt(top.l.toFixed(1))}</small></div>
        <div><dt>{T.kVel}</dt><dd>{Math.min(...withSignal)} / +{Math.max(...withSignal)} <i>km/s</i></dd><small>{T.kAbove}</small></div>
        <div><dt>{T.kLon}</dt><dd>{Math.min(...lons).toFixed(0)}°–{Math.max(...lons).toFixed(0)}°</dd><small>{day(good[0].ora)} – {day(good[good.length - 1].ora)}</small></div>
      </dl>
      {/* chiusa di partenza; chiudendola la riproduzione si ferma */}
      <details className="him-adv" onToggle={(e) => { if (!e.currentTarget.open) setPlaying(false); }}>
        <summary><b>{T.advanced}</b><span>{T.advancedHint}</span><ChevronDown size={16} aria-hidden /></summary>
        <div className="him-adv-body">
        <MultiSelect
          label={T.sessions}
          summary={T.selected(data.sessioni.filter((x) => on[x.id]).length, data.sessioni.length)}
          all={T.selectAll}
          options={data.sessioni.map((x) => ({ id: x.id, title: day(x.profili[0].ora), detail: `az ${x.az}° · el ${x.el}° · ${x.profili.length} ${T.profiles} · ${T.beam} ${x.fascio.toFixed(0)}°` }))}
          on={on}
          onToggle={toggle}
          onAll={() => setOn(Object.fromEntries(data.sessioni.map((x) => [x.id, true])))}
        />

        <div className="him-player">
          <button type="button" className="btn small" onClick={() => setPlaying(!playing)}>{playing ? <><Pause size={14} /> {T.pause}</> : <><Play size={14} /> {T.play}</>}</button>
          <input type="range" min={0} max={list.length - 1} value={index} aria-label={T.pick} onChange={(e) => { setPlaying(false); setKey(list[+e.target.value].key); }} />
          <output>
            <b>{day(selected.ora)}, {hour(selected.ora)}</b> · l {selected.l.toFixed(1)}° · b {selected.b.toFixed(1)}° · {T.peak} {selected.peak.toFixed(1)} K @ {selected.vPeak} km/s
            {!selected.ok && <em>{T.disturbed}</em>}
          </output>
        </div>
        </div>
      </details>
      <p className="him-current">{day(selected.ora)}, {hour(selected.ora)} · l {selected.l.toFixed(1)}° · b {selected.b.toFixed(1)}°{!selected.ok && ` · ${T.disturbed}`}</p>

      <Maps profiles={list} V={V} selected={selected} v={v} onSelect={(k) => { setPlaying(false); setKey(k); }} lang={lang} />

      <div className="him-side">
      <section>
        <h2>{T.spec}</h2><p>{T.specHint} {lang === "it" ? "Velocità" : "Velocity"} {T.away}.</p>
        <Spectrum M={M} p={selected} v={v} onV={setV} T={T} />
      </section>

      <section>
        <h2>{T.fall}</h2><p>{T.fallHint}</p>
        <Waterfall M={M} list={list} selected={selected} onSelect={(k) => { setPlaying(false); setKey(k); }} label={T.fall} />
      </section>

      </div>

      <section className="him-notes">
        <h2>{T.notes}</h2>
        <ul>{T.caveats.map((c) => <li key={c}>{c}</li>)}</ul>
        <p><a href={data.fonte} target="_blank" rel="noopener noreferrer">{T.source}</a> · {T.updated} {day(data.aggiornato + "T12:00:00Z")}</p>
      </section>
    </div>
  );
}
