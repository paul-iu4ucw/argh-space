"use client";
import { useEffect, useState } from "react";
import { Award, Check, Download, Eye, Lock, Play } from "lucide-react";
import { adminUserCourse, type UserCourse } from "@/lib/course-user-actions";

const STATUS = { passed: ["Superato", Check], open: ["In corso", Play], locked: ["Bloccato", Lock] } as const;

export function UserCourseTab({ id }: { id: number }) {
  const [data, setData] = useState<UserCourse | null>();
  useEffect(() => {
    let alive = true;
    adminUserCourse(id).then((d) => alive && setData(d)).catch(() => alive && setData(null));
    return () => { alive = false; };
  }, [id]);
  if (data === undefined) return <p className="meta">Caricamento…</p>;
  if (data === null) return <p className="upop-err" role="alert">Non riesco a leggere i dati del percorso.</p>;
  if (!data.levels.length) return <p className="meta">Non ha ancora iniziato il percorso.</p>;
  return (
    <div className="ucrs">
      <p className="meta">{data.chosen ? <>Difficoltà scelta: <b>{data.chosen.name}</b> · {data.chosen.school}</> : "Nessuna difficoltà scelta al momento."}</p>

      <h3><Award size={16} /> Attestati</h3>
      {data.certificates.length === 0 && <p className="meta">Nessun attestato rilasciato.</p>}
      {data.certificates.map((c) => (
        <div key={c.id} className="ucrs-cert">
          <div><b>{c.level}</b><span>{c.number} · {c.name} · {c.date} · {c.topics} {c.topics === 1 ? "argomento" : "argomenti"}</span></div>
          <a className="ibtn" href={`/api/admin/attestato?id=${c.id}`} target="_blank" rel="noreferrer" title="Visualizza" aria-label={`Visualizza ${c.number}`}><Eye size={16} /></a>
          <a className="ibtn" href={`/api/admin/attestato?id=${c.id}&scarica=1`} title="Scarica PDF" aria-label={`Scarica ${c.number}`}><Download size={16} /></a>
        </div>
      ))}

      {data.levels.map((l) => (
        <details key={l.level} open={l.level === data.chosen?.level || data.levels.length === 1}>
          <summary>
            <span>{l.name}{l.level === data.chosen?.level && <em className="badge lang">scelto</em>}</span>
            <b>{l.done}/{l.total} completati</b>
            <progress value={l.done} max={l.total || 1} aria-label={`Avanzamento ${l.name}`} />
          </summary>
          {l.total > 0 && l.done === l.total && !data.certificates.some((c) => c.level === l.name) && <p className="meta">Percorso completato: l&apos;attestato non è ancora stato richiesto.</p>}
          <ul>
            {l.topics.map((t) => {
              const [label, Icon] = STATUS[t.status];
              return (
                <li key={t.title} className={t.status}>
                  <Icon size={14} aria-hidden />
                  <span>{t.title}<small>{[label, t.best && (t.best.includes("/") ? `miglior risultato ${t.best}` : t.best), t.attempts > 0 && `${t.attempts} quiz`].filter(Boolean).join(" · ")}</small></span>
                </li>
              );
            })}
          </ul>
        </details>
      ))}
    </div>
  );
}
