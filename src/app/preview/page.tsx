// Proposta alternativa per la home, da valutare: «registro di osservazione» su carta.
// Stessi testi della home (dizionari), impaginazione e stile del tutto diversi. Non indicizzata.
import type { Metadata } from "next";
import { getContent, wikiUrl } from "@/lib/i18n";
import { LangSelect } from "../lang-select";
import { Ridges } from "./ridges";
import "./preview.css";

export const metadata: Metadata = { title: "Anteprima nuova home", robots: { index: false, follow: false } };

const T = {
  it: { draft: "Bozza di una nuova home", back: "Torna a quella attuale", figure: "Fig. 1 — Profili della riga a 21 cm sovrapposti. Disegno illustrativo, non sono dati misurati.", month: "mese", home: "Home" },
  en: { draft: "Draft of a new home page", back: "Back to the current one", figure: "Fig. 1 — Stacked 21 cm line profiles. Illustrative drawing, not measured data.", month: "month", home: "Home" },
} as const;

function Chapter({ n, id, eyebrow, title, sub, children }: { n: number; id?: string; eyebrow: string; title: string; sub?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="pv-ch">
      <header>
        <span className="pv-n">{String(n).padStart(2, "0")}</span>
        <p className="pv-eye">{eyebrow}</p>
      </header>
      <div className="pv-body">
        <h2>{title}</h2>
        {sub && <p className="pv-sub">{sub}</p>}
        {children}
      </div>
    </section>
  );
}

export default async function Preview() {
  const { lang, t: c } = await getContent();
  const L = T[lang], site = c.site;
  return (
    <div className="pv">
      <p className="pv-draft">{L.draft} · <a href="/">{L.back}</a></p>

      <header className="pv-top">
        <a href="#top" className="pv-brand">{site.name}</a>
        <nav>
          <a href="#progetto">{c.ui.nav.project}</a>
          <a href="#sistema">{c.ui.nav.system}</a>
          <a href="#piano">{c.ui.nav.plan}</a>
          <a href="/dashboard">Dashboard</a>
          <a href={wikiUrl}>{c.ui.nav.wiki}</a>
          <LangSelect current={lang} label={c.ui.langLabel} />
        </nav>
      </header>

      <main id="top">
        <section className="pv-hero">
          <div>
            <p className="pv-eye">{site.full} — {site.place}</p>
            <h1>{site.tagline}</h1>
            <p className="pv-lead">{site.description}</p>
            <p className="pv-cta"><a className="pv-btn" href={wikiUrl}>{c.ui.ctaWiki}</a><a href="#progetto">{c.ui.ctaProject}</a></p>
            <a className="pv-sup" href={c.supporters.url} target="_blank" rel="noopener noreferrer">
              <img src="/ari-logo.png" alt={c.supporters.alt} width={30} height={43} />
              <span>{c.supporters.label} <b>{c.supporters.name}</b></span>
            </a>
          </div>
          <figure>
            <Ridges />
            <figcaption>{L.figure}</figcaption>
          </figure>
        </section>

        <dl className="pv-stats">
          {c.stats.map((s) => <div key={s.label}><dt>{s.label}</dt><dd>{s.value}</dd></div>)}
        </dl>

        <Chapter n={1} eyebrow={c.whyRadio.eyebrow} title={c.whyRadio.title} sub={c.whyRadio.sub}>
          <div className="pv-two">
            <div><h3>{c.whyRadio.optical.title}</h3><p>{c.whyRadio.optical.text}</p></div>
            <div className="pv-mark"><h3>{c.whyRadio.radio.title}</h3><p>{c.whyRadio.radio.text}</p></div>
          </div>
          <ul className="pv-three">{c.pillars.map((p) => <li key={p.title}><h3>{p.title}</h3><p>{p.text}</p></li>)}</ul>
        </Chapter>

        <Chapter n={2} id="progetto" eyebrow={c.about.eyebrow} title={c.about.title}>
          <div className="pv-text">
            {c.about.text.map((t) => <p key={t}>{t}</p>)}
            <aside><span>{c.about.inspired}</span><b>{c.about.inspiredName}</b><p>{c.about.note}</p></aside>
          </div>
        </Chapter>

        <Chapter n={3} eyebrow={c.goalsHead.eyebrow} title={c.goalsHead.title}>
          <div className="pv-three">{c.goals.map((g) => <div key={g.title}><h3>{g.title}</h3><ul>{g.items.map((i) => <li key={i}>{i}</li>)}</ul></div>)}</div>
        </Chapter>

        <Chapter n={4} id="sistema" eyebrow={c.systemHead.eyebrow} title={c.systemHead.title} sub={c.systemHead.sub}>
          <table className="pv-table"><tbody>{c.system.map((s) => <tr key={s.n}><td>{s.n}</td><th scope="row">{s.title}</th><td>{s.text}</td></tr>)}</tbody></table>
        </Chapter>

        <Chapter n={5} eyebrow={c.scienceHead.eyebrow} title={c.scienceHead.title}>
          <ul className="pv-list">{c.science.map((s) => <li key={s.title}><h3>{s.title}</h3><p>{s.text}</p></li>)}</ul>
        </Chapter>

        <Chapter n={6} eyebrow={c.hiHead.eyebrow} title={c.hiHead.title} sub={c.hiHead.sub}>
          <ol className="pv-three pv-steps">{c.hi.items.map((h) => <li key={h.title}><h3>{h.title}</h3><p>{h.text}</p></li>)}</ol>
        </Chapter>

        <Chapter n={7} id="piano" eyebrow={c.planHead.eyebrow} title={c.planHead.title}>
          {/* diagramma sui 12 mesi: ogni fase occupa il suo trimestre */}
          <div className="pv-months" aria-hidden><span />{Array.from({ length: 12 }, (_, i) => <i key={i}>{i + 1}</i>)}</div>
          <ol className="pv-gantt">
            {c.phases.map((p, i) => (
              <li key={p.phase}>
                <div className="pv-months"><span><b>{p.phase}</b> {p.months}</span><em style={{ ["--s" as string]: i * 3 }} /></div>
                <h3>{p.title}</h3><p>{p.text}</p>
              </li>
            ))}
          </ol>
        </Chapter>

        <Chapter n={8} eyebrow={c.impactHead.eyebrow} title={c.impactHead.title} sub={c.impactHead.sub}>
          <div className="pv-three">{c.impact.map((s) => <div key={s.title}><h3>{s.title}</h3><p>{s.text}</p></div>)}</div>
        </Chapter>

        <Chapter n={9} eyebrow={c.openHead.eyebrow} title={c.openHead.title} sub={c.openHead.sub}>
          <ul className="pv-checks">{c.openness.map((o) => <li key={o}>{o}</li>)}</ul>
        </Chapter>

        <Chapter n={10} eyebrow={c.support.eyebrow} title={c.support.title}>
          <p>{c.support.before}<strong>{c.support.name}</strong>{c.support.after}</p>
          <p className="pv-small">{c.support.managerLabel} <strong>{site.manager}</strong>, {site.callsign} · {site.place}</p>
          <ul className="pv-credits">{c.credits.map((x) => <li key={x.name}><b>{x.name}</b><span>{x.note}</span></li>)}</ul>
        </Chapter>

        <section id="contatti" className="pv-asks">
          <p className="pv-eye">{c.asksHead.eyebrow}</p>
          <h2>{c.asksHead.title}</h2>
          <div className="pv-three">{c.asks.map((a) => <div key={a.title}><h3>{a.title}</h3><p>{a.text}</p></div>)}</div>
          <p className="pv-mail">{c.contact}<a href={`mailto:${site.email}`}>{site.email}</a></p>
        </section>

        <section className="pv-end">
          <h2>{c.banner.title}</h2>
          <p>{c.banner.text}</p>
          <a className="pv-btn" href={wikiUrl}>{c.banner.cta}</a>
        </section>
      </main>

      <footer className="pv-foot">
        <span>© {new Date().getFullYear()} {site.name} · {site.full} · {site.place}</span>
        <span><a href="/privacy">{c.legal.footer.privacy}</a><a href="/cookie">{c.legal.footer.cookies}</a></span>
      </footer>
    </div>
  );
}
