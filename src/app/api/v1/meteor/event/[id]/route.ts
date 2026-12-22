import { eventDetail } from "@/lib/meteor";
import { dashStation, json } from "@/lib/meteor-access";

export const dynamic = "force-dynamic";
export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const s = await dashStation(req);
  if (s.res) return s.res;
  const id = Number((await ctx.params).id);
  const e = Number.isInteger(id) && id > 0 ? await eventDetail(s.st!.id, id) : null;
  return e ? json(e, 200, { "Cache-Control": "private, max-age=3600" }) : json({ error: "not found" }, 404);
}
