import { events } from "@/lib/meteor";
import { dashStation, intParam, json } from "@/lib/meteor-access";

export const dynamic = "force-dynamic";
export async function GET(req: Request) {
  const s = await dashStation(req);
  if (s.res) return s.res;
  const u = new URL(req.url);
  return json(await events(s.st!.id, { cls: u.searchParams.get("class") ?? "meteors", sort: u.searchParams.get("sort") ?? "recent", days: intParam(u, "days", 1), limit: intParam(u, "limit", 100) }), 200, { "Cache-Control": "private, max-age=5" });
}
