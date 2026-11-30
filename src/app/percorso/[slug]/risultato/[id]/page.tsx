import Link from "next/link";
import { redirect } from "next/navigation";
import { BookOpen, Check, ChevronRight, RotateCcw, X } from "lucide-react";
import { PathShell, requireLearner } from "../../../shell";
import { prisma } from "@/lib/db";
import { courseState } from "@/lib/course";
import { startQuiz } from "@/lib/course-actions";
import { passMark, type Item } from "@/lib/course-rules";

export const dynamic = "force-dynamic";
export const metadata = { title: "Risultato", robots: { index: false } };

export default async function Result({ params }: { params: Promise<{ slug: string; id: string }> }) {
  const { user } = await requireLearner(), { slug, id } = await params;
  const a = await prisma.courseAttempt.findFirst({ where: { id: Number(id) || 0, userId: user.id, submittedAt: { not: null }, topic: { slug } }, include: { topic: true } });
  if (!a) redirect("/percorso");
  const items = a.items as unknown as Item[], answers = a.answers as number[], score = a.score ?? 0;
  const topics = await courseState(user.id, a.level);
  const next = topics.slice(topics.findIndex((t) => t.id === a.topicId) + 1).find((t) => t.unlocked && !t.passed);
  const retry = (
    <form action={startQuiz}><input type="hidden" name="topic" value={a.topicId} /><button className="btn ghost"><RotateCcw size={15} /> Riprova il quiz</button></form>
  );
  return (
    <PathShell>
      <section className={`crs-card crs-result ${a.passed ? "ok" : "no"}`}>
        <p className="crs-score">{score}<small>/{items.length}</small></p>
        <h1>{a.passed ? "Quiz superato!" : "Quasi: riprova"}</h1>
        <p>{a.passed ? "Ottimo lavoro. Qui sotto trovi la correzione di tutte le domande." : `Servono almeno ${passMark(items.length)} risposte giuste. Guarda la correzione, torna alle slide e riprova: le domande saranno estratte di nuovo.`}</p>
        <div className="crs-acts">
          {a.passed
            ? <>{next ? <Link className="btn" href={`/percorso/${next.slug}`}>Prossimo argomento <ChevronRight size={16} /></Link> : <Link className="btn" href="/percorso">Torna al percorso</Link>}{retry}</>
            : <><Link className="btn" href={`/percorso/${slug}`}><BookOpen size={16} /> Rivedi le slide</Link>{retry}</>}
        </div>
      </section>
      <h2 className="crs-h2">Correzione</h2>
      {items.map((q, i) => {
        const right = answers[i] === q.correct;
        return (
          <article key={q.id} className={`crs-card crs-fix ${right ? "ok" : "no"}`}>
            <h3>{right ? <Check size={19} /> : <X size={19} />} {i + 1}. {q.text}</h3>
            {!right && <p className="wrong">La tua risposta: {q.options[answers[i]] ?? "—"}</p>}
            <p className="right">Risposta giusta: <b>{q.options[q.correct]}</b></p>
            {q.explanation && <p className="meta">{q.explanation}</p>}
          </article>
        );
      })}
      <div className="crs-nav"><Link className="btn ghost" href="/percorso">Tutti gli argomenti</Link>{!a.passed && retry}</div>
    </PathShell>
  );
}
