"use client";
// Figure e grafici interattivi delle slide. Sono disegni SVG fatti qui (nessuna immagine esterna) e seguono i colori del tema.
// I grafici sono modelli semplificati a scopo didattico, non misure: lo dice la didascalia.
import { useState } from "react";
import type { FigureId } from "@/lib/course-rules";

const it = (n: number, d = 0) => n.toLocaleString("it-IT", { maximumFractionDigits: d, minimumFractionDigits: d });
const path = (pts: [number, number][]) => pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("");
const range = (n: number) => Array.from({ length: n }, (_, i) => i);

function Box({ caption, children }: { caption: React.ReactNode; children: React.ReactNode }) {
  return <figure className="fig">{children}<figcaption>{caption}</figcaption></figure>;
}
function Svg({ h = 220, label, children }: { h?: number; label: string; children: React.ReactNode }) {
  return <svg viewBox={`0 0 600 ${h}`} role="img" aria-label={label}>{children}</svg>;
}
function Slider({ label, value, show, min, max, step = 1, onChange }: { label: string; value: number; show: string; min: number; max: number; step?: number; onChange: (v: number) => void }) {
  return (
    <label className="fig-slider">
      <span>{label}: <b>{show}</b></span>
      <input type="range" min={min} max={max} step={step} value={value} aria-valuetext={show} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  );
}
function Choices({ items, value, onChange, label }: { items: string[]; value: number; onChange: (i: number) => void; label: string }) {
  return <div className="fig-choices" role="group" aria-label={label}>{items.map((x, i) => <button key={x} type="button" aria-pressed={i === value} onClick={() => onChange(i)}>{x}</button>)}</div>;
}

// ───────── onda ─────────
function Wave({ level }: { level: number }) {
  const [e, setE] = useState(2); // log10 della frequenza in MHz
  const f = 10 ** e, wl = 300 / f;
  const cycles = 1 + (e - 1) * 4.5; // il disegno non è in scala: mostra solo che più frequenza = onda più corta
  const len = wl >= 1 ? `${it(wl, wl < 10 ? 1 : 0)} m` : `${it(wl * 100, wl < 0.1 ? 1 : 0)} cm`;
  const like = wl > 20 ? "più di un palazzo" : wl > 5 ? "come una casa" : wl > 1 ? "come una persona o un'auto" : wl > 0.3 ? "come un braccio" : wl > 0.1 ? "come una mano aperta" : "come un dito o meno";
  const fq = f >= 1000 ? `${it(f / 1000, 2)} GHz (${it(f, 0)} MHz)` : `${it(f, f < 100 ? 1 : 0)} MHz`;
  const x = (t: number) => 20 + t * 560;
  return (
    <Box caption={<>Disegno non in scala. Nel vuoto: lunghezza d&apos;onda × frequenza = 300 000 km/s.</>}>
      <Svg h={170} label={`Onda di lunghezza ${len}`}>
        <line x1="20" y1="85" x2="580" y2="85" className="axis" />
        <path className="line" d={path(range(401).map((i) => [x(i / 400), 85 - 55 * Math.sin((i / 400) * cycles * 2 * Math.PI)]))} />
        <path className="mark" d={`M${x(0.25 / cycles)} 18v10M${x(1.25 / cycles)} 18v10M${x(0.25 / cycles)} 23H${x(1.25 / cycles)}`} />
        <text x={x(0.75 / cycles)} y="13" textAnchor="middle">λ</text>
      </Svg>
      <Slider label={level === 1 ? "Muovi per allungare o accorciare l'onda" : "Frequenza"} show={level === 1 ? `lunga ${len}, ${like}` : fq} value={e} min={1} max={3.7} step={0.01} onChange={setE} />
      {level > 1 && <p className="fig-read">Lunghezza d&apos;onda: <b>{len}</b>{level === 2 && <> · {like}</>}{level > 2 && <> · energia del fotone: {it(f * 4.1357e-3, f < 300 ? 3 : 2)} µeV</>}</p>}
    </Box>
  );
}

// ───────── spettro ─────────
const BANDS = [
  ["Radio", "da millimetri a decine di metri", "In gran parte arriva a terra: è la finestra radio.", 1],
  ["Infrarosso", "da 0,7 µm a circa 1 mm", "Arriva solo in parte: il vapore acqueo ne assorbe molto.", 0.5],
  ["Visibile", "da 400 a 700 nm", "Arriva a terra: è la finestra visibile (se non ci sono nuvole).", 1],
  ["Ultravioletto", "da 10 a 400 nm", "In gran parte fermato dall'ozono e dagli strati alti.", 0.3],
  ["Raggi X", "da 0,01 a 10 nm", "Non arriva a terra: servono telescopi nello spazio.", 0.18],
  ["Gamma", "meno di 0,01 nm", "Non arriva a terra direttamente.", 0.15],
] as const;
function Spectrum({ level }: { level: number }) {
  const [i, setI] = useState(0);
  return (
    <Box caption="Schema semplificato: le frecce indicano fin dove arriva, in media, ogni tipo di onda.">
      <Svg h={210} label="Fin dove arrivano le onde nell'atmosfera">
        <rect x="0" y="40" width="600" height="130" className="air" />
        <text x="8" y="56" className="small">atmosfera</text>
        <line x1="0" y1="172" x2="600" y2="172" className="ground" />
        <text x="8" y="190" className="small">suolo</text>
        {BANDS.map((b, n) => {
          const x = 60 + n * 100, y = 40 + 128 * b[3];
          return (
            <g key={b[0]} className={`pick ${n === i ? "on" : ""}`} onClick={() => setI(n)}>
              <rect x={x - 48} y="0" width="96" height="200" fill="transparent" />
              <text x={x} y="24" textAnchor="middle" className="dup">{b[0]}</text>
              <path d={`M${x} 34V${y - 8}`} className="ray" />
              <path d={`M${x - 7} ${y - 10}L${x} ${y}L${x + 7} ${y - 10}Z`} className="tip" />
            </g>
          );
        })}
      </Svg>
      <Choices label="Tipo di onda" items={BANDS.map((b) => b[0])} value={i} onChange={setI} />
      <p className="fig-read">{level > 1 && <><b>{BANDS[i][0]}</b> ({BANDS[i][1]}). </>}{BANDS[i][2]}</p>
    </Box>
  );
}

// ───────── sorgenti ─────────
const SOURCES = [
  ["Sole", 80, 70, "La sorgente più intensa vista da qui, soprattutto quando è molto attivo."],
  ["Giove", 190, 150, "Manda lampi radio legati al suo potente campo magnetico."],
  ["Nube di gas", 300, 60, "Il gas tra le stelle: l'idrogeno freddo si fa sentire a 21 cm."],
  ["Supernova", 390, 140, "Quello che resta di una stella esplosa continua a emettere onde radio."],
  ["Pulsar", 480, 60, "Un resto di stella che gira velocissimo e manda impulsi come un faro."],
  ["Radiogalassia", 530, 155, "Un buco nero al centro lancia getti lunghissimi di materia."],
] as const;
function Sky() {
  const [i, setI] = useState(0);
  const glyph = (n: number) => [
    <g key="g"><circle r="26" className="sun" />{range(8).map((k) => <line key={k} y1="-32" y2="-42" className="sunray" transform={`rotate(${k * 45})`} />)}</g>,
    <g key="g"><circle r="20" className="planet" /><path d="M-19 -5H19M-18 7H18" className="band" /></g>,
    <g key="g"><ellipse rx="40" ry="22" className="cloud" /><ellipse cx="18" cy="-8" rx="24" ry="16" className="cloud" /><ellipse cx="-20" cy="6" rx="20" ry="14" className="cloud" /></g>,
    <g key="g"><circle r="26" className="shell" /><circle r="34" className="shell far" /><circle r="3" className="dot" /></g>,
    <g key="g" className="spinning"><path d="M0 0L-10 -40H10ZM0 0L-10 40H10Z" className="beam" /><circle r="8" className="dot" /></g>,
    <g key="g"><ellipse rx="22" ry="9" className="cloud" /><path d="M0 -8Q6 -22 -4 -36M0 8Q-6 22 4 36" className="jet" /><circle r="4" className="dot" /></g>,
  ][n];
  return (
    <Box caption="Disegni di fantasia, non in scala. Tocca un oggetto.">
      <Svg label="Sorgenti radio del cielo">
        <rect width="600" height="220" rx="12" className="space" />
        {range(60).map((k) => <circle key={k} cx={(k * 97) % 600} cy={(k * 53) % 220} r={k % 7 ? 0.8 : 1.5} className="star" />)}
        {SOURCES.map((s, n) => (
          <g key={s[0]} transform={`translate(${s[1]} ${s[2]})`} className={`pick ${n === i ? "on" : ""}`} onClick={() => setI(n)}>
            <circle r="46" fill="transparent" />{glyph(n)}
            <text y="56" textAnchor="middle" className="onspace dup">{s[0]}</text>
          </g>
        ))}
      </Svg>
      <Choices label="Sorgente" items={SOURCES.map((s) => s[0])} value={i} onChange={setI} />
      <p className="fig-read"><b>{SOURCES[i][0]}.</b> {SOURCES[i][3]}</p>
    </Box>
  );
}

function SourceSpectra() {
  const [alpha, setAlpha] = useState(0.7);
  const X = (lg: number) => 50 + (lg + 1) * 175, Y = (lg: number) => 102 - lg * 40; // x: log GHz da -1 a 2
  const thermal = range(121).map((i): [number, number] => { const lg = -1 + i / 40; return [X(lg), Y(lg < 0 ? 2 * lg : -0.1 * lg)]; });
  const sync = range(121).map((i): [number, number] => { const lg = -1 + i / 40; return [X(lg), Y(-alpha * lg)]; });
  return (
    <Box caption="Modello: flusso relativo in scala logaritmica, normalizzato a 1 GHz. La regione termica diventa otticamente spessa sotto 1 GHz (valore scelto per l'esempio).">
      <Svg h={240} label="Spettri di emissione termica e di sincrotrone">
        <path d="M50 8V210H580" className="axis" />
        {[[-1, "0,1"], [0, "1"], [1, "10"], [2, "100"]].map(([lg, t]) => <g key={t}><path d={`M${X(lg as number)} 210v5`} className="axis" /><text x={X(lg as number)} y="230" textAnchor="middle" className="small">{t} GHz</text></g>)}
        <text x="14" y="110" transform="rotate(-90 14 110)" textAnchor="middle" className="small">flusso (log)</text>
        <path d={path(thermal)} className="line" />
        <path d={path(sync)} className="line two" />
        <text x="430" y="30" className="k1">termica (free-free)</text>
        <text x="430" y="50" className="k2">sincrotrone</text>
      </Svg>
      <Slider label="Indice spettrale del sincrotrone" show={`S ∝ ν^−${it(alpha, 2)}`} value={alpha} min={0.2} max={1.2} step={0.05} onChange={setAlpha} />
    </Box>
  );
}

// ───────── idrogeno ─────────
function Spin({ level }: { level: number }) {
  const [flipped, setFlipped] = useState(false);
  const arrow = (up: boolean) => (up ? "M0 22V-22M-7 -12L0 -22L7 -12" : "M0 -22V22M-7 12L0 22L7 12");
  return (
    <Box caption="Immagine intuitiva: lo spin non è una vera freccia né l'elettrone un pallino su un'orbita.">
      <Svg h={200} label={flipped ? "Spin opposti: fotone emesso" : "Spin paralleli"}>
        <circle cx="170" cy="100" r="80" className="orbit" />
        <circle cx="170" cy="100" r="24" className="proton" /><path d={arrow(true)} transform="translate(170 100)" className="spinarrow" />
        <circle cx="250" cy="100" r="13" className="electron" /><path d={arrow(!flipped)} transform="translate(250 100)" className="spinarrow" />
        <text x="170" y="196" textAnchor="middle" className="small">{flipped ? "spin opposti: un po' meno energia" : "spin paralleli: un po' più energia"}</text>
        {flipped && (
          <g key="photon" className="photon">
            <path className="line" d={path(range(121).map((i) => [290 + i * 2.2, 100 - 18 * Math.sin((i / 120) * 5 * 2 * Math.PI)]))} />
            <text x="422" y="62" textAnchor="middle">onda radio di 21 cm</text>
            {level > 1 && <text x="422" y="150" textAnchor="middle" className="small">1420,4 MHz</text>}
          </g>
        )}
      </Svg>
      <div className="fig-choices"><button type="button" aria-pressed={flipped} onClick={() => setFlipped(!flipped)}>{flipped ? "Ricomincia" : "Capovolgi lo spin dell'elettrone"}</button></div>
    </Box>
  );
}

const F0 = 1420.406, C = 299792.458;
function Doppler() {
  const [v, setV] = useState(60);
  const f = F0 * (1 - v / C), X = (mhz: number) => 300 + (mhz - F0) * 240;
  const peak = (center: number) => path(range(221).map((i) => { const m = F0 - 1.1 + i * 0.01; return [X(m), 170 - 125 * Math.exp(-(((m - center) / 0.09) ** 2))]; }));
  return (
    <Box caption="Riga simulata. Velocità positiva: il gas si allontana.">
      <Svg h={200} label={`Riga ricevuta a ${it(f, 3)} MHz`}>
        <path d="M30 170H570" className="axis" />
        {[-1, -0.5, 0, 0.5, 1].map((d) => <g key={d}><path d={`M${X(F0 + d)} 170v5`} className="axis" /><text x={X(F0 + d)} y="190" textAnchor="middle" className="small">{it(F0 + d, 1)}</text></g>)}
        <path d={peak(F0)} className="line ghost" />
        <path d={peak(f)} className="line" />
        <text x={X(F0)} y="22" textAnchor="middle" className="small">a riposo</text>
        <text x="570" y="160" textAnchor="end" className="small">MHz</text>
      </Svg>
      <Slider label="Velocità del gas" value={v} min={-200} max={200} step={5} onChange={setV} show={v === 0 ? "fermo" : `${it(Math.abs(v))} km/s, ${v > 0 ? "si allontana" : "si avvicina"}`} />
      <p className="fig-read">Frequenza ricevuta: <b>{it(f, 3)} MHz</b></p>
    </Box>
  );
}

// ───────── antenne ─────────
function Dish() {
  const y = (x: number) => 190 - ((x - 300) ** 2) / 400; // paraboloide con fuoco a 100 sopra il vertice
  return (
    <Box caption="I raggi che arrivano paralleli all'asse rimbalzano tutti verso il fuoco, dove sta il feed.">
      <Svg label="Raggi riflessi da una parabola verso il fuoco">
        <path className="dish" d={path(range(81).map((i) => [100 + i * 5, y(100 + i * 5)]))} />
        {[130, 180, 235, 365, 420, 470].map((x) => <path key={x} d={`M${x} 4V${y(x)}L300 90`} className="ray flow" />)}
        <path d="M300 82L180 160M300 82L420 160" className="axis" />
        <rect x="288" y="76" width="24" height="16" rx="3" className="dot" />
        <text x="320" y="82">feed nel fuoco</text>
        <path d="M300 190V214M270 214H330" className="dish" />
      </Svg>
    </Box>
  );
}

function Beam({ level }: { level: number }) {
  const [d, setD] = useState(2.4);
  const beam = (70 * 0.211) / d, gain = 10 * Math.log10(0.55 * ((Math.PI * d) / 0.211) ** 2);
  const r = (deg: number) => (deg / 2) * 6.2; // 6,2 px per grado
  return (
    <Box caption="Stima per la riga a 21 cm: fascio ≈ 70° × λ/D, guadagno con efficienza 0,55.">
      <Svg label={`Con ${it(d, 1)} metri il fascio è largo ${it(beam, 1)} gradi`}>
        <path className="dish" d={path(range(41).map((i) => { const u = i / 20 - 1, h = 12 + d * 8; return [90 + 40 * u * u - 20, 110 + u * h]; }))} />
        <text x="90" y="16" textAnchor="middle" className="small">parabola</text>
        <circle cx="390" cy="110" r={Math.min(104, r(beam))} className="beam" />
        <circle cx="390" cy="110" r={r(0.5)} className="moon" />
        <text x="390" y="16" textAnchor="middle" className="small">zona di cielo vista (il puntino è la Luna)</text>
      </Svg>
      <Slider label="Diametro" show={`${it(d, 1)} m${Math.abs(d - 2.4) < 0.05 ? " (quella del progetto)" : ""}`} value={d} min={1.2} max={10} step={0.1} onChange={setD} />
      <p className="fig-read">Fascio: <b>{it(beam, 1)}°</b>{level > 1 && <> · circa {it(beam / 0.5)} Lune affiancate</>}{level > 2 && <> · guadagno ≈ <b>{it(gain, 1)} dBi</b></>}</p>
    </Box>
  );
}

// ───────── ricevitore ─────────
const CHAIN = [
  ["Antenna", "Raccoglie le onde e le trasforma in un debolissimo segnale elettrico."],
  ["LNA", "Amplificatore a basso rumore: rinforza il segnale subito, vicino all'antenna."],
  ["Filtro", "Lascia passare le frequenze utili e ferma i trasmettitori fuori banda."],
  ["SDR", "Misura il segnale milioni di volte al secondo e lo trasforma in numeri."],
  ["Computer", "Calcola lo spettro, fa le medie e salva i risultati."],
] as const;
function Chain() {
  const [i, setI] = useState(0);
  return (
    <Box caption="Tocca un blocco per sapere che cosa fa.">
      <Svg h={90} label="Antenna, amplificatore, filtro, ricevitore SDR, computer">
        {CHAIN.map((c, n) => (
          <g key={c[0]} className={`pick ${n === i ? "on" : ""}`} onClick={() => setI(n)}>
            <rect x={8 + n * 122} y="22" width="96" height="46" rx="10" className="block" />
            <text x={56 + n * 122} y="50" textAnchor="middle">{c[0]}</text>
            {n < CHAIN.length - 1 && <><path d={`M${105 + n * 122} 45h16`} className="ray flow" /><path d={`M${119 + n * 122} 38l10 7l-10 7Z`} className="tip" /></>}
          </g>
        ))}
      </Svg>
      <Choices label="Blocco" items={CHAIN.map((c) => c[0])} value={i} onChange={setI} />
      <p className="fig-read"><b>{CHAIN[i][0]}.</b> {CHAIN[i][1]}</p>
    </Box>
  );
}

// rumore «casuale» ma sempre uguale (stesso disegno sul server e nel browser)
const noise = (k: number) => { const s = Math.sin(k * 127.1) * 43758.5453, t = Math.sin(k * 311.7) * 24634.6345; return Math.sqrt(-2 * Math.log(s - Math.floor(s) || 1e-9)) * Math.cos(2 * Math.PI * (t - Math.floor(t))); };
function Integration({ level }: { level: number }) {
  const [e, setE] = useState(0); // log10 dei secondi
  const t = 10 ** e, sigma = 28 / Math.sqrt(t);
  return (
    <Box caption="Simulazione: la «gobba» al centro è il segnale, sempre della stessa intensità. Cambia solo il tempo di ascolto.">
      <Svg h={190} label={`Spettro dopo ${it(t)} secondi`}>
        <path d="M20 170H580" className="axis" />
        <path className="line" d={path(range(141).map((i) => [20 + i * 4, Math.max(4, Math.min(168, 130 - 45 * Math.exp(-(((i - 70) / 12) ** 2)) - sigma * noise(i + 1)))]))} />
        <text x="580" y="186" textAnchor="end" className="small">frequenza</text>
      </Svg>
      <Slider label="Tempo di ascolto" show={`${it(t, t < 10 ? 1 : 0)} secondi`} value={e} min={0} max={3} step={0.05} onChange={setE} />
      {level > 2 && <p className="fig-read">Rumore residuo rispetto a 1 s: <b>{it(1 / Math.sqrt(t), 3)}</b> (∝ 1/√t)</p>}
    </Box>
  );
}

// ───────── interferenze ─────────
const NEIGHBOURS = [
  ["Radar", 1215, 1400, 1310, 120, "Radar in banda L (1215–1400 MHz): impulsi potenti."],
  ["Reti mobili", 1452, 1492, 1472, 100, "LTE/5G in banda L (1452–1492 MHz)."],
  ["Satelliti", 1525, 1626, 1545, 70, "Inmarsat e Iridium (1525–1626 MHz): arrivano dal cielo."],
  ["GPS", 1565, 1586, 1575.4, 55, "GPS e Galileo L1 (1575,42 MHz)."],
] as const;
function ProtectedBand({ level }: { level: number }) {
  const [on, setOn] = useState([false, false, false, false]);
  const [last, setLast] = useState(-1);
  const X = (f: number) => (f - 1200) * (600 / 450);
  return (
    <Box caption="Schema: le altezze sono solo indicative. In verde la banda in cui è vietato trasmettere (1400–1427 MHz).">
      <Svg label="La banda protetta e le trasmissioni vicine">
        <rect x={X(1400)} y="20" width={X(1427) - X(1400)} height="160" className="safe" />
        <path d="M0 180H600" className="axis" />
        {[1250, 1350, 1450, 1550].map((f) => <text key={f} x={X(f)} y="200" textAnchor="middle" className="small">{f} MHz</text>)}
        <path className="line" d={`M${X(1408)} 180Q${X(1420.4)} 120 ${X(1433)} 180`} />
        <text x={X(1420.4)} y="140" textAnchor="middle" className="small">idrogeno</text>
        {NEIGHBOURS.map((n, i) => on[i] && (
          <g key={n[0]}>
            <rect x={X(n[1])} y="170" width={X(n[2]) - X(n[1])} height="10" className="used" />
            <rect x={X(n[3]) - 4} y={180 - n[4]} width="8" height={n[4]} className="rfi" />
            <text x={X(n[3])} y={172 - n[4]} textAnchor="middle" className="small">{n[0]}</text>
          </g>
        ))}
      </Svg>
      <div className="fig-choices" role="group" aria-label="Accendi i vicini">
        {NEIGHBOURS.map((n, i) => <button key={n[0]} type="button" aria-pressed={on[i]} onClick={() => { setOn(on.map((v, k) => (k === i ? !v : v))); setLast(on[i] ? -1 : i); }}>{n[0]}</button>)}
      </div>
      <p className="fig-read">{last >= 0 ? (level === 1 ? `${NEIGHBOURS[last][0]}: trasmette vicino alla zona protetta.` : NEIGHBOURS[last][5]) : "Accendi i vicini della banda protetta e guarda quanto sono più alti del segnale dell'idrogeno."}</p>
    </Box>
  );
}

// ───────── Via Lattea ─────────
const R0 = 8.2, V0 = 230; // kpc, km/s
const PITCH = Math.tan((13 * Math.PI) / 180), ARMS = 4;
/** Modello: disco che si attenua col raggio, quattro bracci a spirale, rotazione piatta. */
function density(x: number, y: number) {
  const r = Math.hypot(x, y);
  if (r < 2.5 || r > 16) return 0;
  const phase = ARMS * (Math.atan2(y, x) - Math.log(r / 3) / PITCH);
  return Math.exp(-(((r - 7) / 6) ** 2)) * (0.25 + Math.max(0, Math.cos(phase)) ** 4);
}
// Sole in (0, -R0); l = 0 verso il centro, l = 90 a sinistra (come nelle mappe viste dal polo nord galattico)
const los = (l: number, d: number): [number, number] => [-d * Math.sin(l), -R0 + d * Math.cos(l)];
const VELS = range(121).map((i) => -150 + i * 2.5);
function lineProfile(l: number) {
  const prof = VELS.map(() => 0);
  for (let d = 0.2; d < 24; d += 0.15) {
    const [x, y] = los(l, d), n = density(x, y);
    if (!n) continue;
    const vr = V0 * Math.sin(l) * (R0 / Math.hypot(x, y) - 1);
    VELS.forEach((v, i) => { prof[i] += n * Math.exp(-0.5 * ((v - vr) / 8) ** 2); });
  }
  // l'idrogeno attorno al Sole: sempre presente, velocità vicina a zero
  VELS.forEach((v, i) => { prof[i] += 6 * Math.exp(-0.5 * (v / 9) ** 2); });
  return prof;
}
const MAP = range(46).flatMap((i) => range(46).map((j) => [i * 0.7 - 15.75, j * 0.7 - 15.75] as const))
  .map(([x, y]) => [x, y, density(x, y)] as const).filter((p) => p[2] > 0.05);
function Galaxy({ level }: { level: number }) {
  const [deg, setDeg] = useState(80);
  const l = (deg * Math.PI) / 180, prof = lineProfile(l), max = Math.max(...prof);
  const mx = (x: number) => 110 + x * 6.4, my = (y: number) => 112 - y * 6.4;
  const end = los(l, 13);
  const X = (v: number) => 240 + (v + 150) * 1.14;
  return (
    <Box caption="Modello semplificato (quattro bracci, rotazione piatta, solo velocità da −150 a +150 km/s): le osservazioni vere sono più irregolari.">
      <Svg h={230} label={`Direzione a longitudine galattica ${deg} gradi e spettro corrispondente`}>
        {MAP.map(([x, y, n]) => <circle key={`${x},${y}`} cx={mx(x)} cy={my(y)} r="2.4" className="gas" opacity={Math.min(1, n)} />)}
        <circle cx={mx(0)} cy={my(0)} r="4" className="core" />
        <path d={`M${mx(0)} ${my(-R0)}L${mx(end[0])} ${my(end[1])}`} className="sight" />
        <circle cx={mx(0)} cy={my(-R0)} r="4.5" className="dot" />
        <text x={mx(0)} y={my(-R0) + 19} textAnchor="middle" className="halo">noi</text>
        <text x={mx(0)} y={my(0) - 9} textAnchor="middle" className="halo">centro</text>
        <path d={`M240 190H${X(150)}`} className="axis" />
        <path d={`M${X(0)} 30V190`} className="axis dashed" />
        <path className="line" d={path(VELS.map((v, i) => [X(v), 190 - (prof[i] / max) * 150]))} />
        <text x={X(0)} y="22" textAnchor="middle" className="small">segnale dell&apos;idrogeno</text>
        <text x={X(-110)} y="208" textAnchor="middle" className="small">si avvicina</text>
        <text x={X(110)} y="208" textAnchor="middle" className="small">si allontana</text>
        {level > 1 && [-100, 0, 100].map((v) => <text key={v} x={X(v)} y="224" textAnchor="middle" className="small">{v > 0 ? `+${v}` : v} km/s</text>)}
      </Svg>
      <Slider label={level === 1 ? "Gira la parabola" : "Longitudine galattica"} show={`${deg}°`} value={deg} min={0} max={355} step={5} onChange={setDeg} />
    </Box>
  );
}

function Rotation() {
  const [r, setR] = useState(12);
  // dentro 3 kpc la curva sale; poi piatta (osservata). Il confronto cala come 1/√r oltre il Sole.
  const flat = (x: number) => V0 * Math.tanh(x / 1.8), kep = (x: number) => (x <= R0 ? flat(x) : flat(R0) * Math.sqrt(R0 / x));
  const X = (x: number) => 50 + x * 26, Y = (v: number) => 200 - v * 0.68;
  const curve = (f: (x: number) => number) => path(range(201).map((i) => [X(i / 10), Y(f(i / 10))]));
  return (
    <Box caption="Curve schematiche: la «solo materia visibile» è approssimata con la caduta kepleriana oltre l'orbita del Sole.">
      <Svg h={240} label="Curva di rotazione osservata e attesa">
        <path d={`M50 10V200H${X(20)}`} className="axis" />
        {[5, 10, 15, 20].map((x) => <text key={x} x={X(x)} y="218" textAnchor="middle" className="small">{x}</text>)}
        {[100, 200].map((v) => <text key={v} x="44" y={Y(v) + 4} textAnchor="end" className="small">{v}</text>)}
        <text x={X(10)} y="236" textAnchor="middle" className="small">distanza dal centro (kpc)</text>
        <text x="12" y="105" transform="rotate(-90 12 105)" textAnchor="middle" className="small">km/s</text>
        <path d={curve(flat)} className="line" /><path d={curve(kep)} className="line two" />
        <path d={`M${X(r)} 20V200`} className="axis dashed" />
        <circle cx={X(r)} cy={Y(flat(r))} r="5" className="dot" /><circle cx={X(r)} cy={Y(kep(r))} r="5" className="dot two" />
        <text x="420" y="168" className="k1">osservata</text><text x="420" y="188" className="k2">solo materia visibile</text>
      </Svg>
      <Slider label="Distanza" show={`${it(r, 1)} kpc`} value={r} min={1} max={20} step={0.5} onChange={setR} />
      <p className="fig-read">Osservata ≈ <b>{it(flat(r))} km/s</b> · attesa ≈ <b>{it(kep(r))} km/s</b></p>
    </Box>
  );
}

const MAP_OF: Record<FigureId, (p: { level: number }) => React.ReactNode> = {
  onda: Wave, spettro: Spectrum, cielo: Sky, "spettri-sorgenti": SourceSpectra, spin: Spin, doppler: Doppler,
  parabola: Dish, fascio: Beam, catena: Chain, integrazione: Integration, banda: ProtectedBand, galassia: Galaxy, rotazione: Rotation,
};
/** Codice sconosciuto (per esempio scritto male nell'editor): non si mostra niente. */
export function Figure({ id, level }: { id: string; level: number }) {
  const F = Object.hasOwn(MAP_OF, id) ? MAP_OF[id as FigureId] : null;
  return F ? <F level={level} /> : null;
}
