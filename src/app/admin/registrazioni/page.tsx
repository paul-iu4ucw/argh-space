import { redirect } from "next/navigation";
import { CircleCheck, Download, RefreshCw, Sparkles, Trash2 } from "lucide-react";
import { isAdmin } from "@/lib/auth";
import { fetchSession, hiData, hiddenIds, repoFiles, storedEntries, HI_REPO, type HiSession } from "@/lib/hi-data";
import { toRome } from "@/lib/rome";
import { addRecording, removeRecording } from "@/lib/hi-actions";
import { ConfirmButton } from "../../confirm-button";

export const dynamic = "force-dynamic";
const MSG: Record<string, string> = {
  id: "Nome del file non valido.", range: "L'inizio deve essere prima della fine.", missing: "Il file non c'è più nel repository.",
  empty: "Nessun profilo in quell'intervallo: controlla le date.", net: "GitHub non ha risposto.",
};
const fmt = (iso: string) => new Date(iso).toLocaleString("it-IT", { dateStyle: "short", timeStyle: "short", timeZone: "Europe/Rome" });
const span = (s: HiSession) => `${fmt(s.profili[0].ora)} → ${fmt(s.profili[s.profili.length - 1].ora)}`;

export default async function Registrazioni({ searchParams }: { searchParams: Promise<{ ok?: string; err?: string; m?: string }> }) {
  if (!(await isAdmin())) redirect("/admin/login");
  const q = await searchParams;
  const [data, stored, hidden] = await Promise.all([hiData(), storedEntries(), hiddenIds()]);
  const live = new Map(data.sessioni.map((s) => [s.id, s]));
  let files: Awaited<ReturnType<typeof repoFiles>> = [], listErr = "";
  try { files = await repoFiles(); } catch (e) { listErr = e instanceof Error ? e.message : "errore"; }
  // le nuove: le anteprime servono per proporre l'intervallo completo
  const fresh = files.filter((f) => !live.has(f.id));
  const preview = new Map<string, HiSession | null>(await Promise.all(fresh.map(async (f) => [f.id, await fetchSession(f.url).catch(() => null)] as const)));
  const inRepo = new Set(files.map((f) => f.id));
  const rows = [
    ...files.map((f) => ({ id: f.id, name: f.name })),
    ...[...live.keys()].filter((id) => !inRepo.has(id)).map((id) => ({ id, name: `${id}.csv` })), // solo nel sito (dati di base)
  ].sort((a, b) => b.id.localeCompare(a.id));

  const form = (id: string, from: string, to: string, label: React.ReactNode, cls = "btn small") => (
    <form action={addRecording} className="reg-form">
      <input type="hidden" name="id" value={id} />
      <label>Da <input type="datetime-local" name="from" defaultValue={from} /></label>
      <label>A <input type="datetime-local" name="to" defaultValue={to} /></label>
      <button className={cls}>{label}</button>
    </form>
  );

  return (
    <div className="adm">
      <div className="ahead"><div><h1>Registrazioni</h1>
        <p className="meta">Le osservazioni dell&apos;idrogeno mostrate in Dashboard › Radiotelescopio. I dati si leggono dal repository <a href={`https://github.com/${HI_REPO}`} target="_blank" rel="noreferrer">{HI_REPO}</a>: quando ne compaiono di nuove le trovi qui sotto, pronte da aggiungere. Orari in ora italiana; se lasci vuoto «Da» e «A» si prende tutta la registrazione.</p></div></div>
      {q.ok === "removed" && <p className="flash ok" role="status">Registrazione tolta dalla dashboard.</p>}
      {q.ok && q.ok !== "removed" && <p className="flash ok" role="status">Fatto: {q.ok} profili nella dashboard.</p>}
      {q.err && <p className="flash err" role="alert">{MSG[q.err] ?? "Errore."}{q.err === "net" && q.m ? ` (${q.m})` : ""}</p>}
      {listErr && <p className="flash err" role="alert">Non riesco a leggere il repository ({listErr}). Riprova tra qualche minuto.</p>}

      {fresh.length > 0 && <p className="flash ok" role="status"><Sparkles size={16} /> {fresh.length === 1 ? "C'è 1 registrazione nuova nel repository." : `Ci sono ${fresh.length} registrazioni nuove nel repository.`}</p>}

      <section className="acard"><div className="arows">
        {rows.length === 0 && !listErr && <p className="meta apad">Nessun file nel repository.</p>}
        {rows.map(({ id, name }) => {
          const s = live.get(id), st = stored.get(id), isNew = !s, wasHidden = hidden.includes(id), pv = preview.get(id);
          const range = pv && pv.profili.length ? { from: toRome(new Date(pv.profili[0].ora)), to: toRome(new Date(pv.profili[pv.profili.length - 1].ora)) } : { from: "", to: "" };
          return (
            <div key={id} className="drow reg-row">
              <div className="reg-info">
                <b>{id}</b>{" "}
                {isNew ? <span className="badge draft">Nuova</span> : <span className="badge ok"><CircleCheck size={12} /> Nella dashboard</span>}
                {wasHidden && <span className="badge">Tolta</span>}
                <p>
                  {s ? `${s.profili.length} profili · ${span(s)} · az ${s.az}° el ${s.el}°` : pv ? `${pv.profili.length} profili · ${span(pv)} · az ${pv.az}° el ${pv.el}°` : "Anteprima non disponibile"}
                  {s && !st ? " · versione inclusa nel sito" : ""}{st ? ` · letta da GitHub il ${fmt(st.fetchedAt)}` : ""}
                </p>
              </div>
              <div className="reg-acts">
                {isNew
                  ? form(id, range.from, range.to, <><Download size={15} /> Aggiungi alla dashboard</>, "btn small")
                  : form(id, st?.from ? toRome(new Date(st.from)) : "", st?.to ? toRome(new Date(st.to)) : "", <><RefreshCw size={15} /> Aggiorna da GitHub</>, "btn small ghost")}
                {!isNew && (
                  <form action={removeRecording}><input type="hidden" name="id" value={id} />
                    <ConfirmButton className="ibtn" title="Togli dalla dashboard" aria-label="Togli dalla dashboard" message={`Togliere ${id} dalla dashboard? Il file su GitHub non viene toccato.`}><Trash2 size={17} /></ConfirmButton></form>
                )}
              </div>
            </div>
          );
        })}
      </div></section>
    </div>
  );
}
