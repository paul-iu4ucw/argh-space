import { Prisma } from "@/generated/prisma/client";
import { prisma } from "./db";
import { hashKey } from "./meteor-keys";
import { COUNT_CLASSES, EVENT_CLASSES, MAX_EVENTS, MAX_HOURLY, MAX_NOISE, METEOR_CLASSES, parseEvent, parseHourly, parseNoise, parseStatus } from "./meteor-validate";

/** Il ricevitore è «in ascolto» se l'ultimo stato è arrivato da meno di questo (la stazione lo invia ogni 30–60 s). */
export const LISTEN_S = 150;
const METEORS = Prisma.join(METEOR_CLASSES as readonly string[]);
const num = (v: unknown) => (v === null || v === undefined ? null : Number(v));
const epoch = (d: Date) => d.getTime() / 1000;
/** Istante UTC senza fuso («timestamp» di Postgres), come le altre colonne del database. */
const utc = (d: Date) => d.toISOString().slice(0, -1);

export const stationByKey = (key: string) => prisma.meteorStation.findUnique({ where: { apiKeyHash: hashKey(key) } });

// ───────── ricezione ─────────
export type Ingest = {
  status: "ok"; events: { created: number; updated: number; rejected: { id: number | null; error: string }[] };
  hourly: { saved: number; rejected: number }; noise: { saved: number; rejected: number }; statusSaved: boolean;
};

/**
 * Salva un invio della stazione: eventi, conteggi orari, punti di rumore e stato. Tutto è idempotente (si può rimandare lo stesso
 * invio): gli eventi si riconoscono dall'id della stazione, gli orari dalla coppia ora+classe. Gli elementi non validi vengono
 * scartati e segnalati nella risposta, senza far fallire l'intero invio.
 */
export async function ingest(station: { id: number }, body: unknown): Promise<Ingest | { error: string }> {
  if (!body || typeof body !== "object" || Array.isArray(body)) return { error: "il corpo deve essere un oggetto JSON" };
  const b = body as Record<string, unknown>;
  if (b.schema !== undefined && b.schema !== "argh.meteor.batch/1") return { error: "schema non supportato (atteso argh.meteor.batch/1)" };
  const rawEvents = Array.isArray(b.events) ? b.events : [], rawHourly = Array.isArray(b.hourly) ? b.hourly : [], rawNoise = Array.isArray(b.noise) ? b.noise : [];
  if (rawEvents.length > MAX_EVENTS) return { error: `troppi eventi in un invio (massimo ${MAX_EVENTS})` };
  if (rawHourly.length > MAX_HOURLY || rawNoise.length > MAX_NOISE) return { error: "troppi conteggi orari o punti di rumore in un invio" };

  const now = Date.now() / 1000;
  const out: Ingest = { status: "ok", events: { created: 0, updated: 0, rejected: [] }, hourly: { saved: 0, rejected: 0 }, noise: { saved: 0, rejected: 0 }, statusSaved: false };
  const sid = station.id;

  // eventi
  const events = [];
  for (const r of rawEvents) {
    const p = parseEvent(r, now);
    if (p.ok) events.push(p.event); else out.events.rejected.push({ id: p.id, error: p.error });
  }
  if (events.length) {
    const existing = new Set((await prisma.meteorEvent.findMany({ where: { stationId: sid, eventId: { in: events.map((e) => e.eventId) } }, select: { eventId: true } })).map((e) => e.eventId));
    await prisma.$transaction(events.map((e) => {
      const { eventId, detail, ...rest } = e;
      const data = { ...rest, detail: (detail ?? Prisma.JsonNull) as Prisma.InputJsonValue | typeof Prisma.JsonNull };
      return prisma.meteorEvent.upsert({ where: { stationId_eventId: { stationId: sid, eventId } }, create: { stationId: sid, eventId, ...data }, update: data });
    }));
    for (const e of events) existing.has(e.eventId) ? out.events.updated++ : out.events.created++;
  }

  // conteggi orari: l'ultimo valore ricevuto per ogni ora+classe sostituisce il precedente
  const hourly = rawHourly.map((h) => parseHourly(h, now));
  out.hourly.rejected = hourly.filter((h) => !h).length;
  const hv = hourly.filter((h): h is NonNullable<typeof h> => !!h);
  if (hv.length) {
    await prisma.$executeRaw`INSERT INTO meteor_hourly (station_id, hour, cls, n)
      SELECT ${sid}, t.hour, t.cls, t.n FROM jsonb_to_recordset(${JSON.stringify(hv.map((h) => ({ hour: utc(h.hour), cls: h.cls, n: h.n })))}::jsonb) AS t(hour timestamp, cls text, n int)
      ON CONFLICT (station_id, hour, cls) DO UPDATE SET n = EXCLUDED.n`;
    out.hourly.saved = hv.length;
  }

  // rumore
  const noise = rawNoise.map((p) => parseNoise(p, now));
  out.noise.rejected = noise.filter((p) => !p).length;
  const status = parseStatus(b.status);
  const nv = noise.filter((p): p is NonNullable<typeof p> => !!p);
  // dal solo stato si ricava un punto di rumore ogni 4 minuti circa, se la stazione non invia la serie
  if (!nv.length && status && typeof status.noise_db === "number") {
    const last = await prisma.meteorSample.findFirst({ where: { stationId: sid }, orderBy: { t: "desc" }, select: { t: true } });
    if (!last || now - epoch(last.t) >= 240) nv.push({ t: new Date(), db: status.noise_db });
  }
  if (nv.length) {
    await prisma.$executeRaw`INSERT INTO meteor_samples (station_id, t, noise_db)
      SELECT ${sid}, t.t, t.db FROM jsonb_to_recordset(${JSON.stringify(nv.map((p) => ({ t: utc(p.t), db: p.db })))}::jsonb) AS t(t timestamp, db double precision)
      ON CONFLICT (station_id, t) DO NOTHING`;
    out.noise.saved = nv.length;
  }

  const stamp = new Date();
  await prisma.meteorStation.update({ where: { id: sid }, data: { lastSeenAt: stamp, ...(status ? { status: status as Prisma.InputJsonValue, statusAt: stamp } : {}) } });
  out.statusSaved = !!status;
  return out;
}

/** Punto di ripresa per la stazione: fin dove il sito ha già i dati. */
export async function syncState(station: { id: number; stationId: string }) {
  const [last, total, meteors, hourly, noise] = await Promise.all([
    prisma.meteorEvent.findFirst({ where: { stationId: station.id }, orderBy: { eventId: "desc" }, select: { eventId: true, tsStart: true } }),
    prisma.meteorEvent.count({ where: { stationId: station.id } }),
    prisma.meteorEvent.count({ where: { stationId: station.id, cls: { in: [...METEOR_CLASSES] } } }),
    prisma.meteorHourly.findFirst({ where: { stationId: station.id }, orderBy: { hour: "desc" }, select: { hour: true } }),
    prisma.meteorSample.findFirst({ where: { stationId: station.id }, orderBy: { t: "desc" }, select: { t: true } }),
  ]);
  return {
    station: station.stationId, server_time: Date.now() / 1000,
    last_event_id: last?.eventId ?? 0, last_event_ts: last ? epoch(last.tsStart) : null,
    events_total: total, meteors_total: meteors,
    last_hourly: hourly ? epoch(hourly.hour) : null, last_noise_ts: noise ? epoch(noise.t) : null,
  };
}

// ───────── lettura per la dashboard ─────────
export const pickStation = async (id: string | null) =>
  prisma.meteorStation.findFirst({ where: { active: true, approved: true, ...(id ? { stationId: id } : {}) }, orderBy: { id: "asc" } });

const dayStart = (d = new Date()) => new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));

// Sciami principali: nome, mese, giorno del massimo e velocità geocentrica.
const SHOWERS: [string, number, number, number][] = [
  ["Quadrantidi", 1, 4, 41], ["Liridi", 4, 22, 49], ["η-Acquaridi", 5, 6, 66], ["Arietidi diurne", 6, 7, 38], ["δ-Acquaridi", 7, 30, 41],
  ["Perseidi", 8, 12, 59], ["Draconidi", 10, 8, 20], ["Orionidi", 10, 21, 66], ["Tauridi", 11, 5, 27], ["Leonidi", 11, 17, 71],
  ["Geminidi", 12, 14, 35], ["Ursidi", 12, 22, 33],
];
export function showers(now = new Date()) {
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const out: { name: string; peak: string; days_to_peak: number; velocity_kms: number }[] = [];
  for (const [name, m, d, v] of SHOWERS) {
    let best: { days: number; peak: number } | null = null;
    for (const y of [now.getUTCFullYear() - 1, now.getUTCFullYear(), now.getUTCFullYear() + 1]) {
      const peak = Date.UTC(y, m - 1, d), days = Math.round((peak - today) / 86400_000);
      if (!best || Math.abs(days) < Math.abs(best.days)) best = { days, peak };
    }
    if (best && best.days >= -5 && best.days <= 10) out.push({ name, peak: new Date(best.peak).toISOString().slice(0, 10), days_to_peak: best.days, velocity_kms: v });
  }
  return out.sort((a, b) => Math.abs(a.days_to_peak) - Math.abs(b.days_to_peak));
}

export async function summary(st: { id: number; stationId: string; name: string; location: string | null; status: unknown; statusAt: Date | null }) {
  const now = new Date(), t0 = dayStart(now), hourAgo = new Date(now.getTime() - 3600_000), week = new Date(now.getTime() - 7 * 86400_000);
  const [tot, today, hour, agg, med, byCls, byHourly] = await Promise.all([
    prisma.meteorEvent.count({ where: { stationId: st.id, cls: { in: [...METEOR_CLASSES] } } }),
    prisma.meteorEvent.count({ where: { stationId: st.id, cls: { in: [...METEOR_CLASSES] }, tsStart: { gte: t0 } } }),
    prisma.meteorEvent.count({ where: { stationId: st.id, cls: { in: [...METEOR_CLASSES] }, tsStart: { gte: hourAgo } } }),
    prisma.meteorEvent.aggregate({ where: { stationId: st.id, cls: { in: [...METEOR_CLASSES] }, tsStart: { gte: t0 } }, _max: { duration: true, diamMm: true }, _min: { mag: true } }),
    prisma.$queryRaw<{ m: number | null }[]>`SELECT percentile_cont(0.5) WITHIN GROUP (ORDER BY doppler_peak) AS m FROM meteor_events WHERE station_id=${st.id} AND cls IN (${METEORS}) AND ts_start >= ${week} AND doppler_peak IS NOT NULL`,
    prisma.meteorEvent.groupBy({ by: ["cls"], where: { stationId: st.id, tsStart: { gte: t0 } }, _count: { _all: true } }),
    prisma.meteorHourly.groupBy({ by: ["cls"], where: { stationId: st.id, hour: { gte: t0 } }, _sum: { n: true } }),
  ]);
  const by: Record<string, number> = {};
  for (const r of byCls) by[r.cls] = r._count._all;
  for (const r of byHourly) by[r.cls] = r._sum.n ?? 0;
  const status = (st.status ?? {}) as Record<string, unknown>;
  const median = num(med[0]?.m), ppm = typeof status.ppm === "number" ? status.ppm : null;
  return {
    station: { id: st.stationId, name: st.name, location: st.location },
    total: tot, today, last_hour: hour, by_class_today: by,
    biggest_today_mm: agg._max.diamMm, brightest_today: agg._min.mag, longest_today: agg._max.duration,
    median_doppler_7d: median === null ? null : Math.round(median * 10) / 10,
    // correzione ppm che porterebbe a zero la deriva mediana (143,05 MHz → 1 Hz = 0,007 ppm)
    ppm_hint: median !== null && ppm !== null ? Math.round((ppm - median / 143.05) * 1000) / 1000 : null,
    showers: showers(now),
    status: { ...status, station: status.station ?? st.name, location: status.location ?? st.location ?? undefined },
    status_age: st.statusAt ? Math.round(((now.getTime() - st.statusAt.getTime()) / 1000) * 10) / 10 : null,
  };
}

export async function rate(stationId: number, hours: number) {
  const h = Math.max(1, Math.min(24 * 14, Math.round(hours) || 48));
  const start = Math.floor(Date.now() / 3600_000) * 3600 - (h - 1) * 3600, since = new Date(start * 1000);
  // come sul detector: solo le meteore (aerei, disturbi e portanti sono migliaia e coprirebbero tutto)
  const rows = await prisma.$queryRaw<{ t: Date; cls: string; n: bigint }[]>`
    SELECT date_trunc('hour', ts_start) AS t, cls, COUNT(*) AS n FROM meteor_events WHERE station_id=${stationId} AND cls IN (${METEORS}) AND ts_start >= ${since} GROUP BY 1, 2`;
  const counts: Record<string, number[]> = {};
  for (const r of rows) {
    const i = Math.round((epoch(r.t) - start) / 3600);
    if (i < 0 || i >= h) continue;
    (counts[r.cls] ??= new Array(h).fill(0))[i] += Number(r.n);
  }
  return { counts, hours: h, start };
}

// Finestre di attività degli sciami (giorni prima/dopo il massimo, valori IMO arrotondati).
const WINDOWS: Record<string, [number, number]> = {
  "Quadrantidi": [7, 8], "Liridi": [8, 8], "η-Acquaridi": [17, 22], "Arietidi diurne": [24, 17], "δ-Acquaridi": [18, 24], "Perseidi": [26, 12],
  "Draconidi": [2, 2], "Orionidi": [19, 17], "Tauridi": [20, 20], "Leonidi": [11, 13], "Geminidi": [10, 6], "Ursidi": [5, 4],
};
const iso = (ms: number) => new Date(ms).toISOString().slice(0, 10);
export function showerWindows(fromMs: number, toMs: number) {
  const out: { name: string; from: string; peak: string; to: string; velocity_kms: number }[] = [];
  const y0 = new Date(fromMs).getUTCFullYear(), y1 = new Date(toMs).getUTCFullYear();
  for (let y = y0 - 1; y <= y1 + 1; y++)
    for (const [name, m, d, v] of SHOWERS) {
      const [b, a] = WINDOWS[name] ?? [3, 3], peak = Date.UTC(y, m - 1, d);
      if (peak + a * 86400_000 < fromMs || peak - b * 86400_000 > toMs) continue;
      out.push({ name, from: iso(peak - b * 86400_000), peak: iso(peak), to: iso(peak + a * 86400_000), velocity_kms: v });
    }
  return out.sort((x, y) => x.peak.localeCompare(y.peak));
}

// Totali giornalieri (UTC) delle meteore, con gli sciami attivi nel periodo.
export async function daily(stationId: number, days: number) {
  const n = Math.max(7, Math.min(400, Math.round(days) || 30));
  const first = dayStart(new Date(Date.now() - (n - 1) * 86400_000));
  const rows = await prisma.$queryRaw<{ t: Date; cls: string; c: bigint }[]>`
    SELECT date_trunc('day', ts_start) AS t, cls, COUNT(*) AS c FROM meteor_events WHERE station_id=${stationId} AND cls IN (${METEORS}) AND ts_start >= ${first} GROUP BY 1, 2`;
  const counts: Record<string, number[]> = {};
  for (const r of rows) {
    const i = Math.round((r.t.getTime() - first.getTime()) / 86400_000);
    if (i >= 0 && i < n) (counts[r.cls] ??= new Array(n).fill(0))[i] += Number(r.c);
  }
  const last = first.getTime() + (n - 1) * 86400_000;
  return { start: first.getTime() / 1000, days: n, counts, showers: showerWindows(first.getTime(), last) };
}

export async function heatmap(stationId: number, days: number) {
  const n = Math.max(1, Math.min(400, Math.round(days) || 31));
  const first = dayStart(new Date(Date.now() - (n - 1) * 86400_000));
  const rows = await prisma.$queryRaw<{ t: Date; c: bigint }[]>`
    SELECT date_trunc('hour', ts_start) AS t, COUNT(*) AS c FROM meteor_events WHERE station_id=${stationId} AND cls IN (${METEORS}) AND ts_start >= ${first} GROUP BY 1`;
  const matrix = Array.from({ length: n }, () => new Array(24).fill(0));
  for (const r of rows) {
    const d = Math.floor((r.t.getTime() - first.getTime()) / 86400_000);
    if (d >= 0 && d < n) matrix[d][r.t.getUTCHours()] += Number(r.c);
  }
  const labels = matrix.map((_, i) => { const d = new Date(first.getTime() + i * 86400_000); return `${String(d.getUTCDate()).padStart(2, "0")}/${String(d.getUTCMonth() + 1).padStart(2, "0")}`; });
  return { labels, matrix };
}

function hist(values: (number | null)[], lo: number, step: number, bins: number, map: (v: number) => number = (v) => v) {
  const counts = new Array(bins).fill(0);
  for (const raw of values) {
    if (raw === null) continue;
    const v = map(raw);
    if (!Number.isFinite(v)) continue;
    counts[Math.max(0, Math.min(bins - 1, Math.floor((v - lo) / step + 1e-9)))]++; // fuori scala: nel primo/ultimo intervallo
  }
  return { counts, edges: Array.from({ length: bins + 1 }, (_, i) => Math.round((lo + i * step) * 1000) / 1000) };
}

export async function stats(stationId: number, days: number) {
  const d = Math.max(1, Math.min(400, Math.round(days) || 30)), since = new Date(Date.now() - d * 86400_000);
  const ev = await prisma.meteorEvent.findMany({
    where: { stationId, cls: { in: [...METEOR_CLASSES] }, tsStart: { gte: since } },
    select: { dopplerPeak: true, diamMm: true, duration: true, mag: true, peakSnr: true },
  });
  const pos = (v: number) => (v > 0 ? Math.log10(v) : NaN);
  // il rumore: al massimo ~1500 punti, mediando in intervalli di tempo uguali (sul periodo coperto davvero dai dati)
  const first = await prisma.meteorSample.findFirst({ where: { stationId, t: { gte: since } }, orderBy: { t: "asc" }, select: { t: true } });
  const bucket = Math.max(60, Math.ceil((first ? (Date.now() - first.t.getTime()) / 1000 : 0) / 1500));
  const noise = await prisma.$queryRaw<{ t: number; db: number }[]>`
    SELECT (floor(extract(epoch FROM t) / ${bucket}) * ${bucket})::float8 AS t, AVG(noise_db)::float8 AS db FROM meteor_samples WHERE station_id=${stationId} AND t >= ${since} GROUP BY 1 ORDER BY 1`;
  return {
    n: ev.length,
    doppler: hist(ev.map((e) => e.dopplerPeak), -300, 10, 60),
    log_diam: hist(ev.map((e) => e.diamMm), -1, 0.1, 25, pos),
    log_duration: hist(ev.map((e) => e.duration), -1.5, 0.1, 35, pos),
    mag: hist(ev.map((e) => e.mag), -4, 0.5, 24),
    snr: hist(ev.map((e) => e.peakSnr), 5, 1, 45),
    noise: noise.map((r) => [r.t, Math.round(r.db * 100) / 100] as [number, number]),
  };
}

// ───────── elenco eventi ─────────
const SORT: Record<string, Prisma.MeteorEventOrderByWithRelationInput[]> = {
  recent: [{ tsStart: "desc" }], longest: [{ duration: { sort: "desc", nulls: "last" } }], brightest: [{ mag: { sort: "asc", nulls: "last" } }],
  strongest: [{ peakSnr: { sort: "desc", nulls: "last" } }], biggest: [{ diamMm: { sort: "desc", nulls: "last" } }],
};
const LIST_SELECT = {
  id: true, cls: true, tsStart: true, duration: true, peakSnr: true, dopplerPeak: true, dopplerDrift: true, tau: true, decayR2: true,
  fading: true, mag: true, massG: true, diamMm: true,
} as const;
type ListRow = Prisma.MeteorEventGetPayload<{ select: typeof LIST_SELECT }>;
const listItem = (e: ListRow) => ({
  id: e.id, class: e.cls, ts_start: epoch(e.tsStart), duration: e.duration, peak_snr: e.peakSnr, doppler_peak: e.dopplerPeak,
  doppler_drift: e.dopplerDrift, tau: e.tau, decay_r2: e.decayR2, fading: e.fading, mag: e.mag, mass_g: e.massG, diam_mm: e.diamMm,
});

export async function events(stationId: number, p: { cls: string; sort: string; days: number; limit: number }) {
  const where: Prisma.MeteorEventWhereInput = { stationId, tsStart: { gte: new Date(Date.now() - Math.min(p.days, 3650) * 86400_000) } };
  if (p.cls === "meteors") where.cls = { in: [...METEOR_CLASSES] };
  else if (p.cls !== "all") where.cls = (EVENT_CLASSES as readonly string[]).includes(p.cls) ? p.cls : "-";
  const rows = await prisma.meteorEvent.findMany({ where, orderBy: SORT[p.sort] ?? SORT.recent, take: Math.max(1, Math.min(500, p.limit)), select: LIST_SELECT });
  return rows.map(listItem);
}

/** Un evento completo, con i campi del detector (curva di luce e waterfall compresi). */
export async function eventDetail(stationId: number, id: number) {
  const e = await prisma.meteorEvent.findFirst({ where: { id, stationId } });
  if (!e) return null;
  return {
    id: e.id, class: e.cls, ts_start: epoch(e.tsStart), duration: e.duration, peak_snr: e.peakSnr, energy: e.energy, doppler_peak: e.dopplerPeak,
    doppler_drift: e.dopplerDrift, doppler_span: e.dopplerSpan, width: e.width, rise: e.rise, tau: e.tau, plateau: e.plateau, decay_r2: e.decayR2,
    fading: e.fading, q: e.q, mag: e.mag, mass_g: e.massG, diam_mm: e.diamMm, v_assumed: e.vAssumed, shower: e.shower,
    ts_peak: epoch(e.tsStart), ...((e.detail as Record<string, unknown> | null) ?? {}),
  };
}

export async function exportCsv(stationId: number, days: number) {
  const rows = await prisma.meteorEvent.findMany({ where: { stationId, tsStart: { gte: new Date(Date.now() - Math.min(days, 3650) * 86400_000) } }, orderBy: { tsStart: "asc" } });
  const head = "utc,id,ts_start,duration,peak_snr,energy,doppler_peak,doppler_drift,doppler_span,width,rise,tau,plateau,fading,decay_r2,class,q,mag,mass_g,diam_mm,v_assumed,shower";
  const c = (v: unknown) => (v === null || v === undefined ? "" : String(v));
  return [head, ...rows.map((e) => [e.tsStart.toISOString(), e.eventId, epoch(e.tsStart), e.duration, e.peakSnr, e.energy, e.dopplerPeak, e.dopplerDrift, e.dopplerSpan, e.width, e.rise, e.tau, e.plateau, e.fading, e.decayR2, e.cls, e.q, e.mag, e.massG, e.diamMm, e.vAssumed, e.shower].map(c).join(","))].join("\n") + "\n";
}

export { COUNT_CLASSES };
