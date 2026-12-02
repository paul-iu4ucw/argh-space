import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldOff, Undo2, MailCheck, MailQuestion, Megaphone } from "lucide-react";
import { isAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { purgeExpiredUsers, unverifiedDeleteAt } from "@/lib/purge";
import { roleLabel, countryName, countryList, type Role } from "@/lib/roles";
import { UserPopup, type MailRow } from "./user-popup";
import { adminResetUser2fa, adminCancelDeletion } from "@/lib/actions";
import { ConfirmButton } from "../../confirm-button";
import { fmtDate } from "@/lib/wikibase";

export const dynamic = "force-dynamic";

/** "tra 2 giorni e 5 ore" / "tra 5 ore" / "tra meno di un'ora" */
function left(d: Date) {
  const h = Math.max(0, Math.ceil((d.getTime() - Date.now()) / 3600_000));
  if (h < 1) return "tra meno di un'ora";
  const g = Math.floor(h / 24), o = h % 24;
  return `tra ${g ? `${g} ${g === 1 ? "giorno" : "giorni"}${o ? ` e ${o} ${o === 1 ? "ora" : "ore"}` : ""}` : `${o} ${o === 1 ? "ora" : "ore"}`}`;
}

const when = (d: Date) => d.toLocaleString("it-IT", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Rome" });
/** Online = ha aperto una pagina negli ultimi 5 minuti. */
const isOnline = (d: Date | null) => !!d && Date.now() - d.getTime() < 5 * 60_000;

const initials = (name: string) => name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase();

/** "3 minuti fa", "ieri", "2 mesi fa" */
function ago(d: Date) {
  const min = Math.round((d.getTime() - Date.now()) / 60_000), rtf = new Intl.RelativeTimeFormat("it-IT", { numeric: "auto" });
  if (min > -60) return rtf.format(min, "minute");
  if (min > -60 * 24) return rtf.format(Math.round(min / 60), "hour");
  if (min > -60 * 24 * 45) return rtf.format(Math.round(min / 1440), "day");
  return rtf.format(Math.round(min / 43_200), "month");
}

const kinds: Record<string, string> = { verify: "Conferma email", reminder: "Promemoria di conferma", admin_verify: "Conferma rinviata dall'admin", reset: "Reimposta password", email_change: "Conferma nuovo indirizzo" };
const newsStatus: Record<string, string> = { pending: "In coda", sending: "In invio", sent: "Inviata", failed: "Non riuscita", skipped: "Saltata" };

/** Storico per utente: email di servizio e novità. null se la tabella del registro non c'è ancora. */
async function mailHistory(users: { id: number; email: string }[]) {
  const ids = users.map((u) => u.id);
  let logs;
  try { logs = await prisma.emailLog.findMany({ where: { userId: { in: ids } } }); }
  catch (e) { console.error("registro email", e); return null; }
  const news = await prisma.postMail.findMany({ where: { userId: { in: ids } }, include: { post: { select: { title: true } } } });
  const address = new Map(users.map((u) => [u.id, u.email]));
  const rows = [
    ...logs.map((l) => ({ userId: l.userId, at: l.createdAt, key: `l${l.id}`, what: kinds[l.kind] ?? l.kind, to: l.to, status: l.ok ? "Inviata" : "Non riuscita", ok: l.ok, error: l.error ?? undefined })),
    // per le novità l'indirizzo non è registrato: si mostra quello attuale
    ...news.map((n) => ({ userId: n.userId, at: n.sentAt ?? n.createdAt, key: `n${n.id}`, what: `Novità: ${n.post.title}`, to: address.get(n.userId)!, status: newsStatus[n.status] ?? n.status, ok: n.status === "sent", error: n.error ?? undefined })),
  ].sort((a, b) => b.at.getTime() - a.at.getTime());
  const by = new Map<number, MailRow[]>(users.map((u) => [u.id, []]));
  for (const { userId, at, ...r } of rows) by.get(userId)?.push({ ...r, when: when(at) });
  return by;
}

export default async function Utenti({ searchParams }: { searchParams: Promise<{ s?: string }> }) {
  if (!(await isAdmin())) redirect("/admin/login");
  await purgeExpiredUsers(); // gli account con l'attesa finita vengono eliminati qui, oltre che dal cron giornaliero
  const { s } = await searchParams;
  const tab = s === "eliminazione" ? "eliminazione" : "attivi";
  const all = await prisma.user.findMany({ orderBy: { createdAt: "desc" }, include: { _count: { select: { comments: true } } } });
  const active = all.filter((u) => !u.deleteAt), leaving = all.filter((u) => u.deleteAt).sort((a, b) => a.deleteAt!.getTime() - b.deleteAt!.getTime());
  const users = tab === "attivi" ? active : leaving;
  const online = active.filter((u) => isOnline(u.lastSeenAt)).length;
  const history = await mailHistory(users), countries = countryList("it");
  return (
    <div className="adm wide">
      <div className="ahead"><div><h1>Utenti</h1><p className="meta">Lettori registrati alla wiki ({active.length} attivi, {online} online ora, di cui {active.filter((u) => u.mailConsent).length} con consenso a ricevere email su eventi e pubblicazioni). L&apos;amministratore è gestito a parte, in Sicurezza.</p></div></div>
      <div className="ctabs2" role="tablist">
        <Link href="/admin/utenti" role="tab" aria-selected={tab === "attivi"} className={tab === "attivi" ? "on" : ""}>Attivi <em>{active.length}</em></Link>
        <Link href="/admin/utenti?s=eliminazione" role="tab" aria-selected={tab === "eliminazione"} className={tab === "eliminazione" ? "on" : ""}>In eliminazione <em>{leaving.length}</em></Link>
      </div>
      {tab === "eliminazione" && <p className="meta">Hanno chiesto di eliminare l&apos;account: restano 72 ore, poi vengono cancellati con tutti i loro commenti. Se rientrano prima, l&apos;eliminazione si annulla da sola. I loro commenti sono già nascosti.</p>}
      {users.length === 0 &&<div className="aempty"><h3>{tab === "attivi" ? "Nessun utente" : "Nessun account in eliminazione"}</h3><p>{tab === "attivi" ? "Chi si registra per commentare compare qui." : "Qui compaiono gli utenti che eliminano il proprio profilo."}</p></div>}
      {users.length > 0 && (
        <div className="acard utable">
          <table>
            <thead>
              <tr><th>Utente</th><th>Profilo</th><th>Iscritto</th><th>{tab === "attivi" ? "Ultimo accesso" : "Eliminazione"}</th><th className="num">Commenti</th><th>Stato</th><th><span className="sr">Azioni</span></th></tr>
            </thead>
            <tbody>
              {users.map((u) => {
                const on = !u.deleteAt && isOnline(u.lastSeenAt);
                return (
                  <tr key={u.id}>
                    <td className="who">
                      <span className={on ? "av on" : "av"} aria-hidden>{initials(u.name)}</span>
                      <span><b>{u.name}</b><small>{u.email}</small></span>
                    </td>
                    <td data-l="Profilo">
                      {u.role ? roleLabel.it[u.role as Role] ?? u.role : "—"}
                      <small>{[u.institute, u.callsign, u.club].filter(Boolean).join(" · ")}</small>
                      <small>{[countryName(u.country, "it"), u.locale === "en" ? "English" : "Italiano"].filter(Boolean).join(" · ")}</small>
                    </td>
                    <td data-l="Iscritto" className="nw">{fmtDate(u.createdAt)}</td>
                    {u.deleteAt
                      ? <td data-l="Eliminazione">{left(u.deleteAt)}</td>
                      : <td data-l="Ultimo accesso">
                          {on ? <span className="badge ok">● Online</span> : u.lastSeenAt ? ago(u.lastSeenAt) : <span className="meta">mai registrato</span>}
                          {u.lastSeenAt && <small>{when(u.lastSeenAt)}</small>}
                        </td>}
                    <td data-l="Commenti" className="num">{u._count.comments}</td>
                    <td data-l="Stato">
                      {!u.deleteAt && (
                        <span className="flags">
                          {u.emailVerifiedAt
                            ? <span className="badge ok mailst" role="img" title="Email confermata" aria-label="Email confermata"><MailCheck size={15} /></span>
                            : <span className="badge draft mailst" role="img" title="Email da confermare" aria-label="Email da confermare"><MailQuestion size={15} /></span>}
                          {u.mailConsent
                            ? <span className="badge lang mailst" role="img" title="Ha acconsentito a ricevere email su eventi e pubblicazioni" aria-label="Consenso alle comunicazioni dato"><Megaphone size={15} /></span>
                            : <span className="badge no mailst" role="img" title="Non ha acconsentito a ricevere email su eventi e pubblicazioni" aria-label="Consenso alle comunicazioni non dato"><Megaphone size={15} /></span>}
                          {u.totpEnabled && <span className="badge lang mailst">2FA</span>}
                        </span>
                      )}
                    </td>
                    <td className="end">
                      <div className="acts">
                        <UserPopup countries={countries} mails={history ? history.get(u.id) ?? [] : null} u={{
                          id: u.id, name: u.name, email: u.email, role: u.role ?? "", institute: u.institute ?? "", callsign: u.callsign ?? "", club: u.club ?? "",
                          country: u.country ?? "", locale: u.locale, mailConsent: u.mailConsent,
                          verified: !!u.emailVerifiedAt, leaving: !!u.deleteAt, comments: u._count.comments,
                          info: [
                            ["Iscritto il", when(u.createdAt)],
                            ["Ultimo accesso", u.lastSeenAt ? when(u.lastSeenAt) : "—"],
                            ["Email confermata", u.emailVerifiedAt ? when(u.emailVerifiedAt) : "No"],
                            ["Privacy accettata", u.privacyAcceptedAt ? when(u.privacyAcceptedAt) : "—"],
                            ["2FA", u.totpEnabled ? "Attivo" : "Non attivo"],
                            ["Commenti", String(u._count.comments)],
                            ...(u.deleteAt || !u.emailVerifiedAt
                              ? [["Eliminazione automatica", left(u.deleteAt ?? unverifiedDeleteAt(u.createdAt))] as [string, string]]
                              : []),
                          ],
                        }} />
                        {u.deleteAt && (
                          <form action={adminCancelDeletion}><input type="hidden" name="id" value={u.id} />
                            <button className="ibtn" title="Annulla l'eliminazione" aria-label="Annulla l'eliminazione"><Undo2 size={16} /></button></form>
                        )}
                        {!u.deleteAt && u.totpEnabled && (
                          <form action={adminResetUser2fa}><input type="hidden" name="id" value={u.id} />
                            <ConfirmButton className="ibtn" title="Disattiva il 2FA (utente che ha perso il telefono)" message={`Disattivare il 2FA di ${u.name}?`}><ShieldOff size={16} /></ConfirmButton></form>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
