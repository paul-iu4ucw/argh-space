// Stato «live» del radiotelescopio, scritto dall'analisi (argh-hi-software, modulo arghhi.live) sul ramo `live` del repository:
//   live/stato.json        stato e puntamento della sessione in corso
//   live/dati/<id>.csv     profili provvisori (solo quando il puntamento è stato stimato)
// Il sito legge i file pubblici con una cache breve. Le coordinate si usano SOLO in fase «registrazione»: in «avvio» il puntamento non è noto.
import "server-only";
import { HI_REPO, parseSession, type HiSession } from "./hi-data";

const BASE = process.env.HI_LIVE_BASE ?? `https://raw.githubusercontent.com/${HI_REPO}/live/live`; // HI_LIVE_BASE solo per prove locali
const TTL_MS = 60_000; // cache in memoria: quella dei fetch di Next in produzione non si rinnovava
const memo = new Map<string, { t: number; v: Promise<string | null> }>();
/** Testo di un file del ramo live, con cache breve; null se non raggiungibile. */
function leggi(url: string, timeoutMs: number): Promise<string | null> {
  const hit = memo.get(url);
  if (hit && Date.now() - hit.t < TTL_MS) return hit.v;
  const v = fetch(url, { cache: "no-store", signal: AbortSignal.timeout(timeoutMs) }).then((r) => (r.ok ? r.text() : null)).catch(() => null);
  memo.set(url, { t: Date.now(), v });
  void v.then((x) => { if (x === null) memo.delete(url); });
  return v;
}
/** Oltre questo tempo dall'ultimo aggiornamento lo stato non è più affidabile: non si può sapere se sta ancora registrando. */
export const STALE_MIN = 180;

export type LivePointing = { az: number; el: number; origine: string; correlazione: number | null; profiliUsati: number | null; incertezza: number | null };
export type LiveState = {
  stato: "attivo" | "fermo" | "errore";
  fase: "avvio" | "registrazione" | "fermo";
  sessione: string;
  inizio: string | null;
  ultimoProfilo: string | null;
  aggiornato: string;
  profili: number;
  fascio: number | null;
  /** solo con fase «registrazione» e puntamento presente */
  puntamento: LivePointing | null;
  ra: number | null;
  dec: number | null;
  /** minuti dall'ultimo aggiornamento, al momento della lettura */
  etaMin: number;
  vecchio: boolean;
};

const num = (x: unknown): number | null => (typeof x === "number" && Number.isFinite(x) ? x : null);
const str = (x: unknown): string | null => (typeof x === "string" && x ? x : null);
const date = (x: unknown): string | null => { const s = str(x); return s && Number.isFinite(Date.parse(s)) ? s : null; };

/** Valida il JSON dello stato; null se non è nel formato atteso. Funzione pura (testabile). */
export function parseLive(raw: unknown, now = Date.now()): LiveState | null {
  if (!raw || typeof raw !== "object") return null;
  const o = raw as Record<string, unknown>;
  const stato = o.stato, fase = o.fase, aggiornato = date(o.aggiornato_utc), sessione = str(o.sessione);
  if (o.versione !== 1 || !aggiornato || !sessione) return null;
  if (stato !== "attivo" && stato !== "fermo" && stato !== "errore") return null;
  if (fase !== "avvio" && fase !== "registrazione" && fase !== "fermo") return null;
  let puntamento: LivePointing | null = null, ra: number | null = null, dec: number | null = null;
  // in fase «avvio» le coordinate vanno ignorate anche se presenti
  if (fase === "registrazione" && o.puntamento && typeof o.puntamento === "object") {
    const p = o.puntamento as Record<string, unknown>, az = num(p.azimut_gradi), el = num(p.elevazione_gradi);
    ra = num(o.ra_deg); dec = num(o.dec_deg);
    if (az !== null && el !== null && ra !== null && dec !== null) {
      puntamento = { az, el, origine: str(p.origine) ?? "", correlazione: num(p.correlazione), profiliUsati: num(p.profili_usati), incertezza: num(p.incertezza_gradi) };
    } else { ra = null; dec = null; }
  }
  const etaMin = Math.max(0, (now - Date.parse(aggiornato)) / 60_000);
  return {
    stato, fase, sessione, inizio: date(o.inizio_utc), ultimoProfilo: date(o.ultimo_profilo_utc), aggiornato,
    profili: num(o.profili) ?? 0, fascio: num(o.fascio_fwhm_gradi), puntamento, ra, dec, etaMin, vecchio: etaMin > STALE_MIN,
  };
}

/** Stato corrente, o null se non c'è (ramo/file assenti o GitHub non risponde): il sito funziona lo stesso. */
export async function liveState(): Promise<LiveState | null> {
  try {
    const t = await leggi(`${BASE}/stato.json`, 8_000);
    return t ? parseLive(JSON.parse(t)) : null;
  } catch { return null; }
}

/** Profili provvisori della sessione in corso (solo in fase «registrazione»). */
export async function liveSession(id: string): Promise<HiSession | null> {
  if (!/^\d{8}-\d{4}$/.test(id)) return null;
  try {
    const t = await leggi(`${BASE}/dati/${id}.csv`, 15_000);
    if (!t) return null;
    const s = parseSession(t);
    return s.id === id && s.profili.length ? s : null;
  } catch { return null; }
}
