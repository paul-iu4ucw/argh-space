// Percorso di radioastronomia acceso o spento (Gestione > Impostazioni). Da spento sparisce da menu e sitemap.
import { cache } from "react";
import { redirect } from "next/navigation";
import { isAdmin } from "./auth";
import { prisma } from "./db";

export const COURSE_KEY = "course_enabled";

/** Acceso se non è stato spento apposta; se il database non risponde resta acceso. */
export const courseEnabled = cache(async () => {
  try { return (await prisma.setting.findUnique({ where: { key: COURSE_KEY } }))?.value !== "0"; }
  catch { return true; }
});

/** Da spento i visitatori tornano alla home; l'amministratore collegato continua a vederlo per prepararlo. */
export async function requireCourse() {
  if (!(await courseEnabled()) && !(await isAdmin().catch(() => false))) redirect("/");
}
