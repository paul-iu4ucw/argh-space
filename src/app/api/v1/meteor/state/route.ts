import { stationByKey, syncState } from "@/lib/meteor";
import { json } from "@/lib/meteor-access";

export const dynamic = "force-dynamic";

// Punto di ripresa per la stazione: l'ultimo evento già ricevuto, i totali e l'ultimo conteggio orario. Serve a decidere cosa inviare.
export async function GET(req: Request) {
  const key = /^Bearer\s+(\S+)$/i.exec(req.headers.get("authorization") ?? "")?.[1];
  const station = key ? await stationByKey(key) : null;
  if (!station || !station.active) return json({ error: "unauthorized" }, 401);
  return json(await syncState(station));
}
