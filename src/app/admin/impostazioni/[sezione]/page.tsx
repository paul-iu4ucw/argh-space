import { notFound, redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { saveCourseAccess, saveDashboardAccess, saveMaintenance, saveSections } from "@/lib/actions";
import { courseEnabled } from "@/lib/course-access";
import { closedSections, DASH_SECTIONS } from "@/lib/section-maintenance";
import { isDashboardPublic } from "@/lib/dash-access";
import { deleteTheme, saveTheme } from "@/lib/theme-actions";
import { themeSettings } from "@/lib/theme-store";
import { ThemeEditor } from "../theme-editor";
import { readMaintenance } from "@/lib/maintenance";
import { ConfirmButton } from "../../../confirm-button";

export const dynamic = "force-dynamic";

const SECTIONS = {
  aspetto: { title: "Aspetto", lead: "Colori del sito. Ogni utente collegato può poi sceglierne altri per sé." },
  funzioni: { title: "Funzioni del sito", lead: "Che cosa è visibile ai visitatori." },
  manutenzione: { title: "Manutenzione", lead: "Chiudi singole pagine della dashboard o tutto il sito." },
} as const;

export default async function Impostazioni({ params, searchParams }: { params: Promise<{ sezione: string }>; searchParams: Promise<{ ok?: string; err?: string }> }) {
  if (!(await isAdmin())) redirect("/admin/login");
  const { sezione } = await params;
  if (!Object.hasOwn(SECTIONS, sezione)) notFound();
  const S = SECTIONS[sezione as keyof typeof SECTIONS];
  const m = await readMaintenance();
  const dashPublic = await isDashboardPublic();
  const closed = await closedSections();
  const course = await courseEnabled();
  const { all, active } = await themeSettings();
  const custom = all.filter((t) => t.custom);
  const { ok, err } = await searchParams;
  return (
    <div className="adm">
      <div className="ahead"><div><h1>{S.title}</h1><p className="meta">{S.lead}</p></div></div>
      {ok && <p className="flash ok" role="status">Salvato. La modifica vale per tutti entro pochi secondi.</p>}
      {err && <p className="flash err" role="alert">Tema non creato: controlla il nome, oppure elimina un tema (massimo 12).</p>}
      {sezione === "aspetto" && (
        <>
          <div className="acard" style={{ padding: 22 }}>
            <h2>Tema</h2>
            <p className="meta">Vale per tutti i visitatori.</p>
            <form action={saveTheme}>
              <div className="themes">
                {all.map((t) => (
                  <label key={t.id} className="theme-opt">
                    <input type="radio" name="theme" value={t.id} defaultChecked={t.id === active.id} />
                    <span className="theme-sw" aria-hidden>{[t.bg, t.acc, t.acc2].map((c, i) => <i key={i} style={{ background: c }} />)}</span>
                    <span><b>{t.name}</b><small>{t.description}</small></span>
                  </label>
                ))}
              </div>
              <div className="adlg-act"><button className="btn">Salva tema</button></div>
            </form>
            {custom.length > 0 && (
              <div className="tdel">{custom.map((t) => (
                <form key={t.id} action={deleteTheme}><input type="hidden" name="id" value={t.id} />
                  <ConfirmButton className="btn small ghost danger" message={`Eliminare il tema "${t.name}"?`}>Elimina «{t.name}»</ConfirmButton></form>
              ))}</div>
            )}
          </div>
          <div className="acard" style={{ padding: 22 }}>
            <h2>Nuovo tema</h2>
            <ThemeEditor />
          </div>
        </>
      )}
      {sezione === "funzioni" && (
        <>
          <div className="acard" style={{ padding: 22 }}>
            <h2>Dashboard</h2>
            <p>Stato attuale: <span className={`badge ${dashPublic ? "ok" : "draft"}`}>{dashPublic ? "Pubblica" : "Solo utenti registrati"}</span></p>
            <p className="meta">Quando è pubblica chiunque vede i dati delle stazioni approvate, senza registrarsi, compresa la posizione arrotondata a circa 1 km. Altrimenti i visitatori vedono la pagina «Dashboard in costruzione».</p>
            <form action={saveDashboardAccess}>
              <label className="upop-check" style={{ margin: "12px 0 14px" }}><input type="checkbox" name="public" value="1" defaultChecked={dashPublic} key={String(dashPublic)} />
                <span>Rendi la dashboard accessibile a tutti</span></label>
              <div className="adlg-act"><button className="btn">Salva</button></div>
            </form>
          </div>
          <div className="acard" style={{ padding: 22 }}>
            <h2>Percorso di radioastronomia</h2>
            <p>Stato attuale: <span className={`badge ${course ? "ok" : "draft"}`}>{course ? "Attivo" : "Disattivato"}</span></p>
            <p className="meta">Da disattivato la voce «Percorso» sparisce dal menu e le sue pagine rimandano alla home. Argomenti e progressi restano salvati; gli attestati già rilasciati si scaricano ancora dal profilo e restano verificabili. Tu, da amministratore collegato, puoi ancora aprirlo da /percorso.</p>
            <form action={saveCourseAccess}>
              <label className="upop-check" style={{ margin: "12px 0 14px" }}><input type="checkbox" name="enabled" value="1" defaultChecked={course} key={String(course)} />
                <span>Mostra il percorso sul sito</span></label>
              <div className="adlg-act"><button className="btn">Salva</button></div>
            </form>
          </div>
        </>
      )}
      {sezione === "manutenzione" && (
        <>
          <div className="acard" style={{ padding: 22 }}>
            <h2>Manutenzione delle pagine della dashboard</h2>
            <p className="meta">La pagina spuntata mostra «Sezione in manutenzione», il resto del sito resta aperto. Tu, da amministratore collegato, continui a vederla. Con le interferenze chiuse le stazioni continuano a inviare i dati.</p>
            <form action={saveSections}>
              <div style={{ display: "grid", gap: 8, margin: "12px 0 14px" }}>
                {DASH_SECTIONS.map((x) => (
                  <label key={x.id} className="upop-check"><input type="checkbox" name={x.id} value="1" defaultChecked={closed.includes(x.id)} key={String(closed.includes(x.id))} />
                    <span>{x.name}<small>{closed.includes(x.id) ? "In manutenzione" : "Online"}</small></span></label>
                ))}
              </div>
              <div className="adlg-act"><button className="btn">Salva</button></div>
            </form>
          </div>
          <div className="acard" style={{ padding: 22 }}>
            <h2>Manutenzione di tutto il sito</h2>
            <p>Stato attuale: <span className={`badge ${m.on ? "draft" : "ok"}`}>{m.on ? "Sito in manutenzione" : "Sito online"}</span></p>
            <p className="meta">Quando è attiva i visitatori vedono una pagina di cortesia al posto di sito, wiki, dashboard e account. Tu, da amministratore collegato, continui a vedere tutto. Restano attivi l&apos;area di gestione, i cron, l&apos;invio dati delle stazioni, i link ricevuti per email, la disiscrizione e le informative.</p>
            <form action={saveMaintenance} className="upop-form" style={{ gridTemplateColumns: "1fr" }}>
              <label className="keyf">Messaggio per i visitatori (facoltativo, uguale per tutte le lingue)
                <textarea name="message" rows={3} maxLength={300} defaultValue={m.message} placeholder="Il sito è in manutenzione. Riprova tra poco." /></label>
              <div className="adlg-act">
                {m.on ? (
                  <>
                    <button className="btn ghost" name="on" value="1">Salva messaggio</button>
                    <button className="btn" name="on" value="0">Riapri il sito</button>
                  </>
                ) : (
                  <>
                    <button className="btn ghost" name="on" value="0">Salva messaggio</button>
                    <ConfirmButton className="btn danger" name="on" value="1" message="Mettere il sito in manutenzione? I visitatori non potranno più usarlo.">Metti in manutenzione</ConfirmButton>
                  </>
                )}
              </div>
            </form>
          </div>
        </>
      )}
    </div>
  );
}
