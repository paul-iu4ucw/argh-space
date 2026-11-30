import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { AlertTriangle, ArrowDown, ArrowUp, CheckCircle2, FileText, Plus, Save, Trash2 } from "lucide-react";
import { isAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { createSlide, deleteTopic, moveSlide, saveTopic } from "@/lib/course-admin-actions";
import { LEVELS, POOL_ADVISED, isLevel } from "@/lib/course-rules";
import { ConfirmButton } from "../../../confirm-button";
import { QuestionForm } from "./question-form";

export const dynamic = "force-dynamic";

export default async function AdminTopic({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ level?: string; saved?: string; err?: string }> }) {
  if (!(await isAdmin())) redirect("/admin/login");
  const id = Number((await params).id) || 0, q = await searchParams;
  const level = isLevel(Number(q.level)) ? Number(q.level) : 1;
  const t = await prisma.courseTopic.findUnique({ where: { id } });
  if (!t) notFound();
  const [slides, questions] = await Promise.all([
    prisma.courseSlide.findMany({ where: { topicId: id, level }, orderBy: [{ position: "asc" }, { id: "asc" }] }),
    prisma.courseQuestion.findMany({ where: { topicId: id, level }, orderBy: { id: "asc" } }),
  ]);
  const active = questions.filter((x) => x.active).length;
  return (
    <div className="adm">
      <nav className="crumbs"><Link href="/admin/percorso">Percorso</Link><span>/</span><b>{t.title}</b></nav>
      {q.saved && <p className="flash ok"><CheckCircle2 size={17} /> Modifiche salvate.</p>}
      {q.err && <p className="flash err"><AlertTriangle size={17} /> Domanda non salvata: servono il testo, almeno due risposte e il pallino su una risposta scritta.</p>}

      <form action={saveTopic} className="acard cq-topic">
        <input type="hidden" name="id" value={t.id} /><input type="hidden" name="level" value={level} />
        <label className="keyf"><span>Titolo</span><input name="title" required maxLength={120} defaultValue={t.title} /></label>
        <label className="keyf"><span>Descrizione breve</span><input name="summary" maxLength={300} defaultValue={t.summary} /></label>
        <label className="keyf"><span>Indirizzo (/percorso/…)</span><input name="slug" defaultValue={t.slug} /></label>
        <div className="cq-acts">
          <label className="switch"><input type="checkbox" name="published" defaultChecked={t.published} /><i /><span>Pubblicato</span></label>
          <button className="btn small"><Save size={14} /> Salva argomento</button>
          <ConfirmButton className="btn small danger" formAction={deleteTopic} formNoValidate message={`Eliminare "${t.title}" con slide, domande e risultati di tutti gli utenti? Non si può annullare.`}><Trash2 size={14} /> Elimina</ConfirmButton>
        </div>
      </form>

      <div className="cq-levels">{LEVELS.map((l) => <Link key={l.n} href={`/admin/percorso/${id}?level=${l.n}`} className={`btn small ${l.n === level ? "" : "ghost"}`}>{l.name}</Link>)}</div>

      <section className="acard">
        <div className="ahd"><FileText size={19} className="pi" /><div className="at"><h2>Slide ({slides.length})</h2><span className="meta">Apri una slide per scriverne il testo (con immagini).</span></div></div>
        <div className="arows">
          {slides.map((s, i) => (
            <div key={s.id} className="arow">
              <FileText size={15} className="fi" />
              <Link className="pt" href={`/admin/percorso/slide/${s.id}`}><b>{i + 1}. {s.title}</b>{!s.body && <span>senza testo</span>}</Link>
              <div className="acts">
                <form action={moveSlide}><input type="hidden" name="id" value={s.id} /><input type="hidden" name="dir" value={-1} /><button className="ibtn" aria-label="Sposta su" disabled={i === 0}><ArrowUp size={16} /></button></form>
                <form action={moveSlide}><input type="hidden" name="id" value={s.id} /><input type="hidden" name="dir" value={1} /><button className="ibtn" aria-label="Sposta giù" disabled={i === slides.length - 1}><ArrowDown size={16} /></button></form>
              </div>
            </div>
          ))}
        </div>
        <form action={createSlide} className="anew">
          <input type="hidden" name="topic" value={id} /><input type="hidden" name="level" value={level} />
          <input name="title" placeholder="Titolo della nuova slide" required maxLength={150} />
          <button className="btn small"><Plus size={14} /> Aggiungi slide</button>
        </form>
      </section>

      <h2>Domande ({active} attive)</h2>
      {active < POOL_ADVISED && <p className="meta">Consigliate almeno {POOL_ADVISED} attive, perché a ogni tentativo cambino.{active === 0 ? " Senza domande l'argomento non è disponibile per questo livello." : ""}</p>}
      {questions.map((x, i) => (
        <details key={x.id} id={`q${x.id}`} className="acard cq-item">
          <summary><span>{i + 1}.</span> {x.text}{!x.active && <em className="badge draft">disattivata</em>}</summary>
          <QuestionForm topicId={id} level={level} q={x} />
        </details>
      ))}
      <details id="nuova" className="acard cq-item"><summary><Plus size={15} /> Nuova domanda</summary><QuestionForm key={questions.length} topicId={id} level={level} /></details>
    </div>
  );
}
