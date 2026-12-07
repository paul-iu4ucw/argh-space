// Registrazioni HI mostrate nella dashboard del radiotelescopio.
// Base: src/data/hi-mappe.json (incluso nel sito). In più, quelle aggiunte dall'admin (Gestione > Registrazioni),
// salvate nella tabella settings come "hi_session:<id>" con l'eventuale intervallo orario scelto. "hi_hidden" nasconde quelle di base.
import "server-only";
import base from "@/data/hi-mappe.json";
import { prisma } from "./db";

export const HI_REPO = "paul-iu4ucw/argh-hi-software";
export const HI_DIR = "mappe/dati";
const PREFIX = "hi_session:", HIDDEN = "hi_hidden";

export type HiProfile = { ora: string; l: number; b: number; ra: number; dec: number; ok: boolean; t: (number | null)[] };
export type HiSession = { id: string; sito: string; az: number; el: number; fascio: number; tsys: number; tsysMisurata: boolean; efficienza: number; correlazione: number; provvisoria?: boolean; v0: number; passo: number; profili: HiProfile[] };
export type HiData = { fonte: string; aggiornato: string; sessioni: HiSession[] };
type Stored = { session: HiSession; from: string | null; to: string | null; fetchedAt: string };

/** Legge un CSV di mappe/dati (stesso formato di scripts/aggiorna-mappa-hi.mjs). */
export function parseSession(text: string): HiSession {
  const meta: Record<string, string> = {}, lines: string[][] = [];
  for (const l of text.split(/\r?\n/)) {
    if (!l) continue;
    if (l.startsWith("#")) { const m = l.match(/^#\s*([^:]+):\s*(.*)$/); if (m) meta[m[1].trim()] = m[2].trim(); }
    else lines.push(l.split(","));
  }
  const [cols, ...rows] = lines;
  if (!cols || !meta.id) throw new Error("File non riconosciuto: manca l'intestazione");
  const vCols = cols.map((c, i) => [c, i] as const).filter(([c]) => /^v-?\d+$/.test(c)).map(([c, i]) => [Number(c.slice(1)), i] as const);
  const used = vCols.filter(([, i]) => rows.some((r) => r[i] !== ""));
  if (used.length < 2) throw new Error("Nessuna velocità misurata nel file");
  const at = (r: string[], name: string) => r[cols.indexOf(name)];
  return {
    id: meta.id, sito: meta.sito, az: Number(meta.azimut_gradi), el: Number(meta.elevazione_gradi), fascio: Number(meta.fascio_fwhm_gradi),
    tsys: Number(meta.tsys_k), tsysMisurata: !/non misurata/i.test(meta.tsys_origine ?? ""), efficienza: Number(meta.efficienza),
    correlazione: Number(meta.correlazione_hi4pi), v0: used[0][0], passo: used[1][0] - used[0][0],
    profili: rows.map((r) => ({
      ora: at(r, "ora_utc"), l: Number(at(r, "l_deg")), b: Number(at(r, "b_deg")), ra: Number(at(r, "ra_deg")), dec: Number(at(r, "dec_deg")),
      ok: at(r, "qualita") === "ok",
      t: used.map(([, i]) => (r[i] === "" ? null : Math.round(Number(r[i]) * 100) / 100)),
    })),
  };
}

const gh = { "User-Agent": "argh-space", Accept: "application/vnd.github+json" };

/** I file CSV nel repository, con id e orario di inizio ricavati dal nome (AAAAMMGG-HHMM, ora UTC). */
export async function repoFiles(): Promise<{ name: string; id: string; url: string }[]> {
  const r = await fetch(`https://api.github.com/repos/${HI_REPO}/contents/${HI_DIR}`, { headers: gh, cache: "no-store", signal: AbortSignal.timeout(10_000) });
  if (!r.ok) throw new Error(`GitHub ha risposto ${r.status}`);
  const list = (await r.json()) as { name: string; download_url: string }[];
  return list.filter((f) => f.name.endsWith(".csv")).sort((a, b) => a.name.localeCompare(b.name)).map((f) => ({ name: f.name, id: f.name.replace(/\.csv$/, ""), url: f.download_url }));
}

export async function fetchSession(url: string): Promise<HiSession> {
  const r = await fetch(url, { headers: gh, cache: "no-store", signal: AbortSignal.timeout(15_000) });
  if (!r.ok) throw new Error(`GitHub ha risposto ${r.status}`);
  return parseSession(await r.text());
}

/** Tiene solo i profili nell'intervallo (estremi inclusi); null = nessun limite. */
export function trim(s: HiSession, from: Date | null, to: Date | null): HiSession {
  const profili = s.profili.filter((p) => { const t = Date.parse(p.ora); return (!from || t >= +from) && (!to || t <= +to); });
  return { ...s, profili };
}

export async function storedEntries(): Promise<Map<string, Stored>> {
  const rows = await prisma.setting.findMany({ where: { key: { startsWith: PREFIX } } });
  const out = new Map<string, Stored>();
  for (const r of rows) { try { out.set(r.key.slice(PREFIX.length), JSON.parse(r.value) as Stored); } catch { /* voce rovinata: ignorata */ } }
  return out;
}
export async function hiddenIds(): Promise<string[]> {
  return ((await prisma.setting.findUnique({ where: { key: HIDDEN } }))?.value ?? "").split(",").filter(Boolean);
}
export async function saveEntry(id: string, e: Stored) {
  const value = JSON.stringify(e);
  await prisma.setting.upsert({ where: { key: PREFIX + id }, create: { key: PREFIX + id, value }, update: { value } });
  await setHidden((await hiddenIds()).filter((x) => x !== id));
}
export async function setHidden(ids: string[]) {
  const value = ids.join(",");
  await prisma.setting.upsert({ where: { key: HIDDEN }, create: { key: HIDDEN, value }, update: { value } });
}
export async function removeEntry(id: string) {
  await prisma.setting.deleteMany({ where: { key: PREFIX + id } });
  if (base.sessioni.some((s) => s.id === id)) await setHidden([...new Set([...(await hiddenIds()), id])]);
}

/** Dati per la dashboard: base + aggiunte, meno le nascoste, in ordine di data. Se il database non risponde, solo la base. */
export async function hiData(): Promise<HiData> {
  let stored = new Map<string, Stored>(), hidden: string[] = [];
  try { [stored, hidden] = await Promise.all([storedEntries(), hiddenIds()]); } catch { /* resta la base */ }
  const byId = new Map<string, HiSession>((base.sessioni as HiSession[]).map((s) => [s.id, s]));
  let updated = base.aggiornato;
  for (const [id, e] of stored) { byId.set(id, e.session); if (e.fetchedAt.slice(0, 10) > updated) updated = e.fetchedAt.slice(0, 10); }
  const sessioni = [...byId.values()].filter((s) => !hidden.includes(s.id) && s.profili.length > 0).sort((a, b) => a.profili[0].ora.localeCompare(b.profili[0].ora));
  return { fonte: base.fonte, aggiornato: updated, sessioni: sessioni.length ? sessioni : (base.sessioni as HiSession[]) };
}
