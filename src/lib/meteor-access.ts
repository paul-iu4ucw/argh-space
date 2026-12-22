import { NextResponse } from "next/server";
import { canSeeDashboard } from "./dash-access";
import { isAdmin } from "./auth";
import { closedSections } from "./section-maintenance";
import { pickStation } from "./meteor";

export const noStore = { "Cache-Control": "no-store" };
export const json = (body: unknown, status = 200, headers: Record<string, string> = noStore) => NextResponse.json(body, { status, headers });

/**
 * Regola di accesso dei dati per la dashboard: la stessa della pagina (pubblica, oppure solo utenti registrati e amministratore),
 * e con la sezione in manutenzione si fermano anche questi (l'invio dalla stazione continua).
 * Restituisce la stazione scelta (?station=… oppure la prima attiva e approvata), o la risposta d'errore.
 */
export async function dashStation(req: Request) {
  if ((await closedSections()).includes("meteors") && !(await isAdmin().catch(() => false))) return { res: json({ error: "maintenance" }, 503) };
  if (!(await canSeeDashboard())) return { res: json({ error: "unauthorized" }, 401) };
  const st = await pickStation(new URL(req.url).searchParams.get("station"));
  return st ? { st } : { res: json({ error: "no station" }, 404) };
}
export const intParam = (u: URL, k: string, d: number) => { const n = Number(u.searchParams.get(k)); return Number.isFinite(n) && n > 0 ? Math.round(n) : d; };
