import { redirect } from "next/navigation";
import { Eye, EyeOff, Orbit, Power, Trash2 } from "lucide-react";
import { isAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { LISTEN_S } from "@/lib/meteor";
import { deleteMeteorStation, toggleMeteorApproval, toggleMeteorStation } from "@/lib/meteor-actions";
import { METEOR_CLASSES } from "@/lib/meteor-validate";
import { ConfirmButton } from "../../confirm-button";
import { NewMeteorButton, RotateMeteorKeyButton } from "./forms";

export const dynamic = "force-dynamic";
const fmt = (d: Date | null | undefined) => (d ? d.toLocaleString("it-IT", { dateStyle: "short", timeStyle: "short", timeZone: "Europe/Rome" }) : "—");

export default async function MeteorStations() {
  if (!(await isAdmin())) redirect("/admin/login");
  const stations = await prisma.meteorStation.findMany({ orderBy: { stationId: "asc" } });
  const info = await Promise.all(stations.map(async (s) => {
    const [meteors, others, last] = await Promise.all([
      prisma.meteorEvent.count({ where: { stationId: s.id, cls: { in: [...METEOR_CLASSES] } } }),
      prisma.meteorEvent.count({ where: { stationId: s.id, cls: { notIn: [...METEOR_CLASSES] } } }),
      prisma.meteorEvent.findFirst({ where: { stationId: s.id }, orderBy: { tsStart: "desc" }, select: { tsStart: true } }),
    ]);
    return { s, meteors, others, last: last?.tsStart ?? null, online: !!s.statusAt && Date.now() - s.statusAt.getTime() <= LISTEN_S * 1000 };
  }));
  return (
    <div className="adm">
      <div className="ahead"><div><h1>Stazioni Meteor</h1>
        <p className="meta">Radar meteorico (GRAVES, 143,050 MHz) mostrato in <a href="/dashboard/meteors">Dashboard › Meteors</a>. Ogni stazione ha una chiave API personale: nel database resta solo l&apos;hash, quindi non si può rileggere. Se la perdi, generane una nuova. Come collegare il Raspberry: <code>docs/meteor-station/README.md</code>.</p></div><NewMeteorButton /></div>
      <section className="acard"><div className="arows">
        {info.length === 0 && <p className="meta apad">Nessuna stazione ancora.</p>}
        {info.map(({ s, meteors, others, last, online }) => (
          <div key={s.id} className="drow rfi-row">
            <div className="rfi-info">
              <Orbit size={15} /> <b>{s.name}</b> <code>{s.stationId}</code>{" "}
              <span className={`badge ${!s.active ? "draft" : online ? "ok" : "draft"}`}>{!s.active ? "Disattivata" : online ? "In ascolto" : "Non raggiungibile"}</span>
              {!s.approved && <span className="badge draft">Nascosta nella dashboard</span>}
              <p>{s.location ? `${s.location} · ` : ""}{s.lat !== null && s.lon !== null ? `${s.lat.toFixed(4)}, ${s.lon.toFixed(4)}${s.altM !== null ? ` · ${s.altM} m` : ""} · ` : ""}creata il {fmt(s.createdAt)} · ultimo invio: {fmt(s.lastSeenAt)} · {meteors.toLocaleString("it-IT")} meteore{others ? ` · ${others.toLocaleString("it-IT")} frammentazioni` : ""}{last ? ` · ultima il ${fmt(last)}` : ""}</p>
            </div>
            <div className="rfi-acts">
              <form action={toggleMeteorApproval}><input type="hidden" name="id" value={s.id} />
                <button className="ibtn" title={s.approved ? "Nascondi nella dashboard" : "Mostra nella dashboard"} aria-label={s.approved ? "Nascondi nella dashboard" : "Mostra nella dashboard"}>{s.approved ? <EyeOff size={17} /> : <Eye size={17} />}</button></form>
              <RotateMeteorKeyButton id={s.id} name={s.name} />
              <form action={toggleMeteorStation}><input type="hidden" name="id" value={s.id} />
                <button className="ibtn" title={s.active ? "Disattiva (rifiuta i nuovi invii)" : "Riattiva"} aria-label={s.active ? "Disattiva la stazione" : "Riattiva la stazione"}><Power size={17} /></button></form>
              <form><input type="hidden" name="id" value={s.id} />
                <ConfirmButton className="ibtn danger" title="Elimina" aria-label="Elimina la stazione" formAction={deleteMeteorStation} message={`Eliminare la stazione "${s.name}" e tutte le sue meteore?`}><Trash2 size={17} /></ConfirmButton></form>
            </div>
          </div>
        ))}
      </div></section>
    </div>
  );
}
