import type { Metadata } from "next";
import { MyStations, type MyStation } from "../../stations";
import { requireMe } from "../me";
import { clsColor } from "../../../dashboard/charts";
import { stationStatus } from "@/lib/rfi";
import { prisma } from "@/lib/db";
import { wikiUrl } from "@/lib/i18n";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Le mie stazioni · My stations", robots: { index: false, follow: false } };

export default async function Stations() {
  const { user, lang } = await requireMe();
  const mine = await prisma.rfiStation.findMany({ where: { ownerId: user.id }, orderBy: { createdAt: "asc" } });
  const fmt = (d: Date) => d.toLocaleString(lang === "en" ? "en-GB" : "it-IT", { dateStyle: "short", timeStyle: "short", timeZone: "Europe/Rome" });
  const stations: MyStation[] = await Promise.all(mine.map(async (s) => {
    const st = await stationStatus(s).catch(() => null), l = st?.latest;
    return {
      id: s.id, name: s.name, stationId: s.stationId, approved: s.approved, reachable: !!st?.reachable, seen: s.lastSeenAt ? fmt(s.lastSeenAt) : "",
      latest: l ? { cls: l.qualityClass, q: l.qualityIndex, band: l.occupancyProtectedPct, hi: l.occupancyHiWindowPct, noise: l.noiseRiseDb, when: fmt(l.periodEnd ?? l.periodStart) } : null,
      clsColor: clsColor(l?.qualityClass ?? null),
    };
  }));
  return <MyStations lang={lang} stations={stations} wiki={`${wikiUrl}/sentinel`} />;
}
