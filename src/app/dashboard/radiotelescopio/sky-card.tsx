"use client";
// Scheda di un oggetto del cielo 3D: nomi, posizione, luminosità apparente e relativa, emissione a 1420 MHz.
import { useState } from "react";
import { X } from "lucide-react";
import { formatDec, formatRa } from "@/lib/sky-coords";
import type { SkyObj } from "@/lib/sky-defaults";

type Lang = "it" | "en";
const SUN_M = 4.83; // magnitudine assoluta del Sole (banda V)
const K = 70 * 0.21106; // gradi · metri: FWHM = 70·λ/D con λ = 21,106 cm (la relazione usata dal software di analisi)
const STORE = "argh-sky-dish";

const TX = {
  it: {
    close: "Chiudi la scheda", kind: { star: "Stella", galaxy: "Galassia", nebula: "Nebulosa o ammasso", radio: "Radiosorgente", region: "Regione HI", solar: "Sole e Luna" },
    also: "Altre designazioni", pos: "Posizione (J2000)", gal: "galattiche", app: "Magnitudine apparente", abs: "Magnitudine assoluta", rel: "Luminosità rispetto al Sole",
    dist: "Distanza", type: "Tipo", radio: "A 1420 MHz", flux: "Densità di flusso a 1,4 GHz",
    pointAll: "puntiforme: nessuna parabola lo risolve, si misura solo il flusso",
    size: "Dimensione apparente", dmin: "Diametro minimo", dminDot: "puntiforme per qualunque parabola: servirebbero più di 100 m, oltre i radiotelescopi orientabili più grandi",
    d1: "per distinguerlo da un punto (1 fascio)", d3: "per vederne la forma (3 fasci)", dish: "Il tuo diametro", dishUnit: "m",
    dishRes: (d: string, beam: string, n: string, verdict: string, dil: string | null) => `Con ${d} m il fascio è ${beam}° e l'oggetto copre ${n} fasci: ${verdict}.${dil ? ` Il segnale si diluisce di circa ${dil} volte.` : ""}`,
    verdict: ["puntiforme", "non risolto", "appena risolto", "ben risolto"],
    naked: "visibile a occhio nudo in un cielo buio", optics: "serve un binocolo o un telescopio",
    ly: "anni luce", million: "milioni di anni luce", billion: "miliardi di anni luce", times: "volte il Sole", millionTimes: "milioni di volte il Sole",
    r: {
      none: "Nessuna emissione utile: con una piccola parabola non si rileva.",
      continuum: "Emette radiazione continua a banda larga: il segnale c'è anche a 1420 MHz, ma come fondo continuo, non come la riga dell'idrogeno.",
      hi: "Emette nella riga dell'idrogeno neutro (21 cm, 1420,405 MHz): si riconosce come un picco nello spettro, spostato in frequenza dal moto del gas.",
      both: "Emette sia la riga dell'idrogeno neutro (21 cm, 1420,405 MHz) sia radiazione continua a banda larga.",
    },
    help: "Come si leggono questi numeri",
    h: [
      ["Magnitudine apparente (m)", "Quanto brilla vista dalla Terra. La scala è logaritmica e va al contrario: più il numero è basso, più l'oggetto è brillante, e 5 magnitudini di differenza sono un fattore 100 in luminosità. Sirio è −1,46; l'occhio nudo arriva a circa +6."],
      ["Magnitudine assoluta (M)", "Quanto brillerebbe se fosse a 10 parsec, cioè 32,6 anni luce: toglie l'effetto della distanza e misura la luminosità vera. Il Sole ha M = +4,83."],
      ["Luminosità relativa", "L / L☉ = 10^((4,83 − M) / 2,5). Qui L / L☉ è la luminosità dell'oggetto divisa per quella del Sole, M la sua magnitudine assoluta, 4,83 la magnitudine assoluta del Sole, e 2,5 viene dal fatto che 5 magnitudini valgono un fattore 100 (100^(1/5) ≈ 2,5). Esempio: Sirio ha M = 1,42, quindi 10^((4,83 − 1,42) / 2,5) = 10^1,36 ≈ 23 volte il Sole."],
      ["Jansky (Jy)", "È l'unità standard in radioastronomia per la densità di flusso: la potenza che arriva per metro quadro e per hertz di banda. 1 Jy = 10⁻²⁶ W m⁻² Hz⁻¹. Più è alto, più la sorgente è intensa. Per le sorgenti estese, come il gas della Galassia, si usa invece la temperatura di brillanza in kelvin, come negli spettri della dashboard. Una piccola parabola rivela solo le sorgenti più forti."],
      ["Diametro minimo", "D ≈ 70 · λ / θ ≈ 14,8° / θ. Qui D è il diametro della parabola in metri, λ la lunghezza d'onda (0,211 m a 1420 MHz), θ la dimensione dell'oggetto in gradi, e 70 è il fattore usato dal software di analisi per il fascio (FWHM = 70 · λ / D, dipende da come è illuminata la parabola). Il fascio deve essere almeno quanto l'oggetto per distinguerlo da un punto, circa un terzo per vederne la forma. Esempio: per una struttura di 3°, D ≈ 14,8 / 3 ≈ 4,9 m per distinguerla da un punto e circa 15 m per vederne la forma."],
      ["1420 MHz", "È la frequenza della riga a 21 cm dell'idrogeno neutro. Una sorgente «continuo» emette su tutte le frequenze, quindi anche lì, ma senza un picco stretto."],
    ],
    approx: "Valori approssimati, da verificare su un catalogo.", src: "Dati modificabili da Admin › Oggetti del cielo.",
  },
  en: {
    close: "Close the card", kind: { star: "Star", galaxy: "Galaxy", nebula: "Nebula or cluster", radio: "Radio source", region: "HI region", solar: "Sun and Moon" },
    also: "Other designations", pos: "Position (J2000)", gal: "galactic", app: "Apparent magnitude", abs: "Absolute magnitude", rel: "Luminosity relative to the Sun",
    dist: "Distance", type: "Type", radio: "At 1420 MHz", flux: "Flux density at 1.4 GHz",
    pointAll: "point-like: no dish resolves it, only its flux is measured",
    size: "Apparent size", dmin: "Minimum diameter", dminDot: "point-like for any dish: it would take more than 100 m, beyond the largest steerable radio telescopes",
    d1: "to tell it from a point (1 beam)", d3: "to see its shape (3 beams)", dish: "Your diameter", dishUnit: "m",
    dishRes: (d: string, beam: string, n: string, verdict: string, dil: string | null) => `With ${d} m the beam is ${beam}° and the object covers ${n} beams: ${verdict}.${dil ? ` The signal is diluted by about ${dil} times.` : ""}`,
    verdict: ["point-like", "unresolved", "barely resolved", "well resolved"],
    naked: "visible to the naked eye under a dark sky", optics: "needs binoculars or a telescope",
    ly: "light years", million: "million light years", billion: "billion light years", times: "times the Sun", millionTimes: "million times the Sun",
    r: {
      none: "No useful emission: a small dish will not detect it.",
      continuum: "It emits broadband continuum radiation: the signal is also there at 1420 MHz, but as a continuous background, not as the hydrogen line.",
      hi: "It emits in the neutral hydrogen line (21 cm, 1420.405 MHz): it shows up as a peak in the spectrum, shifted in frequency by the motion of the gas.",
      both: "It emits both the neutral hydrogen line (21 cm, 1420.405 MHz) and broadband continuum radiation.",
    },
    help: "How to read these numbers",
    h: [
      ["Apparent magnitude (m)", "How bright it looks from Earth. The scale is logarithmic and runs backwards: the lower the number, the brighter the object, and a difference of 5 magnitudes is a factor of 100 in brightness. Sirius is −1.46; the naked eye reaches about +6."],
      ["Absolute magnitude (M)", "How bright it would be at 10 parsecs, i.e. 32.6 light years: it removes the effect of distance and measures the true luminosity. The Sun has M = +4.83."],
      ["Relative luminosity", "L / L☉ = 10^((4.83 − M) / 2.5). Here L / L☉ is the luminosity of the object divided by the Sun's, M is its absolute magnitude, 4.83 is the Sun's absolute magnitude, and 2.5 comes from 5 magnitudes being a factor of 100 (100^(1/5) ≈ 2.5). Example: Sirius has M = 1.42, so 10^((4.83 − 1.42) / 2.5) = 10^1.36 ≈ 23 times the Sun."],
      ["Jansky (Jy)", "The standard unit in radio astronomy for flux density: the power arriving per square metre and per hertz of bandwidth. 1 Jy = 10⁻²⁶ W m⁻² Hz⁻¹. The higher, the more intense the source. For extended sources, like the gas of the Galaxy, brightness temperature in kelvin is used instead, as in the dashboard spectra. A small dish detects only the strongest sources."],
      ["Minimum diameter", "D ≈ 70 · λ / θ ≈ 14.8° / θ. Here D is the dish diameter in metres, λ the wavelength (0.211 m at 1420 MHz), θ the object's size in degrees, and 70 is the factor the analysis software uses for the beam (FWHM = 70 · λ / D, which depends on how the dish is illuminated). The beam must be at least the object's size to tell it from a point, about a third of it to see its shape. Example: for a 3° structure, D ≈ 14.8 / 3 ≈ 4.9 m to tell it from a point and about 15 m to see its shape."],
      ["1420 MHz", "The frequency of the 21 cm line of neutral hydrogen. A «continuum» source emits at all frequencies, so there too, but without a narrow peak."],
    ],
    approx: "Approximate values, to be checked against a catalogue.", src: "Data can be edited in Admin › Sky objects.",
  },
} as const;

const num = (n: number, lang: Lang, d = 1) => n.toLocaleString(lang === "it" ? "it-IT" : "en-GB", { maximumFractionDigits: d });

function distance(ly: number, lang: Lang) {
  const T = TX[lang];
  if (ly >= 1e9) return `${num(ly / 1e9, lang)} ${T.billion}`;
  if (ly >= 1e6) return `${num(ly / 1e6, lang)} ${T.million}`;
  return `${num(ly, lang, ly < 100 ? 1 : 0)} ${T.ly}`;
}
function relative(absMag: number, lang: Lang) {
  const T = TX[lang], r = 10 ** ((SUN_M - absMag) / 2.5);
  if (r >= 1e6) return `${num(r / 1e6, lang)} ${T.millionTimes}`;
  return `${num(r, lang, r < 10 ? 2 : r < 100 ? 1 : 0)} ${T.times}`;
}
function flux(jy: number, lang: Lang) {
  return jy < 1 ? `${num(jy * 1000, lang, 1)} mJy` : `${num(jy, lang, 0)} Jy`;
}

const fmtD = (d: number, lang: Lang) => num(d, lang, d < 10 ? 1 : 0);

export function SkyCard({ obj, lang, onClose }: { obj: SkyObj; lang: Lang; onClose: () => void }) {
  const [dish, setDish] = useState(() => { try { return localStorage.getItem(STORE) ?? ""; } catch { return ""; } });
  const T = TX[lang], name = lang === "it" ? obj.it : obj.en, desc = lang === "it" ? obj.descIt : obj.descEn;
  const row = (k: string, v: React.ReactNode) => <><dt>{k}</dt><dd>{v}</dd></>;
  const point = obj.sizeDeg == null && (obj.kind === "star" || obj.kind === "radio"); // stelle e sorgenti compatte senza dimensione: puntiformi
  const th = obj.sizeDeg ?? null, d1 = th ? K / th : null, d3 = th ? (3 * K) / th : null;
  const D = parseFloat(dish.replace(",", ".")), ok = Number.isFinite(D) && D > 0;
  const beam = ok ? K / D : 0, cover = ok && th ? th / beam : 0;
  const dilute = ok && th && th < beam ? `${num((beam / th) ** 2, lang, 0)}` : null;
  return (
    <aside className="sky3d-card" aria-label={name}>
      <header><div><small>{T.kind[obj.kind]}</small><h3>{name}</h3></div>
        <button type="button" onClick={onClose} title={T.close} aria-label={T.close}><X size={18} /></button></header>
      {obj.names.length > 0 && <p className="sc-names">{obj.names.join(" · ")}</p>}
      {desc && <p>{desc}</p>}
      <dl>
        {obj.spec && row(T.type, obj.spec)}
        {row(T.pos, <>{formatRa(obj.ra)} · {formatDec(obj.dec)}<br /><small>{T.gal}: l {obj.l.toFixed(2)}° · b {obj.b.toFixed(2)}°</small></>)}
        {obj.mag != null && row(T.app, <>{num(obj.mag, lang, 2)} <small>({obj.mag <= 6 ? T.naked : T.optics})</small></>)}
        {obj.absMag != null && row(T.abs, num(obj.absMag, lang, 2))}
        {obj.absMag != null && row(T.rel, relative(obj.absMag, lang))}
        {obj.distLy != null && row(T.dist, distance(obj.distLy, lang))}
        {th !== null && row(T.size, <>{th < 1 ? `${num(th * 60, lang, th * 60 < 10 ? 1 : 0)}′` : `${num(th, lang, 1)}°`}</>)}
        {point && row(T.dmin, <small>{T.pointAll}</small>)}
        {th !== null && d1 !== null && d3 !== null && row(T.dmin, d1 > 100
          ? <small>{T.dminDot}</small>
          : <><b>{fmtD(d1, lang)} m</b> <small>{T.d1}</small><br /><b>{d3 > 100 ? `> 100 m` : `${fmtD(d3, lang)} m`}</b> <small>{T.d3}</small></>)}
        {row(T.radio, <span className={`sc-radio ${obj.radio}`}>{T.r[obj.radio]}</span>)}
        {obj.fluxJy != null && row(T.flux, flux(obj.fluxJy, lang))}
      </dl>
      {th !== null && (
        <label className="sc-dish">{T.dish} <input inputMode="decimal" value={dish} placeholder="45" aria-label={T.dish}
          onChange={(e) => { setDish(e.target.value); try { localStorage.setItem(STORE, e.target.value); } catch { /* facoltativo */ } }} /> {T.dishUnit}</label>
      )}
      {th !== null && ok && <p className="sc-dishres">{T.dishRes(num(D, lang, 1), num(beam, lang, beam < 1 ? 2 : 1), num(cover, lang, cover < 10 ? 1 : 0), T.verdict[cover < 0.34 ? 0 : cover < 1 ? 1 : cover < 3 ? 2 : 3], dilute)}</p>}
      <details><summary>{T.help}</summary>
        {T.h.map(([k, v]) => <p key={k}><b>{k}.</b> {v}</p>)}
      </details>
      <p className="sc-foot">{T.approx} {T.src}</p>
    </aside>
  );
}
