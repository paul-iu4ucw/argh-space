import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, ListChecks } from "lucide-react";
import { PathShell, requireLearner } from "../shell";
import { Deck } from "./deck";
import { courseState } from "@/lib/course";
import { startQuiz } from "@/lib/course-actions";
import { passMark, QUIZ_SIZE, levelName } from "@/lib/course-rules";
import { prisma } from "@/lib/db";
import { render } from "@/lib/content";
import { slidePhoto } from "@/lib/course-photos";

export const dynamic = "force-dynamic";
export const metadata = { title: "Percorso", robots: { index: false } };

export default async function Topic({ params }: { params: Promise<{ slug: string }> }) {
  const { user, level } = await requireLearner(), { slug } = await params;
  const t = (await courseState(user.id, level)).find((x) => x.slug === slug);
  if (!t || !t.ready || (!t.unlocked && !t.passed)) redirect("/percorso");
  const slides = await prisma.courseSlide.findMany({ where: { topicId: t.id, level }, orderBy: [{ position: "asc" }, { id: "asc" }] });
  const total = Math.min(QUIZ_SIZE, await prisma.courseQuestion.count({ where: { topicId: t.id, level, active: true } }));
  return (
    <PathShell>
      <p><Link href="/percorso" className="crs-back"><ArrowLeft size={15} /> Tutti gli argomenti</Link></p>
      <div className="crs-head"><p className="crs-eyebrow">Argomento {t.number} · {levelName(level)}</p><h1>{t.title}</h1></div>
      <Deck
        level={level}
        slides={slides.map((s) => ({ id: s.id, title: s.title, html: render(s.body).html, photo: slidePhoto(slug, level, s.title) }))}
        end={
          <form action={startQuiz}>
            <input type="hidden" name="topic" value={t.id} />
            <button className="btn" disabled={!t.unlocked}><ListChecks size={16} /> {t.passed ? "Rifai il quiz" : "Vai al quiz"} ({total} domande, servono {passMark(total)} giuste)</button>
          </form>
        }
      />
    </PathShell>
  );
}
