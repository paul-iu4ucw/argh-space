// Validazione dei dati inviati dalla stazione Meteor (schema argh.meteor.batch/1). Funzioni pure, nessun accesso al database.

/** Classi che la stazione invia come eventi singoli. */
export const EVENT_CLASSES = ["underdense", "overdense", "head_echo", "fragment"] as const;
/** Classi che si inviano solo come conteggi orari (sono migliaia al giorno, non servono i singoli eventi). */
export const COUNT_CLASSES = ["aircraft", "interference", "carrier"] as const;
/** Le «meteore» vere e proprie (quelle che il sito conta nei totali). */
export const METEOR_CLASSES = ["underdense", "overdense", "head_echo"] as const;
export type EventClass = (typeof EVENT_CLASSES)[number];
export type CountClass = (typeof COUNT_CLASSES)[number];

export const MAX_BODY = 8 * 1024 * 1024;
export const MAX_EVENTS = 500;
export const MAX_HOURLY = 5000;
export const MAX_NOISE = 5000;

const isObj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === "object" && !Array.isArray(x);
const num = (x: unknown): number | null => (typeof x === "number" && Number.isFinite(x) ? x : null);
const int = (x: unknown): number | null => { const n = num(x); return n !== null && Number.isInteger(n) ? n : null; };
const text = (x: unknown, max: number): string | null => (typeof x === "string" && x.length > 0 ? x.slice(0, max) : null);
const MIN_EPOCH = 1_500_000_000, DAY = 86400;
const plausible = (t: number | null, now: number) => t !== null && t > MIN_EPOCH && t < now + DAY;

export type EventIn = {
  eventId: number; cls: string; tsStart: Date;
  duration: number | null; peakSnr: number | null; energy: number | null; dopplerPeak: number | null; dopplerDrift: number | null;
  dopplerSpan: number | null; width: number | null; rise: number | null; tau: number | null; plateau: number | null; decayR2: number | null;
  fading: number | null; q: number | null; mag: number | null; massG: number | null; diamMm: number | null; vAssumed: number | null;
  shower: string | null; detail: Record<string, unknown> | null;
};

/** Un evento nel formato dell'API del detector (quello di /api/event/<id>): campi piatti, curva di luce e waterfall facoltativi. */
export function parseEvent(raw: unknown, now = Date.now() / 1000): { ok: true; event: EventIn } | { ok: false; id: number | null; error: string } {
  if (!isObj(raw)) return { ok: false, id: null, error: "non è un oggetto" };
  const id = int(raw.id);
  if (id === null || id <= 0) return { ok: false, id: null, error: "id mancante o non valido" };
  const cls = raw.class;
  if (typeof cls !== "string" || !(EVENT_CLASSES as readonly string[]).includes(cls)) {
    return { ok: false, id, error: (COUNT_CLASSES as readonly string[]).includes(cls as string) ? "classe da inviare solo come conteggio orario (hourly)" : "classe sconosciuta" };
  }
  const ts = num(raw.ts_start);
  if (!plausible(ts, now)) return { ok: false, id, error: "ts_start non valido (secondi Unix UTC)" };

  let detail: Record<string, unknown> | null = null;
  const lc = raw.lightcurve, wf = raw.wf;
  const hasLc = Array.isArray(lc) && lc.length > 0 && lc.length <= 5000 && lc.every((v) => typeof v === "number" && Number.isFinite(v));
  const hasWf = typeof wf === "string" && wf.length > 0 && wf.length <= 400_000 && /^[A-Za-z0-9+/=]+$/.test(wf);
  if (hasLc || hasWf) {
    detail = { ts_peak: num(raw.ts_peak), lc_t0: num(raw.lc_t0), lc_dt: num(raw.lc_dt), ref_db: num(raw.ref_db), forced: num(raw.forced) };
    if (hasLc) detail.lightcurve = lc;
    if (hasWf) Object.assign(detail, { wf, wf_rows: int(raw.wf_rows), wf_cols: int(raw.wf_cols), wf_f0: num(raw.wf_f0), wf_df: num(raw.wf_df), wf_dt: num(raw.wf_dt) });
    if (hasWf && (detail.wf_rows === null || detail.wf_cols === null)) return { ok: false, id, error: "waterfall senza wf_rows/wf_cols" };
  }
  return {
    ok: true,
    event: {
      eventId: id, cls, tsStart: new Date(Math.round(ts! * 1000)),
      duration: num(raw.duration), peakSnr: num(raw.peak_snr), energy: num(raw.energy), dopplerPeak: num(raw.doppler_peak), dopplerDrift: num(raw.doppler_drift),
      dopplerSpan: num(raw.doppler_span), width: num(raw.width), rise: num(raw.rise), tau: num(raw.tau), plateau: num(raw.plateau), decayR2: num(raw.decay_r2),
      fading: int(raw.fading), q: num(raw.q), mag: num(raw.mag), massG: num(raw.mass_g), diamMm: num(raw.diam_mm), vAssumed: num(raw.v_assumed),
      shower: text(raw.shower, 40), detail,
    },
  };
}

/** Conteggio orario: { hour: <secondi Unix dell'inizio dell'ora UTC, o ISO>, class, n }. */
export function parseHourly(raw: unknown, now = Date.now() / 1000): { hour: Date; cls: string; n: number } | null {
  if (!isObj(raw)) return null;
  const cls = raw.class, n = int(raw.n);
  if (typeof cls !== "string" || !(COUNT_CLASSES as readonly string[]).includes(cls) || n === null || n < 0 || n > 1_000_000) return null;
  const t = typeof raw.hour === "string" ? Date.parse(raw.hour) / 1000 : num(raw.hour);
  if (!plausible(t, now) || t === null) return null;
  return { hour: new Date(Math.floor(t / 3600) * 3600_000), cls, n };
}

/** Punto di rumore: [secondi Unix, dB]. */
export function parseNoise(raw: unknown, now = Date.now() / 1000): { t: Date; db: number } | null {
  if (!Array.isArray(raw) || raw.length < 2) return null;
  const t = num(raw[0]), db = num(raw[1]);
  if (!plausible(t, now) || db === null || db < -250 || db > 50) return null;
  return { t: new Date(Math.round(t! * 1000)), db };
}

/** Stato del ricevitore: oggetto libero, si tengono solo i campi noti (numeri e testi corti). */
const STATUS_NUM = ["noise_db", "ifgr", "rfgr", "clip_pct", "overflows", "ppm", "uptime_s", "fs_out", "time", "cpu_temp_c", "carrier_hz"] as const;
const STATUS_TXT = ["station", "location", "antenna", "mode", "version"] as const;
export function parseStatus(raw: unknown): Record<string, unknown> | null {
  if (!isObj(raw)) return null;
  const out: Record<string, unknown> = {};
  for (const k of STATUS_NUM) { const v = num(raw[k]); if (v !== null) out[k] = v; }
  for (const k of STATUS_TXT) { const v = text(raw[k], 80); if (v) out[k] = v; }
  if (typeof raw.in_event === "boolean") out.in_event = raw.in_event;
  return Object.keys(out).length ? out : null;
}
