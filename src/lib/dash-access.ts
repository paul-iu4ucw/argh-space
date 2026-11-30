// Chi può vedere la dashboard: tutti, oppure solo utenti registrati e amministratore (Gestione > Impostazioni).
import { cache } from "react";
import { prisma } from "./db";
import { isAdmin } from "./auth";
import { currentUser } from "./user-auth";

export const DASH_PUBLIC_KEY = "dashboard_public";

/** Se il database non risponde resta riservata. */
export const isDashboardPublic = cache(async () => {
  try { return (await prisma.setting.findUnique({ where: { key: DASH_PUBLIC_KEY } }))?.value === "1"; }
  catch { return false; }
});

export async function canSeeDashboard() {
  return (await isDashboardPublic()) || !!(await currentUser().catch(() => null)) || (await isAdmin().catch(() => false));
}
