"use client";
// Mappa interattiva delle osservazioni HI di A.R.G.H. (dati da src/lib/hi-data.ts, gestiti in Gestione > Registrazioni).
// Stessa matematica delle mappe del software di analisi (arghhi/mappe.py): fascio gaussiano, rotazione piatta.
import { useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import { ChevronDown, Pause, Play } from "lucide-react";
import { Maps, type LiveSpot } from "./maps";
import { Trend } from "./hi-charts";
import type { LiveState } from "@/lib/hi-live";
import type { SkyObj } from "@/lib/sky-defaults";
type Lang = "it" | "en";

type Profile = { key: string; session: string; provvisoria: boolean; ora: string; l: number; b: number; ra: number; dec: number; ok: boolean; t: (number | null)[]; fascio: number; integral: number; peak: number; vPeak: number; tsysMisurata: boolean };

type HiData = { fonte: string; aggiornato: string; sessioni: { id: string; provvisoria?: boolean; az: number; el: number; fascio: number; tsysMisurata: boolean; v0: number; passo: number; profili: { ora: string; l: number; b: number; ra: number; dec: number; ok: boolean; t: (number | null)[] }[] }[] };

// ogni sessione copre un intervallo di velocità proprio: tutti i profili si riportano su una griglia comune
function model(data: HiData) {
  const STEP = data.sessioni[0].passo;
  const V_LO = Math.min(...data.sessioni.map((s) => s.v0)), V_HI = Math.max(...data.sessioni.map((s) => s.v0 + (s.profili[0].t.length - 1) * s.passo));
  const V = Array.from({ length: Math.round((V_HI - V_LO) / STEP) + 1 }, (_, i) => V_LO + i * STEP);
  const ALL: Profile[] = data.sessioni.flatMap((s) => s.profili.map((p, i) => {
    let integral = 0, peak = -Infinity, vPeak = 0;
    const t: (number | null)[] = V.map((v) => p.t[Math.round((v - s.v0) / s.passo)] ?? null);
    t.forEach((x, k) => { if (x === null) return; integral += x * s.passo; if (x > peak) { peak = x; vPeak = V[k]; } });
    return { ...p, t, key: `${s.id}-${i}`, session: s.id, provvisoria: !!s.provvisoria, fascio: s.fascio, tsysMisurata: s.tsysMisurata, integral, peak, vPeak };
  }));
  const MAX_T = Math.max(...ALL.filter((p) => p.ok).map((p) => p.peak));
  const MIN_T = Math.min(0, ...ALL.map((p) => Math.min(...p.t.filter((t): t is number => t !== null))));
  return { V, V_LO, ALL, MAX_T, MIN_T };
}
type Model = ReturnType<typeof model>;

const TXT = {
  it: {
    kProfiles: "Profili affidabili", kPeak: "Picco massimo", kVel: "Velocità con segnale", kLon: "Longitudini coperte", kExcluded: (n: number) => `${n} disturbati esclusi`, kAt: (l: string) => `a l = ${l}°`, kAbove: "sopra 3 K",
    advanced: "Avanzate", advancedHint: "scegli le registrazioni",
    sessions: "Osservazioni", selected: (n: number, tot: number) => (n === tot ? `Tutte selezionate (${n})` : n === 1 ? "1 selezionata" : `${n} selezionate`), selectAll: "Seleziona tutte", profiles: "profili", beam: "fascio", play: "Riproduci", pause: "Pausa", pick: "Profilo",
    sky: "Dove ha guardato la parabola", skyHint: "Colore = idrogeno totale lungo quella direzione. Tocca un punto per vedere il suo spettro. I cerchi vuoti sono profili disturbati, esclusi dalle mappe.",
    spec: "Spettro", specHint: "Scorri sul grafico: nelle mappe «Galassia dall'alto» e «Longitudine–velocità» compare dove si trova quella velocità.",
    fall: "Tutti i profili", fallHint: "Ogni riga è un profilo, in ordine di tempo; il colore è la temperatura d'antenna, il grigio le velocità non misurate.",
    top: "La Galassia vista dall'alto", topHint: "Distanze stimate dalla velocità (rotazione piatta), solo dai profili entro 10° dal piano.",
    lon: "longitudine galattica l", lat: "latitudine b", vel: "velocità rispetto al LSR (km/s)", plane: "piano galattico",
    sun: "Sole", centre: "Centro", disturbed: "disturbato", time: "ora italiana", integral: "intensità integrata", peak: "picco",
    away: "positiva = si allontana", dist: "distanza", ambiguous: "due distanze possibili", none: "nessun punto compatibile", offPlane: "troppo lontano dal piano per stimare una distanza", unreliable: "direzione in cui la velocità non indica la distanza",
    trendPeak: "Picco di riga", trendPeakHint: "Temperatura al massimo del profilo, profilo dopo profilo · clicca per spostarti", trendInt: "Intensità integrata", trendIntHint: "Quanto idrogeno attraversa il fascio, sommato su tutte le velocità",
    notes: "Cosa tenere presente",
    caveats: [
      "La parabola è un offset da 1 m: il fascio è largo circa 15°, quindi le strutture più piccole si confondono.",
      "Il puntamento è stato stimato confrontando i dati con la survey HI4PI, usata anche per correggere il riferimento: l'accordo con la survey non è una verifica indipendente.",
      "Le distanze assumono una rotazione piatta e sono indicative. Dentro l'orbita del Sole la stessa velocità corrisponde a due distanze.",
    ],
    source: "Dati e software di analisi su GitHub", updated: "dati aggiornati il",
    live: {
      legend: "Cerchio verde tratteggiato = dove guarda ora la parabola (si sposta col cielo). Cerchietti ambra = profili provvisori.",
      provisional: "provvisorio",
    },
  },
  en: {
    kProfiles: "Reliable profiles", kPeak: "Highest peak", kVel: "Velocities with signal", kLon: "Longitudes covered", kExcluded: (n: number) => `${n} disturbed left out`, kAt: (l: string) => `at l = ${l}°`, kAbove: "above 3 K",
    advanced: "Advanced", advancedHint: "choose recordings",
    sessions: "Observations", selected: (n: number, tot: number) => (n === tot ? `All selected (${n})` : `${n} selected`), selectAll: "Select all", profiles: "profiles", beam: "beam", play: "Play", pause: "Pause", pick: "Profile",
    sky: "Where the dish looked", skyHint: "Colour = total hydrogen along that direction. Tap a point to see its spectrum. Hollow circles are disturbed profiles, left out of the maps.",
    spec: "Spectrum", specHint: "Move over the chart: the «Galaxy from above» and «Longitude–velocity» maps show where that velocity falls.",
    fall: "All profiles", fallHint: "Each row is a profile, in time order; colour is antenna temperature, grey the velocities not measured.",
    top: "The Galaxy seen from above", topHint: "Distances estimated from velocity (flat rotation), only from profiles within 10° of the plane.",
    lon: "galactic longitude l", lat: "latitude b", vel: "velocity relative to the LSR (km/s)", plane: "galactic plane",
    sun: "Sun", centre: "Centre", disturbed: "disturbed", time: "Italian time", integral: "integrated intensity", peak: "peak",
    away: "positive = moving away", dist: "distance", ambiguous: "two possible distances", none: "no compatible point", offPlane: "too far from the plane to estimate a distance", unreliable: "direction where velocity does not give distance",
    trendPeak: "Line peak", trendPeakHint: "Temperature at the profile maximum, profile by profile · click to move", trendInt: "Integrated intensity", trendIntHint: "How much hydrogen crosses the beam, summed over all velocities",
    notes: "Keep in mind",
    caveats: [
      "The dish is a 1 m offset antenna: the beam is about 15° wide, so smaller structures blend together.",
      "The pointing was estimated by comparing the data with the HI4PI survey, which also corrects the reference: agreement with the survey is not an independent check.",
      "Distances assume flat rotation and are indicative. Inside the Sun's orbit the same velocity matches two distances.",
    ],
    source: "Data and analysis software on GitHub", updated: "data updated on",
    live: {
      legend: "Dashed green circle = where the dish is looking now (it moves with the sky). Amber circles = provisional profiles.",
      provisional: "provisional",
    },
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

export function HiMap({ lang, data, live, open3d, objects, tab }: { tab?: "sky" | "lv" | "top" | "ref"; lang: Lang; data: HiData; live: LiveState | null; open3d?: boolean; objects: SkyObj[] }) {
  const M = useMemo(() => model(data), [data]);
  const { V, ALL } = M;
  const T = TXT[lang], loc = lang === "it" ? "it-IT" : "en-GB";
  const [on, setOn] = useState<Record<string, boolean>>(() => Object.fromEntries(data.sessioni.map((s) => [s.id, true])));
  const [key, setKey] = useState(() => ALL.filter((p) => p.ok && !p.provvisoria).reduce((a, b) => (b.integral > a.integral ? b : a)).key);
  const [v, setV] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  // posizione verde solo con stato attivo e aggiornato, fase «registrazione» e puntamento stimato presente
  const spot: LiveSpot | null = useMemo(() => (live && live.stato === "attivo" && !live.vecchio && live.fase === "registrazione" && live.puntamento && live.ra !== null && live.dec !== null
    ? { ra: live.ra, dec: live.dec, t: Date.parse(live.ultimoProfilo ?? live.aggiornato), fascio: live.fascio ?? 14.8 } : null), [live]);
  const [mapNote, setMapNote] = useState<string | undefined>();
  const list = useMemo(() => ALL.filter((p) => on[p.session]), [on, ALL]);
  const selected = list.find((p) => p.key === key) ?? list[0];
  const index = list.findIndex((p) => p.key === selected.key);
  const day = (iso: string) => new Date(iso).toLocaleDateString(loc, { day: "2-digit", month: "short", year: "numeric", timeZone: "Europe/Rome" });
  // toLocaleDateString con le opzioni ricrea il formato a ogni chiamata (lentissimo su centinaia di profili): il formato si crea una volta
  const dayShort = useMemo(() => { const f = new Intl.DateTimeFormat(loc, { day: "2-digit", month: "2-digit", timeZone: "Europe/Rome" }); return (iso: string) => f.format(new Date(iso)); }, [loc]);
  const hour = (iso: string) => new Date(iso).toLocaleTimeString(loc, { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Rome" });

  // indicatori sui profili affidabili delle osservazioni selezionate
  const good = list.filter((p) => p.ok && !p.provvisoria); // gli indicatori contano solo i dati validati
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
      <section className="stats hi-stats">
        {([
          [T.kProfiles, String(good.length), "", T.kExcluded(list.length - good.length), "∿"],
          [T.kPeak, top.peak.toFixed(1), "K", T.kAt(top.l.toFixed(1)), "✦"],
          [T.kVel, `${Math.min(...withSignal)} / +${Math.max(...withSignal)}`, "km/s", T.kAbove, "≈"],
          [T.kLon, `${Math.min(...lons).toFixed(0)}°–${Math.max(...lons).toFixed(0)}°`, "", `${day(good[0].ora)} – ${day(good[good.length - 1].ora)}`, "◉"],
        ] as const).map(([l, v, u, sub, ic], n) => (
          <div key={l} className="m-stat rise" style={{ "--d": 80 + n * 50 + "ms" } as React.CSSProperties}><span className="stat-ic" aria-hidden>{ic}</span><small>{l}</small><b>{v}{u && <i>{u}</i>}</b><em>{sub}</em></div>
        ))}
      </section>
      <Maps startTab={tab} objects={objects} open3d={open3d} spectrum={<Spectrum M={M} p={selected} v={v} onV={setV} T={T} />} profiles={list} V={V} selected={selected} v={v} onSelect={(k) => { setPlaying(false); setKey(k); }} onNote={setMapNote} live={spot} legend={spot || list.some((p) => p.provvisoria) ? T.live.legend : undefined} lang={lang} />

      <div className="him-side">
      <section>
        <h2>{T.spec}</h2><p>{T.specHint} {lang === "it" ? "Velocità" : "Velocity"} {T.away}.</p>
        <Spectrum M={M} p={selected} v={v} onV={setV} T={T} />
      </section>
      <div className="him-player">
        <button type="button" className="btn small" onClick={() => setPlaying(!playing)}>{playing ? <><Pause size={14} /> {T.pause}</> : <><Play size={14} /> {T.play}</>}</button>
        <input type="range" min={0} max={list.length - 1} value={index} aria-label={T.pick} onChange={(e) => { setPlaying(false); setKey(list[+e.target.value].key); }} />
        <output>
          <b>{day(selected.ora)}, {hour(selected.ora)}</b> · l {selected.l.toFixed(1)}° · b {selected.b.toFixed(1)}° · {T.peak} {selected.peak.toFixed(1)} K @ {selected.vPeak} km/s
          {!selected.ok && <em>{T.disturbed}</em>}
        </output>
      </div>
      {/* chiusa di partenza; chiudendola la riproduzione si ferma */}
      <details className="him-adv" onToggle={(e) => { if (!e.currentTarget.open) setPlaying(false); }}>
        <summary><b>{T.advanced}</b><span>{T.advancedHint}</span><ChevronDown size={16} aria-hidden /></summary>
        <div className="him-adv-body">
        <MultiSelect
          label={T.sessions}
          summary={T.selected(data.sessioni.filter((x) => on[x.id]).length, data.sessioni.length)}
          all={T.selectAll}
          options={data.sessioni.map((x) => ({ id: x.id, title: day(x.profili[0].ora) + (x.provvisoria ? ` · ${T.live.provisional}` : ""), detail: `az ${x.az}° · el ${x.el}° · ${x.profili.length} ${T.profiles} · ${T.beam} ${x.fascio.toFixed(0)}°` }))}
          on={on}
          onToggle={toggle}
          onAll={() => setOn(Object.fromEntries(data.sessioni.map((x) => [x.id, true])))}
        />
        </div>
      </details>
      {mapNote && <p className="map-note" role="status">{mapNote}</p>}
      </div>

      <div className="him-wide him-two">
        <section>
          <h2>{T.trendPeak}</h2><p>{T.trendPeakHint}</p>
          <Trend list={list} field="peak" color="var(--acc)" unit="K" selected={index} onPick={(i) => { setPlaying(false); setKey(list[i].key); }} dayLabel={dayShort} />
        </section>
        <section>
          <h2>{T.trendInt}</h2><p>{T.trendIntHint}</p>
          <Trend list={list} field="integral" color="var(--acc2)" unit="K·km/s" selected={index} onPick={(i) => { setPlaying(false); setKey(list[i].key); }} dayLabel={dayShort} digits={0} />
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
