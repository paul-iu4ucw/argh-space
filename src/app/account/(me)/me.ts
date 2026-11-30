import { cache } from "react";
import { redirect } from "next/navigation";
import { currentUser } from "@/lib/user-auth";
import { prisma } from "@/lib/db";
import { getLang } from "@/lib/i18n";

/**
 * Utente collegato con i dati del profilo, oppure rimanda al login.
 * Va chiamata in ogni pagina e non solo nel layout: passando da una sezione all'altra il layout non viene ricalcolato.
 */
export const requireMe = cache(async () => {
  const u = await currentUser();
  if (!u) redirect("/account/login");
  const [user, lang] = await Promise.all([
    prisma.user.findUniqueOrThrow({ where: { id: u.id }, select: { id: true, name: true, email: true, createdAt: true, totpEnabled: true, role: true, institute: true, callsign: true, club: true, country: true, locale: true, newEmail: true, newEmailExpires: true } }),
    getLang(),
  ]);
  return { user, lang };
});
