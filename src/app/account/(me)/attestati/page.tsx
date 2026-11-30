import type { Metadata } from "next";
import Link from "next/link";
import { Award, Download, ShieldCheck } from "lucide-react";
import { requireMe } from "../me";
import { prisma } from "@/lib/db";
import { courseEnabled } from "@/lib/course-access";
import { certificateHash, certificateNumber } from "@/lib/certificate-hash";
import { LEVELS, levelName } from "@/lib/course-rules";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "I miei attestati · My certificates", robots: { index: false, follow: false } };

const T = {
  it: { title: "Attestati", level: "Livello", issued: "rilasciato il", code: "Codice di verifica (SHA-256)", download: "Scarica PDF", verify: "Verifica", soon: "Presto in arrivo un nuovo percorso.", none: "Non hai ancora attestati.", go: "Vai al percorso", many: "C'è un attestato per ogni livello di difficoltà: completa un altro livello per ottenerne uno nuovo." },
  en: { title: "Certificates", level: "Level", issued: "issued on", code: "Verification code (SHA-256)", download: "Download PDF", verify: "Verify", soon: "A new course is coming soon.", none: "You have no certificates yet.", go: "Go to the course", many: "There is one certificate per difficulty level: complete another level to earn a new one." },
} as const;

export default async function Certificates() {
  const { user, lang } = await requireMe();
  const certs = await prisma.courseCertificate.findMany({ where: { userId: user.id }, orderBy: { level: "asc" } });
  const open = await courseEnabled(), X = T[lang];
  return (
    <div className="tfbox">
      <h3><Award size={18} /> {X.title}</h3>
      {!certs.length && (open
        ? <><p>{X.none}</p><Link className="btn" href="/percorso">{X.go}</Link></>
        : <p>{X.soon}</p>)}
      {certs.length > 0 && open && certs.length < LEVELS.length && <p className="meta">{X.many} <Link href="/percorso">{X.go}</Link></p>}
      {certs.map((c) => {
        const hash = certificateHash(c);
        return (
          <div key={c.id} className="cert-item">
            <p><b>{X.level}: {levelName(c.level)}</b></p>
            <p className="meta">{c.name} · {certificateNumber(c.id)} · {X.issued} {c.issuedAt.toLocaleDateString(lang === "en" ? "en-GB" : "it-IT", { timeZone: "Europe/Rome" })}</p>
            <p className="meta">{X.code}<code>{hash}</code></p>
            <div className="cert-acts">
              <a className="btn" href={`/percorso/attestato/pdf?level=${c.level}`}><Download size={16} /> {X.download}</a>
              <Link className="btn ghost" href={`/verifica?sha=${hash}`}><ShieldCheck size={16} /> {X.verify}</Link>
            </div>
          </div>
        );
      })}
    </div>
  );
}
