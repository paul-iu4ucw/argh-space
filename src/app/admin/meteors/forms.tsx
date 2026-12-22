"use client";
import { useActionState, useState } from "react";
import { Check, KeyRound, Plus } from "lucide-react";
import { createMeteorStation, rotateMeteorKey, type MeteorKeyState } from "@/lib/meteor-actions";
import { CopyField, Modal } from "../rfi/forms";

const ERR = {
  id: "L'identificativo deve avere 3-41 caratteri: minuscole, numeri e trattini (es. argh-meteor-01).", name: "Il nome deve avere da 2 a 80 caratteri.",
  exists: "Esiste già una stazione con questo identificativo.", pos: "Latitudine o longitudine non valide.",
} as const;

/** Dopo la creazione o la rigenerazione: chiave e URL da copiare. La chiave non verrà mostrata di nuovo. */
function Result({ s, onClose }: { s: NonNullable<MeteorKeyState>; onClose: () => void }) {
  return (
    <div className="adlg-body">
      <div className="cpf-ok"><Check size={20} /><p>Stazione <b>{s.stationId}</b> pronta. Copia questi dati ora: <b>la chiave non verrà più mostrata</b>.</p></div>
      <CopyField label="URL dell'API" value={s.url!} />
      <CopyField label="Chiave API" value={s.key!} />
      <CopyField label="Variabili per il Raspberry (entrambe)" value={`ARGH_API_URL=${s.url}\nARGH_API_KEY=${s.key}`} />
      <p className="meta">Sul Raspberry del detector imposta <code>ARGH_API_URL</code> e <code>ARGH_API_KEY</code> (file di ambiente del servizio) e avvia <code>argh_meteor_sync.py</code>: la guida è in <code>docs/meteor-station/README.md</code> del repository.</p>
      <div className="adlg-act"><button type="button" className="btn" onClick={onClose}>Fatto</button></div>
    </div>
  );
}

function NewForm({ onClose }: { onClose: () => void }) {
  const [s, action, pending] = useActionState<MeteorKeyState, FormData>(createMeteorStation, null);
  if (s?.key) return <Result s={s} onClose={onClose} />;
  return (
    <form action={action} className="adlg-body">
      <p className="meta" style={{ margin: 0 }}>La stazione riceverà una chiave API personale. Località, latitudine, longitudine e quota sono facoltative.</p>
      <label className="keyf"><span>Identificativo</span><input name="station_id" placeholder="argh-meteor-01" required autoFocus /></label>
      <label className="keyf"><span>Nome</span><input name="name" placeholder="Meteor-Pi · Bibbiano" required /></label>
      <label className="keyf"><span>Località</span><input name="location" placeholder="Bibbiano (Reggio Emilia)" /></label>
      <div className="adlg-row">
        <label className="keyf"><span>Latitudine</span><input name="lat" inputMode="decimal" placeholder="44.67" /></label>
        <label className="keyf"><span>Longitudine</span><input name="lon" inputMode="decimal" placeholder="10.47" /></label>
        <label className="keyf"><span>Quota (m)</span><input name="alt" inputMode="decimal" placeholder="150" /></label>
      </div>
      {s?.error && <p className="cerr" role="alert">{ERR[s.error]}</p>}
      <div className="adlg-act"><button type="button" className="btn ghost" onClick={onClose}>Annulla</button><button className="btn" disabled={pending}><Plus size={16} /> {pending ? "Creo…" : "Crea stazione"}</button></div>
    </form>
  );
}

export function NewMeteorButton() {
  const [open, setOpen] = useState(false), [n, setN] = useState(0);
  const close = () => { setOpen(false); setN((v) => v + 1); };
  return (
    <>
      <button type="button" className="btn" onClick={() => setOpen(true)}><Plus size={16} /> Nuova stazione</button>
      <Modal open={open} onClose={close} title="Nuova stazione Meteor"><NewForm key={n} onClose={close} /></Modal>
    </>
  );
}

function RotateBody({ id, name, onClose }: { id: number; name: string; onClose: () => void }) {
  const [s, action, pending] = useActionState<MeteorKeyState, FormData>(rotateMeteorKey, null);
  if (s?.key) return <Result s={s} onClose={onClose} />;
  return (
    <form action={action} className="adlg-body">
      <input type="hidden" name="id" value={id} />
      <p>Vuoi generare una nuova chiave per <b>{name}</b>? <b>Quella attuale smette subito di funzionare</b>: dovrai aggiornare <code>ARGH_API_KEY</code> sul Raspberry.</p>
      <div className="adlg-act"><button type="button" className="btn ghost" onClick={onClose}>Annulla</button><button className="btn" disabled={pending}><KeyRound size={15} /> {pending ? "Genero…" : "Genera nuova chiave"}</button></div>
    </form>
  );
}

export function RotateMeteorKeyButton({ id, name }: { id: number; name: string }) {
  const [open, setOpen] = useState(false), [n, setN] = useState(0);
  const close = () => { setOpen(false); setN((v) => v + 1); };
  return (
    <>
      <button type="button" className="ibtn" title="Nuova chiave API" aria-label="Nuova chiave API" onClick={() => setOpen(true)}><KeyRound size={17} /></button>
      <Modal open={open} onClose={close} title="Nuova chiave API"><RotateBody key={n} id={id} name={name} onClose={close} /></Modal>
    </>
  );
}
