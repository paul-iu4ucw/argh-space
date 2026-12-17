// Posizione approssimata del Sole e della Luna in un istante (formule semplificate: errore di circa 0,2°, più che sufficiente per un cielo da orientamento).
// La Luna è geocentrica: vista da un luogo reale può spostarsi fino a circa 1° per parallasse.
import { eqToGal } from "./sky-coords";
import type { SkyObj } from "./sky-defaults";

const R = Math.PI / 180, EPS = 23.4393 * R;
const fmt = (x: number, d = 0, lang: "it" | "en" = "it") => x.toLocaleString(lang === "it" ? "it-IT" : "en-GB", { maximumFractionDigits: d });

export function sunMoon(ms: number): SkyObj[] {
  const n = ms / 86400000 + 2440587.5 - 2451545.0; // giorni da J2000
  const prec = (0.01397 * n) / 365.25; // precessione in longitudine eclittica, gradi: riporta le coordinate «della data» a J2000
  const eq = (lam: number, bet: number): [number, number] => {
    const l = (lam - prec) * R, b = bet * R;
    const ra = Math.atan2(Math.sin(l) * Math.cos(EPS) - Math.tan(b) * Math.sin(EPS), Math.cos(l));
    return [(((ra / R) % 360) + 360) % 360, Math.asin(Math.sin(b) * Math.cos(EPS) + Math.cos(b) * Math.sin(EPS) * Math.sin(l)) / R];
  };
  // Sole
  const g = (357.528 + 0.9856003 * n) * R;
  const lamS = 280.46 + 0.9856474 * n + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g);
  // Luna (termini principali)
  const D = (297.85 + 12.190749 * n) * R, M = g, Mm = (134.963 + 13.064993 * n) * R, F = (93.272 + 13.22935 * n) * R;
  const lamM = 218.316 + 13.176396 * n + 6.289 * Math.sin(Mm) + 1.274 * Math.sin(2 * D - Mm) + 0.658 * Math.sin(2 * D) + 0.214 * Math.sin(2 * Mm) - 0.186 * Math.sin(M) - 0.114 * Math.sin(2 * F);
  const betM = 5.128 * Math.sin(F) + 0.281 * Math.sin(Mm + F) + 0.278 * Math.sin(Mm - F) + 0.173 * Math.sin(2 * D - F);
  // fase: elongazione dal Sole → frazione illuminata
  const psi = Math.acos(Math.max(-1, Math.min(1, Math.cos(betM * R) * Math.cos((lamM - lamS) * R))));
  const illum = (1 - Math.cos(psi)) / 2, alpha = 180 - psi / R;
  const magM = -12.73 + 0.026 * alpha + 4e-9 * alpha ** 4;

  const mk = (o: Pick<SkyObj, "id" | "it" | "en" | "names" | "mag" | "absMag" | "sizeDeg" | "spec" | "fluxJy" | "descIt" | "descEn">, ra: number, dec: number): SkyObj => {
    const [l, b] = eqToGal(ra, dec);
    return { ...o, kind: "solar", l, b, ra, dec, distLy: null, radio: "continuum" };
  };
  const [raS, decS] = eq(lamS, 0), [raM, decM] = eq(lamM, betM);
  return [
    mk({ id: "sole", it: "Sole", en: "Sun", names: ["☉", "Sol"], mag: -26.74, absMag: 4.83, sizeDeg: 0.53, spec: "stella G2V · a 8,3 minuti luce (149,6 milioni di km)", fluxJy: 500000,
      descIt: "La nostra stella e, di gran lunga, la sorgente più intensa del cielo radio. A 1420 MHz emette un continuo che va da qualche centinaio di migliaia a oltre un milione di Jy (decine di sfu: 1 sfu = 10 000 Jy) e varia con l'attività solare, con brillamenti molto più forti. Se è nel fascio, domina qualunque spettro: conviene escluderlo dalle osservazioni dell'idrogeno. La posizione è calcolata dall'orologio del cielo.",
      descEn: "Our star and, by far, the strongest source of the radio sky. At 1420 MHz it emits a continuum from a few hundred thousand to over a million Jy (tens of sfu: 1 sfu = 10,000 Jy) that varies with solar activity, with flares far stronger. When it is in the beam it dominates any spectrum, so it should be avoided during hydrogen observations. The position is computed from the sky clock." }, raS, decS),
    mk({ id: "luna", it: `Luna (${fmt(illum * 100)}% illuminata)`, en: `Moon (${fmt(illum * 100, 0, "en")}% lit)`, names: ["☾", "Luna"], mag: Math.round(magM * 10) / 10, absMag: null, sizeDeg: 0.52, spec: "satellite naturale · a circa 384.400 km (1,3 secondi luce)", fluxJy: 900,
      descIt: "Il nostro satellite. In radio non emette la riga dell'idrogeno ma un debole continuo termico (circa 230 K a 1420 MHz, dell'ordine di 1000 Jy), e riflette un po' di radiazione del Sole. La magnitudine cambia con la fase: circa −12,7 a luna piena, molto meno vicino alla luna nuova. Posizione geocentrica approssimata.",
      descEn: "Our satellite. In radio it does not emit the hydrogen line but a faint thermal continuum (about 230 K at 1420 MHz, of order 1000 Jy), and reflects a little of the Sun's radiation. Its magnitude changes with phase: about −12.7 at full moon, much fainter near new moon. Approximate geocentric position." }, raM, decM),
  ];
}
