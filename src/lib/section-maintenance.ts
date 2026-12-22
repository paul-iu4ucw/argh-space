// Manutenzione di singole pagine della dashboard (Gestione > Impostazioni). Il sito intero ha la sua, in maintenance.ts.
import { cache } from "react";
import { prisma } from "./db";

export const SECTIONS_KEY = "maintenance_sections";
export const DASH_SECTIONS = [
  { id: "radiotelescopio", name: "Radiotelescopio" },
  { id: "interferenze", name: "Interferenze RF" },
  { id: "meteors", name: "Meteors" },
  { id: "preferenze", name: "Preferenze" },
] as const;
export type DashSection = (typeof DASH_SECTIONS)[number]["id"];
const known = (v: string): v is DashSection => DASH_SECTIONS.some((s) => s.id === v);

/** Le sezioni chiuse. Se il database non risponde restano tutte aperte. */
export const closedSections = cache(async (): Promise<DashSection[]> => {
  try { return ((await prisma.setting.findUnique({ where: { key: SECTIONS_KEY } }))?.value ?? "").split(",").filter(known); }
  catch { return []; }
});
