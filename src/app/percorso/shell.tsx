import { redirect } from "next/navigation";
import { Logo } from "../logo";
import { PublicNav } from "../public-nav";
import { getContent } from "@/lib/i18n";
import { currentUser } from "@/lib/user-auth";
import { prisma } from "@/lib/db";

export async function PathShell({ children }: { children: React.ReactNode }) {
  const { t } = await getContent();
  return (
    <>
      <header className="nav">
        <a href="/" className="brand"><Logo size={48} /><span>{t.site.name}</span></a>
        <PublicNav />
      </header>
      <main className="crs" lang="it">{children}</main>
    </>
  );
}

/** Utente collegato con il livello scelto; altrimenti login o scelta del livello. */
export async function requireLearner() {
  const user = await currentUser();
  if (!user) redirect("/account/login?next=/percorso");
  const profile = await prisma.courseProfile.findUnique({ where: { userId: user.id } });
  if (!profile) redirect("/percorso");
  return { user, level: profile.level };
}
