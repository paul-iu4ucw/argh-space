import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Award, Download } from "lucide-react";
import { PathShell, requireLearner } from "../shell";
import { prisma } from "@/lib/db";
import { certificateEligible, certificateOn, courseState } from "@/lib/course";
import { issueCertificate } from "@/lib/course-actions";
import { levelName } from "@/lib/course-rules";

export const dynamic = "force-dynamic";
export const metadata = { title: "Attestato", robots: { index: false } };

export default async function Certificate({ searchParams }: { searchParams: Promise<{ err?: string }> }) {
  const { user, level } = await requireLearner();
  const certs = await prisma.courseCertificate.findMany({ where: { userId: user.id }, orderBy: { level: "asc" } });
  const current = certs.some((c) => c.level === level);
  const eligible = !current && certificateEligible(await certificateOn(), await courseState(user.id, level));
  if (!certs.length && !eligible) redirect("/percorso");
  const err = (await searchParams).err === "nome";
  return (
    <PathShell>
      <p><Link href="/percorso" className="crs-back"><ArrowLeft size={15} /> Torna al percorso</Link></p>
      <div className="crs-head"><p className="crs-eyebrow"><Award size={15} /> Attestato</p><h1>Il tuo attestato</h1></div>
      {certs.map((c) => (
        <section key={c.id} className="crs-card crs-cert">
          <Award size={34} />
          <div><h2>{c.name}</h2><p className="meta">Livello {levelName(c.level)} · rilasciato il {c.issuedAt.toLocaleDateString("it-IT", { timeZone: "Europe/Rome" })}</p></div>
          <a className="btn" href={`/percorso/attestato/pdf?level=${c.level}`}><Download size={16} /> Scarica PDF</a>
        </section>
      ))}
      {eligible && (
        <form action={issueCertificate} className="crs-card crs-start">
          <h2>Complimenti, hai completato il livello {levelName(level)}!</h2>
          <p className="meta">Scrivi nome e cognome come devono comparire. Controlla bene: dopo il rilascio non si possono cambiare.</p>
          {err && <p className="flash err" role="alert">Usa solo lettere, spazi e apostrofi (da 3 a 60 caratteri).</p>}
          <label className="keyf"><span>Nome e cognome</span><input name="name" required minLength={3} maxLength={60} defaultValue={user.name} /></label>
          <button className="btn"><Award size={16} /> Rilascia l&apos;attestato</button>
        </form>
      )}
    </PathShell>
  );
}
