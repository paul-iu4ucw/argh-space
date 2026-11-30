import { CalendarDays, Globe, GraduationCap, Mail, MessageSquare, Radio, RadioTower, ShieldCheck, ShieldOff, User } from "lucide-react";
import { AccountShell } from "../shell";
import { AccountTabs } from "./tabs";
import { requireMe } from "./me";
import { prisma } from "@/lib/db";
import { commentText } from "@/lib/i18n/comments";
import { countryName, isRole, roleLabel } from "@/lib/roles";

export const dynamic = "force-dynamic";

const A = {
  it: { since: "Iscritto da", stations: "Stazioni", comments: "Commenti", on: "2FA attivo", off: "2FA non attivo" },
  en: { since: "Member since", stations: "Stations", comments: "Comments", on: "2FA on", off: "2FA off" },
} as const;
const initials = (n: string) => n.trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase() || "?";

/** Cornice comune delle sezioni del profilo: intestazione con i dati dell'utente e menu. */
export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const { user, lang } = await requireMe();
  const [stationsN, commentsN] = await Promise.all([
    prisma.rfiStation.count({ where: { ownerId: user.id } }),
    prisma.comment.count({ where: { userId: user.id } }),
  ]);
  const X = A[lang], role = isRole(user.role) ? roleLabel[lang][user.role] : "", country = countryName(user.country, lang);
  return (
    <AccountShell>
      <div className="acct acp">
        <header className="acp-hero">
          <div className="acp-av" aria-hidden="true">{initials(user.name)}</div>
          <div className="acp-id">
            <p className="acp-eyebrow">{commentText[lang].myAccount}</p>
            <h1>{user.name}</h1>
            <p className="acp-mail"><Mail size={15} /> {user.email}</p>
            <div className="acp-chips">
              {role && <span className="acp-chip"><User size={14} /> {role}</span>}
              {user.callsign && <span className="acp-chip mono"><RadioTower size={14} /> {user.callsign}{user.club ? ` · ${user.club}` : ""}</span>}
              {user.institute && <span className="acp-chip"><GraduationCap size={14} /> {user.institute}</span>}
              {country && <span className="acp-chip"><Globe size={14} /> {country}</span>}
              <span className={`acp-chip ${user.totpEnabled ? "ok" : ""}`}>{user.totpEnabled ? <ShieldCheck size={14} /> : <ShieldOff size={14} />} {user.totpEnabled ? X.on : X.off}</span>
            </div>
          </div>
          <dl className="acp-stats">
            <div><dt><CalendarDays size={13} /> {X.since}</dt><dd>{user.createdAt.toLocaleDateString(lang === "en" ? "en-GB" : "it-IT", { month: "short", year: "numeric", timeZone: "Europe/Rome" })}</dd></div>
            <div><dt><Radio size={13} /> {X.stations}</dt><dd>{stationsN}</dd></div>
            <div><dt><MessageSquare size={13} /> {X.comments}</dt><dd>{commentsN}</dd></div>
          </dl>
        </header>
        <div className="acp-body">
          <AccountTabs lang={lang} />
          <div className="acp-main">{children}</div>
        </div>
      </div>
    </AccountShell>
  );
}
