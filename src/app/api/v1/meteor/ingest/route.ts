import { ingest, stationByKey } from "@/lib/meteor";
import { MAX_BODY } from "@/lib/meteor-validate";
import { json } from "@/lib/meteor-access";

export const dynamic = "force-dynamic";

// Riceve i dati della stazione Meteor (schema argh.meteor.batch/1): eventi, conteggi orari, rumore e stato del ricevitore.
// 200 salvato (gli elementi non validi sono elencati nella risposta) · 400 corpo non valido · 401 chiave errata · 413 troppo grande · 5xx errore del server.
export async function POST(req: Request) {
  const key = /^Bearer\s+(\S+)$/i.exec(req.headers.get("authorization") ?? "")?.[1];
  const station = key ? await stationByKey(key) : null;
  if (!station || !station.active) return json({ error: "unauthorized" }, 401);

  const text = await req.text();
  if (text.length > MAX_BODY) return json({ error: "payload troppo grande (massimo 8 MB)" }, 413);
  let body: unknown;
  try { body = JSON.parse(text); } catch { return json({ error: "JSON non valido" }, 400); }

  const r = await ingest(station, body);
  return "error" in r ? json(r, 400) : json(r);
}
