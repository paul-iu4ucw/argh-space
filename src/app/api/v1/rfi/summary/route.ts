import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { canSeeDashboard } from "@/lib/dash-access";
import { isAdmin } from "@/lib/auth";
import { closedSections } from "@/lib/section-maintenance";
import { publicPosition, stationStatus, stationSummary } from "@/lib/rfi";

export const dynamic = "force-dynamic";

// Dati per la dashboard, con la stessa regola di accesso della pagina /dashboard. Solo stazioni attive e approvate.
// Senza parametri: elenco delle stazioni con l'ultimo stato.
// Con ?station=argh-rfi-01&days=7 (o 30): stato, andamento, mappa oraria, segnali ricorrenti, finestre pulite e salute.
// La posizione è arrotondata (≈ 1 km).
export async function GET(req: Request) {
  // con le interferenze in manutenzione anche questi dati si fermano (l'invio dalle stazioni continua)
  if ((await closedSections()).includes("interferenze") && !(await isAdmin().catch(() => false))) return NextResponse.json({ error: "maintenance" }, { status: 503, headers: { "Cache-Control": "no-store" } });
  if (!(await canSeeDashboard())) return NextResponse.json({ error: "unauthorized" }, { status: 401, headers: { "Cache-Control": "no-store" } });
  const u = new URL(req.url), id = u.searchParams.get("station");
  const headers = { "Cache-Control": "private, max-age=60" };
  if (!id) {
    const list = await prisma.rfiStation.findMany({ where: { active: true, approved: true }, orderBy: { stationId: "asc" } });
    return NextResponse.json({ stations: await Promise.all(list.map(async (s) => ({ id: s.stationId, name: s.name, ...publicPosition(s), ...(await stationStatus(s)) }))) }, { headers });
  }
  const st = await prisma.rfiStation.findFirst({ where: { stationId: id, active: true, approved: true } });
  if (!st) return NextResponse.json({ error: "not found" }, { status: 404 });
  return NextResponse.json(await stationSummary(st, u.searchParams.get("days") === "30" ? 30 : 7), { headers });
}
