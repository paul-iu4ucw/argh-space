import { exportCsv } from "@/lib/meteor";
import { dashStation, intParam } from "@/lib/meteor-access";

export const dynamic = "force-dynamic";
export async function GET(req: Request) {
  const s = await dashStation(req);
  if (s.res) return s.res;
  const csv = await exportCsv(s.st!.id, intParam(new URL(req.url), "days", 365));
  return new Response(csv, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="meteor-${s.st!.stationId}.csv"`, "Cache-Control": "no-store" } });
}
