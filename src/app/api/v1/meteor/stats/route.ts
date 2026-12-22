import { stats } from "@/lib/meteor";
import { dashStation, intParam, json } from "@/lib/meteor-access";

export const dynamic = "force-dynamic";
export async function GET(req: Request) {
  const s = await dashStation(req);
  return s.res ?? json(await stats(s.st!.id, intParam(new URL(req.url), "days", 30)), 200, { "Cache-Control": "private, max-age=120" });
}
