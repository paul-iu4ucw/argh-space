import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { CheckCircle2, Save, Trash2 } from "lucide-react";
import { isAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { clean, toHtml } from "@/lib/content";
import { deleteSlide, saveSlide } from "@/lib/course-admin-actions";
import { levelName, FIGURES } from "@/lib/course-rules";
import { RichEditor } from "../../../../rich-editor";
import { ConfirmButton } from "../../../../confirm-button";

export const dynamic = "force-dynamic";

export default async function AdminSlide({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> }) {
  if (!(await isAdmin())) redirect("/admin/login");
  const s = await prisma.courseSlide.findUnique({ where: { id: Number((await params).id) || 0 }, include: { topic: true } });
  if (!s) notFound();
  return (
    <div className="adm">
      <nav className="crumbs"><Link href="/admin/percorso">Percorso</Link><span>/</span><Link href={`/admin/percorso/${s.topicId}?level=${s.level}`}>{s.topic.title} · {levelName(s.level)}</Link><span>/</span><b>{s.title}</b></nav>
      {(await searchParams).saved && <p className="flash ok"><CheckCircle2 size={17} /> Modifiche salvate.</p>}
      <form action={saveSlide}>
        <input type="hidden" name="id" value={s.id} />
        <input name="title" className="etitle" defaultValue={s.title} required maxLength={150} aria-label="Titolo della slide" />
        <RichEditor name="content" initial={clean(toHtml(s.body))} />
        <details className="meta" style={{ marginTop: 10 }}>
          <summary>Figure interattive disponibili</summary>
          <p>Scrivi il codice da solo su una riga, nel punto in cui la figura deve comparire. Nell&apos;editor resta il codice; il disegno si vede nel percorso.</p>
          <ul>{FIGURES.map(([id, label]) => <li key={id}><code>[[figura:{id}]]</code> — {label}</li>)}</ul>
        </details>
        <div className="cq-acts" style={{ marginTop: 14 }}>
          <button className="btn"><Save size={16} /> Salva la slide</button>
          <ConfirmButton className="btn danger" formAction={deleteSlide} formNoValidate message="Eliminare questa slide?"><Trash2 size={15} /> Elimina</ConfirmButton>
        </div>
      </form>
    </div>
  );
}
