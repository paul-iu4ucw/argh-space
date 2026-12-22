import { summary } from "@/lib/meteor";
import { dashStation, json } from "@/lib/meteor-access";

export const dynamic = "force-dynamic";
export async function GET(req: Request) {
  const s = await dashStation(req);
  return s.res ?? json(await summary(s.st!), 200, { "Cache-Control": "private, max-age=3" });
}
