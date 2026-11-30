import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowDown, ArrowUp, Award, GraduationCap, Plus } from "lucide-react";
import { isAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { certificateOn } from "@/lib/course";
import { createTopic, moveTopic, toggleCertificate } from "@/lib/course-admin-actions";
import { LEVELS, POOL_ADVISED } from "@/lib/course-rules";

export const dynamic = "force-dynamic";

export default async function AdminCourse() {
  if (!(await isAdmin())) redirect("/admin/login");
  const [topics, slides, questions, certOn, learners, certs] = await Promise.all([
    prisma.courseTopic.findMany({ orderBy: [{ position: "asc" }, { id: "asc" }] }),
    prisma.courseSlide.groupBy({ by: ["topicId", "level"], _count: true }),
    prisma.courseQuestion.groupBy({ by: ["topicId", "level"], where: { active: true }, _count: true }),
    certificateOn(), prisma.courseProfile.count(), prisma.courseCertificate.count(),
  ]);
  const count = (g: typeof slides, t: number, l: number) => g.find((x) => x.topicId === t && x.level === l)?._count ?? 0;
  return (
    <div className="adm">
      <div className="ahead"><div><h1>Percorso</h1><p className="meta">Argomenti, slide e quiz del percorso di radioastronomia. Ogni livello ha le sue slide e le sue domande: consigliate almeno {POOL_ADVISED} domande attive, il quiz ne estrae 10.</p></div></div>
      <div className="astats"><div><b>{learners}</b><span>iscritti al percorso</span></div><div><b>{certs}</b><span>attestati rilasciati</span></div></div>

      <section className="acard">
        <div className="ahd"><Award size={20} className="pi" /><div className="at"><h2>Attestato</h2><span className="meta">{certOn ? "Attivo: chi supera tutti gli argomenti pubblicati del suo livello può richiederlo." : "Spento: attivalo quando il percorso è completo, altrimenti basterebbe superare i soli argomenti già pronti."}</span></div>
          <form action={toggleCertificate}><button className={`btn small ${certOn ? "ghost" : ""}`}>{certOn ? "Disattiva" : "Attiva"}</button></form></div>
      </section>

      <form action={createTopic} className="inline">
        <input name="title" placeholder="Titolo del nuovo argomento" required maxLength={120} style={{ flex: 1, minWidth: 220 }} />
        <button className="btn"><Plus size={16} /> Aggiungi argomento</button>
      </form>
      <section className="acard">
        <div className="arows">
          {topics.length === 0 && <p className="meta apad">Nessun argomento. Per caricare quelli di partenza: <code>npm run seed:course</code>.</p>}
          {topics.map((t, i) => (
            <div key={t.id} className="arow">
              <GraduationCap size={17} className="fi" />
              <Link className="pt" href={`/admin/percorso/${t.id}`}>
                <b>{i + 1}. {t.title}</b>
                <span>{LEVELS.map((l) => `${l.short}: ${count(slides, t.id, l.n)} slide, ${count(questions, t.id, l.n)} domande`).join(" · ")}</span>
              </Link>
              <span className={`badge ${t.published ? "ok" : "draft"}`}>{t.published ? "Pubblicato" : "Bozza"}</span>
              <div className="acts">
                {[[-1, ArrowUp, "Sposta su"], [1, ArrowDown, "Sposta giù"]].map(([dir, I, label]) => {
                  const Ico = I as typeof ArrowUp;
                  return <form key={dir as number} action={moveTopic}><input type="hidden" name="id" value={t.id} /><input type="hidden" name="dir" value={dir as number} /><button className="ibtn" title={label as string} aria-label={label as string} disabled={dir === -1 ? i === 0 : i === topics.length - 1}><Ico size={16} /></button></form>;
                })}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
