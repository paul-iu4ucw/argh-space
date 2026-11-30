import type { Metadata } from "next";
import Link from "next/link";
import { Award, Check, ChevronRight, Lock, Telescope } from "lucide-react";
import { PathShell } from "./shell";
import { currentUser } from "@/lib/user-auth";
import { prisma } from "@/lib/db";
import { certificateEligible, certificateOn, courseState } from "@/lib/course";
import { saveCourseProfile, setCourseLevel } from "@/lib/course-actions";
import { CONSENT_AGE, LEVELS, SCHOOLS, levelName, passMark, QUIZ_SIZE } from "@/lib/course-rules";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Percorso di radioastronomia",
  description: "Impara come funziona la radioastronomia passo dopo passo, con slide adatte al tuo livello, quiz e attestato finale.",
  alternates: { canonical: "/percorso" },
};
const ERR: Record<string, string> = {
  dati: "Indica un'età valida (da 5 anni) e la scuola.",
  consenso: `Sotto i ${CONSENT_AGE} anni serve la conferma di un genitore o di un insegnante.`,
};

export default async function Percorso({ searchParams }: { searchParams: Promise<{ err?: string }> }) {
  const user = await currentUser(), err = ERR[(await searchParams).err ?? ""];
  const intro = (
    <div className="crs-head">
      <p className="crs-eyebrow"><Telescope size={15} /> Percorso guidato</p>
      <h1>Come funziona la radioastronomia</h1>
      <p>Un argomento alla volta: leggi le slide, rispondi a {QUIZ_SIZE} domande e con almeno {passMark(QUIZ_SIZE)} risposte giuste passi al successivo.</p>
    </div>
  );
  if (!user) {
    return (
      <PathShell>
        {intro}
        <div className="crs-card crs-center">
          <p>Il percorso è riservato agli utenti registrati: così i tuoi progressi restano salvati.</p>
          <div className="crs-acts"><Link className="btn" href="/account/login?next=/percorso">Accedi</Link><Link className="btn ghost" href="/account/register?next=/percorso">Registrati</Link></div>
        </div>
      </PathShell>
    );
  }
  const profile = await prisma.courseProfile.findUnique({ where: { userId: user.id } });
  if (!profile) {
    return (
      <PathShell>
        {intro}
        <form action={saveCourseProfile} className="crs-card crs-start">
          <h2>Prima di cominciare</h2>
          <p className="meta">Due domande per scegliere spiegazioni adatte a te. L&apos;età non viene salvata.</p>
          {err && <p className="flash err" role="alert">{err}</p>}
          <label className="keyf"><span>Quanti anni hai?</span><input name="age" type="number" min={5} max={110} required inputMode="numeric" /></label>
          <label className="keyf"><span>Che scuola frequenti?</span>
            <select name="school" required defaultValue=""><option value="" disabled>Scegli…</option>{SCHOOLS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
          </label>
          <label className="crs-consent"><input type="checkbox" name="consent" value="1" /><span>Se hai meno di {CONSENT_AGE} anni: un genitore o un insegnante sa che stai usando il percorso ed è d&apos;accordo.</span></label>
          <button className="btn">Inizia il percorso <ChevronRight size={16} /></button>
        </form>
      </PathShell>
    );
  }

  const level = profile.level;
  const [topics, certOn, cert] = await Promise.all([
    courseState(user.id, level), certificateOn(),
    prisma.courseCertificate.findUnique({ where: { userId_level: { userId: user.id, level } } }),
  ]);
  const ready = topics.filter((t) => t.ready), done = ready.filter((t) => t.passed).length;
  const eligible = certificateEligible(certOn, topics);
  return (
    <PathShell>
      {intro}
      <section className="crs-card crs-bar">
        <div className="crs-progress">
          <p><b>{done}</b> di {ready.length} argomenti superati · livello <b>{levelName(level)}</b></p>
          <div className="crs-meter" role="progressbar" aria-valuemin={0} aria-valuemax={ready.length} aria-valuenow={done}><i style={{ width: `${ready.length ? (done / ready.length) * 100 : 0}%` }} /></div>
        </div>
        <form action={setCourseLevel} className="crs-level">
          <label><span className="meta">Cambia livello</span><select name="level" defaultValue={level}>{LEVELS.map((l) => <option key={l.n} value={l.n}>{l.name}</option>)}</select></label>
          <button className="btn small ghost">Applica</button>
        </form>
      </section>

      <ol className="crs-list">
        {topics.map((t) => {
          const body = (
            <>
              <span className="crs-num">{t.passed ? <Check size={20} /> : t.unlocked ? t.number : <Lock size={17} />}</span>
              <span className="crs-info"><b>{t.title}</b><small>{t.summary}</small></span>
              <span className="crs-state">
                {!t.ready ? "In preparazione" : t.passed ? "Superato" : t.unlocked ? "Disponibile" : "Bloccato"}
                {t.best && <small>miglior risultato {t.best.score}/{t.best.total}</small>}
              </span>
            </>
          );
          const cls = `crs-topic ${t.passed ? "done" : t.unlocked ? "open" : "locked"}`;
          return <li key={t.id}>{t.unlocked || t.passed ? <Link className={cls} href={`/percorso/${t.slug}`}>{body}<ChevronRight size={18} /></Link> : <div className={cls}>{body}</div>}</li>;
        })}
      </ol>
      {topics.length === 0 && <p className="crs-card crs-center">Il percorso è in preparazione: torna presto.</p>}

      <section className="crs-card crs-cert">
        <Award size={34} />
        <div>
          <h2>Attestato finale</h2>
          <p className="meta">{cert ? "Il tuo attestato è pronto." : eligible ? "Hai superato tutti gli argomenti: puoi richiedere l'attestato." : certOn ? "Supera tutti gli argomenti per ottenere l'attestato con il tuo nome." : "Sarà disponibile quando il percorso sarà completo."}</p>
        </div>
        {(cert || eligible) && <Link className="btn" href="/percorso/attestato">{cert ? "Scarica" : "Richiedi"}</Link>}
      </section>
    </PathShell>
  );
}
