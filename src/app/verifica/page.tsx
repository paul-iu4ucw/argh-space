import type { Metadata } from "next";
import { BadgeCheck, BadgeX, ShieldCheck } from "lucide-react";
import { Logo } from "../logo";
import { PublicNav } from "../public-nav";
import { prisma } from "@/lib/db";
import { getContent } from "@/lib/i18n";
import { certificateHash, certificateNumber } from "@/lib/certificate-hash";
import { levelName } from "@/lib/course-rules";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Verifica un attestato", description: "Controlla l'autenticità di un attestato A.R.G.H. con il suo codice SHA-256.", robots: { index: false } };

const T = {
  it: { eyebrow: "Autenticità", title: "Verifica un attestato", lead: "Incolla il codice SHA-256 stampato in fondo all'attestato.", label: "Codice SHA-256", go: "Verifica", ok: "Attestato autentico", check: "Controlla che nome, livello e data coincidano con quelli scritti sull'attestato che hai in mano.", name: "Rilasciato a", level: "Livello", date: "Data di rilascio", num: "Numero", topics: "Argomenti superati", ko: "Nessun attestato con questo codice", koText: "Il codice è sbagliato o incompleto, oppure l'attestato non esiste più (per esempio perché l'account è stato eliminato).", format: "Il codice è lungo 64 caratteri, cifre e lettere da a ad f." },
  en: { eyebrow: "Authenticity", title: "Verify a certificate", lead: "Paste the SHA-256 code printed at the bottom of the certificate.", label: "SHA-256 code", go: "Verify", ok: "Genuine certificate", check: "Check that name, level and date match those written on the certificate you are holding.", name: "Issued to", level: "Level", date: "Issue date", num: "Number", topics: "Topics passed", ko: "No certificate has this code", koText: "The code is wrong or incomplete, or the certificate no longer exists (for example because the account was deleted).", format: "The code is 64 characters long, digits and letters a to f." },
} as const;

export default async function Verify({ searchParams }: { searchParams: Promise<{ sha?: string | string[] }> }) {
  const { lang, t } = await getContent();
  const X = T[lang === "en" ? "en" : "it"];
  const raw = (await searchParams).sha;
  const sha = String((Array.isArray(raw) ? raw[0] : raw) ?? "").replace(/\s+/g, "").toLowerCase();
  const valid = /^[0-9a-f]{64}$/.test(sha);
  // il codice non è salvato: si ricalcola per ogni attestato (sono pochi)
  const cert = valid
    ? (await prisma.courseCertificate.findMany({ select: { id: true, name: true, level: true, topics: true, issuedAt: true } })).find((c) => certificateHash(c) === sha)
    : undefined;
  return (
    <>
      <header className="nav">
        <a href="/" className="brand"><Logo size={48} /><span>{t.site.name}</span></a>
        <PublicNav />
      </header>
      <main className="crs">
        <div className="crs-head"><p className="crs-eyebrow"><ShieldCheck size={15} /> {X.eyebrow}</p><h1>{X.title}</h1><p>{X.lead}</p></div>
        <form method="get" className="crs-card crs-start">
          <label className="keyf"><span>{X.label}</span><input name="sha" required defaultValue={sha} spellCheck={false} autoComplete="off" /></label>
          <button className="btn">{X.go}</button>
        </form>
        {sha && !valid && <p className="flash err" role="alert">{X.format}</p>}
        {valid && !cert && (
          <section className="crs-card cert-result ko" role="status"><h2><BadgeX size={24} /> {X.ko}</h2><p>{X.koText}</p></section>
        )}
        {cert && (
          <section className="crs-card cert-result ok" role="status">
            <h2><BadgeCheck size={24} /> {X.ok}</h2>
            <dl>
              <dt>{X.name}</dt><dd>{cert.name}</dd>
              <dt>{X.level}</dt><dd>{levelName(cert.level)}</dd>
              <dt>{X.date}</dt><dd>{cert.issuedAt.toLocaleDateString(lang === "en" ? "en-GB" : "it-IT", { dateStyle: "long", timeZone: "Europe/Rome" })}</dd>
              <dt>{X.num}</dt><dd>{certificateNumber(cert.id)}</dd>
              <dt>{X.topics}</dt><dd>{cert.topics.join(", ")}</dd>
            </dl>
            <p className="meta">{X.check}</p>
          </section>
        )}
      </main>
    </>
  );
}
