import { heatmap } from "@/lib/meteor";
import { dashStation, intParam, json } from "@/lib/meteor-access";

export const dynamic = "force-dynamic";
export async function GET(req: Request) {
  const s = await dashStation(req);
  return s.res ?? json(await heatmap(s.st!.id, intParam(new URL(req.url), "days", 31)), 200, { "Cache-Control": "private, max-age=120" });
}
