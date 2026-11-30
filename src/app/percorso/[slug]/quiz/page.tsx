import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { PathShell, requireLearner } from "../../shell";
import { prisma } from "@/lib/db";
import { submitQuiz } from "@/lib/course-actions";
import { passMark, type Item } from "@/lib/course-rules";

export const dynamic = "force-dynamic";
export const metadata = { title: "Quiz", robots: { index: false } };

export default async function Quiz({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ err?: string }> }) {
  const { user, level } = await requireLearner(), { slug } = await params;
  const a = await prisma.courseAttempt.findFirst({ where: { userId: user.id, level, submittedAt: null, topic: { slug } }, include: { topic: true } });
  if (!a) redirect(`/percorso/${slug}`);
  const items = a.items as unknown as Item[];
  const incomplete = (await searchParams).err === "incompleto";
  return (
    <PathShell>
      <p><Link href={`/percorso/${slug}`} className="crs-back"><ArrowLeft size={15} /> Torna alle slide</Link></p>
      <div className="crs-head"><p className="crs-eyebrow">Quiz</p><h1>{a.topic.title}</h1><p>{items.length} domande. Per superarlo servono almeno {passMark(items.length)} risposte giuste.</p></div>
      {incomplete && <p className="flash err" role="alert">Rispondi a tutte le domande prima di consegnare.</p>}
      <form action={submitQuiz}>
        <input type="hidden" name="attempt" value={a.id} />
        {/* al browser vanno solo testo e risposte: la soluzione resta sul server */}
        {items.map((q, i) => (
          <fieldset key={q.id} className="crs-card crs-q">
            <legend><span>{i + 1}</span> {q.text}</legend>
            {q.options.map((o, n) => <label key={n} className="crs-opt"><input type="radio" name={`q${i}`} value={n} required /><span>{o}</span></label>)}
          </fieldset>
        ))}
        <div className="crs-nav end"><button className="btn">Consegna il quiz</button></div>
      </form>
    </PathShell>
  );
}
