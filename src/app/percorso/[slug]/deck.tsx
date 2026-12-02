"use client";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Figure } from "../figures";
import type { Photo } from "@/lib/course-photos";

const FIG = /<p[^>]*>\s*\[\[figura:([a-z-]+)\]\]\s*<\/p>/; // split tiene il codice nelle posizioni dispari

/** Slide una alla volta; l'ultima mostra il pulsante del quiz (passato come `end`). Anche con le frecce della tastiera. */
export function Deck({ slides, level, end }: { slides: { id: number; title: string; html: string; photo?: Photo }[]; level: number; end: React.ReactNode }) {
  const [i, setI] = useState(0);
  const last = slides.length - 1;
  const go = (n: number) => { setI(Math.max(0, Math.min(last, n))); window.scrollTo({ top: 0, behavior: "smooth" }); };
  useEffect(() => {
    // le frecce dentro un cursore di una figura muovono il cursore, non le slide
    const key = (e: KeyboardEvent) => { if (e.target instanceof HTMLInputElement) return; if (e.key === "ArrowRight") go(i + 1); if (e.key === "ArrowLeft") go(i - 1); };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  });
  const s = slides[i];
  return (
    <>
      <div className="crs-dots">{slides.map((x, n) => <button key={x.id} type="button" aria-label={`Slide ${n + 1}: ${x.title}`} aria-current={n === i ? "step" : undefined} className={n < i ? "seen" : ""} onClick={() => go(n)} />)}</div>
      <article className="crs-card crs-slide" key={s.id}>
        <p className="meta">Slide {i + 1} di {slides.length}</p>
        <h2>{s.title}</h2>
        {s.photo && (
          <figure className={s.photo.wide ? "crs-photo wide" : "crs-photo"}>
            <a href={s.photo.src} target="_blank" rel="noreferrer" title="Apri l'immagine"><img src={s.photo.src} alt={s.photo.alt} /></a>
            <figcaption>{s.photo.caption}{s.photo.page
              ? <a href={s.photo.page} target="_blank" rel="noreferrer">{s.photo.credit} · Wikimedia Commons</a>
              : <small>{s.photo.credit}</small>}</figcaption>
          </figure>
        )}
        {s.html.split(FIG).map((part, n) => n % 2
          ? <Figure key={n} id={part} level={level} />
          : part.trim() && <div key={n} className="prose" dangerouslySetInnerHTML={{ __html: part }} />)}
      </article>
      <div className="crs-nav">
        <button type="button" className="btn ghost" disabled={i === 0} onClick={() => go(i - 1)}><ChevronLeft size={16} /> Indietro</button>
        {i < last ? <button type="button" className="btn" onClick={() => go(i + 1)}>Avanti <ChevronRight size={16} /></button> : end}
      </div>
    </>
  );
}
