import Link from "next/link";
import { redirect } from "next/navigation";
import { Download, Pencil, Plus, Save, Trash2 } from "lucide-react";
import { isAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { deleteSkyObject, importSkyDefaults, saveSkyObject } from "@/lib/sky-actions";
import { formatDec, formatRa, eqToGal } from "@/lib/sky-coords";
import { DEFAULT_SKY_OBJECTS, SKY_KINDS, SKY_RADIO } from "@/lib/sky-defaults";
import { ConfirmButton } from "../../confirm-button";

export const dynamic = "force-dynamic";

const KIND: Record<string, string> = { star: "Stella", galaxy: "Galassia", nebula: "Nebulosa / ammasso", radio: "Radiosorgente", region: "Regione HI" };
const RADIO: Record<string, string> = { none: "Nessuna emissione utile", continuum: "Continuo (banda larga, anche a 1420 MHz)", hi: "Riga HI a 1420,405 MHz", both: "Continuo e riga HI" };
const MSG: Record<string, string> = {
  kind: "Tipo o emissione radio non validi.", name: "Il nome in italiano è obbligatorio.",
  coord: "Coordinate non valide: RA in ore (es. 5h 35m 17s o 5.588), Dec in gradi (es. −5° 23′ 28″ o −5.391); per le galattiche l da 0 a 360 e b da −90 a 90.",
  num: "Magnitudini, distanza, dimensione o flusso non sono numeri validi (distanza e flusso non possono essere negativi; la dimensione va da 0 a 180 gradi).",
};
const OK: Record<string, string> = { saved: "Oggetto salvato.", deleted: "Oggetto eliminato." };

export default async function SkyObjectsAdmin({ searchParams }: { searchParams: Promise<{ ok?: string; n?: string; err?: string; edit?: string }> }) {
  if (!(await isAdmin())) redirect("/admin/login");
  const q = await searchParams;
  let rows: Awaited<ReturnType<typeof prisma.skyObject.findMany>> = [], dbError = false;
  try { rows = await prisma.skyObject.findMany({ orderBy: [{ kind: "asc" }, { nameIt: "asc" }] }); } catch { dbError = true; }
  const editing = q.edit === "new" ? "new" : Number(q.edit) || 0, cur = typeof editing === "number" ? rows.find((r) => r.id === editing) : undefined;
  const missing = DEFAULT_SKY_OBJECTS.filter((d) => !rows.some((r) => r.slug === d.id)).length;

  return (
    <div className="adm wide">
      <div className="ahead"><div><h1>Oggetti del cielo</h1>
        <p className="meta">Stelle, galassie, nebulose e radiosorgenti di riferimento mostrati nel cielo 3D di Dashboard › Radiotelescopio. Le posizioni si danno in coordinate equatoriali J2000 (come nei cataloghi) o galattiche. I valori predefiniti sono arrotondati e vanno controllati su un catalogo prima di usarli come dato.</p></div>
        <div className="aacts"><Link className="btn small" href={`${PAGE_NEW}`}><Plus size={15} /> Nuovo oggetto</Link></div></div>
      {q.ok === "imported" && <p className="flash ok" role="status">Importati {q.n} oggetti predefiniti.</p>}
      {q.ok && OK[q.ok] && <p className="flash ok" role="status">{OK[q.ok]}</p>}
      {q.err && <p className="flash err" role="alert">{MSG[q.err] ?? "Errore."}</p>}
      {dbError && <p className="flash err" role="alert">La tabella degli oggetti non esiste ancora: applica la migrazione (<code>prisma migrate deploy</code>). Intanto il cielo 3D usa i valori predefiniti.</p>}

      {!dbError && (rows.length === 0 || missing > 0) && (
        <section className="acard apad">
          <p>{rows.length === 0
            ? <>Il cielo 3D sta usando i <b>{DEFAULT_SKY_OBJECTS.length} oggetti predefiniti</b>, che non sono ancora nel database. Importali per poterli modificare o eliminare.</>
            : <>Mancano {missing} oggetti predefiniti rispetto all&apos;elenco originale. Quelli già presenti non vengono toccati.</>}</p>
          <form action={importSkyDefaults}><button className="btn small"><Download size={15} /> Importa i predefiniti{rows.length ? " mancanti" : ""}</button></form>
        </section>
      )}

      {editing !== 0 && !dbError && <Form cur={cur} isNew={editing === "new"} />}

      {rows.length > 0 && (
        <section className="acard"><div className="arows">
          <table className="utable"><thead><tr><th>Oggetto</th><th>Tipo</th><th>Coordinate J2000</th><th>Mag.</th><th>Radio</th><th>Stato</th><th /></tr></thead><tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td><b>{r.nameIt}</b><br /><small className="meta">{r.names.slice(0, 3).join(" · ")}</small></td>
                <td>{KIND[r.kind] ?? r.kind}</td>
                <td><small>{formatRa(r.ra)}<br />{formatDec(r.dec)}</small></td>
                <td>{r.mag ?? "—"}</td>
                <td>{r.radio === "none" ? "—" : RADIO[r.radio]?.split(" (")[0] ?? r.radio}{r.fluxJy ? ` · ${r.fluxJy} Jy` : ""}</td>
                <td>{r.enabled ? <span className="badge ok">Visibile</span> : <span className="badge draft">Nascosto</span>}</td>
                <td className="reg-acts">
                  <Link className="ibtn" href={`${PAGE_NEW.split("?")[0]}?edit=${r.id}`} title="Modifica" aria-label="Modifica"><Pencil size={17} /></Link>
                  <form action={deleteSkyObject}><input type="hidden" name="id" value={r.id} />
                    <ConfirmButton className="ibtn" title="Elimina" aria-label="Elimina" message={`Eliminare «${r.nameIt}»? Sparisce dal cielo 3D.`}><Trash2 size={17} /></ConfirmButton></form>
                </td>
              </tr>
            ))}
          </tbody></table>
        </div></section>
      )}
    </div>
  );
}

const PAGE_NEW = "/admin/oggetti-cielo?edit=new";

function Form({ cur, isNew }: { cur?: Awaited<ReturnType<typeof prisma.skyObject.findMany>>[number]; isNew: boolean }) {
  const gal = cur ? eqToGal(cur.ra, cur.dec) : null;
  const f = (label: string, name: string, def: string | number | null | undefined, hint?: string, type = "text") => (
    <label className="keyf"><span>{label}</span><input name={name} type={type} defaultValue={def ?? ""} />{hint && <small className="meta">{hint}</small>}</label>
  );
  return (
    <section className="acard apad">
      <h2>{isNew ? "Nuovo oggetto" : `Modifica: ${cur?.nameIt ?? ""}`}</h2>
      <form action={saveSkyObject} className="sky-form">
        {!isNew && <input type="hidden" name="id" value={cur?.id} />}
        <div className="sky-grid">
          <label className="keyf"><span>Tipo</span><select name="kind" defaultValue={cur?.kind ?? "star"}>{SKY_KINDS.map((k) => <option key={k} value={k}>{KIND[k]}</option>)}</select></label>
          {f("Nome (italiano)", "nameIt", cur?.nameIt)}
          {f("Nome (inglese)", "nameEn", cur?.nameEn, "Se vuoto, si usa quello italiano.")}
          <label className="keyf sky-wide"><span>Altre designazioni</span><input name="names" defaultValue={cur?.names.join(", ")} /><small className="meta">Separate da virgola: Bayer, Messier, NGC, HD, 3C…</small></label>

          <label className="keyf"><span>Sistema di coordinate</span><select name="system" defaultValue="eq"><option value="eq">Equatoriali J2000 (RA in ore, Dec in gradi)</option><option value="gal">Galattiche (l, b in gradi)</option></select></label>
          {f("RA oppure l", "c1", cur ? formatRa(cur.ra) : "", "RA: 5h 34m 32s, 5:34:32 o 5.5756. Galattiche: l in gradi.")}
          {f("Dec oppure b", "c2", cur ? formatDec(cur.dec) : "", "Dec: −5° 23′ 28″ o −5.391. Galattiche: b in gradi.")}
          {gal && <p className="meta sky-wide">Posizione attuale in galattiche: l {gal[0].toFixed(2)}°, b {gal[1].toFixed(2)}°.</p>}

          {f("Magnitudine apparente", "mag", cur?.mag, "Più basso = più brillante. Sirio −1,46.")}
          {f("Magnitudine assoluta", "absMag", cur?.absMag, "A 10 parsec (32,6 anni luce). Sole +4,83.")}
          {f("Distanza (anni luce)", "distLy", cur?.distLy)}
          {f("Dimensione angolare (gradi)", "sizeDeg", cur?.sizeDeg, "Serve a calcolare il diametro minimo per risolverlo. Vuoto = puntiforme. 1 grado = 60 primi.")}
          {f("Tipo spettrale / morfologico", "spec", cur?.spec, "Es. A1V, SA(s)b, resto di supernova.")}

          <label className="keyf"><span>Emissione radio</span><select name="radio" defaultValue={cur?.radio ?? "none"}>{SKY_RADIO.map((k) => <option key={k} value={k}>{RADIO[k]}</option>)}</select></label>
          {f("Densità di flusso a 1,4 GHz (Jy)", "fluxJy", cur?.fluxJy, "1 Jy = 10⁻²⁶ W m⁻² Hz⁻¹. Lascia vuoto se non si conosce.")}
          <label className="switch"><input type="checkbox" name="enabled" defaultChecked={cur?.enabled ?? true} /><i /><span>Visibile nel cielo 3D</span></label>

          <label className="keyf sky-wide"><span>Descrizione (italiano)</span><textarea name="descIt" rows={3} defaultValue={cur?.descIt} /></label>
          <label className="keyf sky-wide"><span>Descrizione (inglese)</span><textarea name="descEn" rows={3} defaultValue={cur?.descEn} /></label>
        </div>
        <p className="reg-acts"><button className="btn small"><Save size={15} /> Salva</button><Link className="btn small ghost" href="/admin/oggetti-cielo">Annulla</Link></p>
      </form>
    </section>
  );
}
