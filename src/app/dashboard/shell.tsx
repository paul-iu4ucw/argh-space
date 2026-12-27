import type { ReactNode } from "react";
import { LayoutDashboard, Orbit, SatelliteDish, SlidersHorizontal } from "lucide-react";
import { Logo } from "../logo";
import { LangSelect } from "../lang-select";
import { MenuToggle } from "../menu-toggle";
import { UserMenu } from "../user-menu";
import { CookieSettings } from "../cookie-settings";
import { getContent, wikiUrl } from "@/lib/i18n";
import { currentUser } from "@/lib/user-auth";
import { Wrench } from "lucide-react";
import { isAdmin } from "@/lib/auth";
import { closedSections, type DashSection } from "@/lib/section-maintenance";
import { publicSite } from "@/lib/seo";

/**
 * Struttura della dashboard: la stessa della wiki (intestazione, hamburger e pannello laterale con le voci in riga).
 * La barra laterale per ora ha due voci, Interferenze RF e Preferenze; le sezioni future si aggiungono qui.
 */
const SECTION: Record<"dashboard" | "telescope" | "meteors" | "settings", DashSection> = { telescope: "radiotelescopio", dashboard: "interferenze", meteors: "meteors", settings: "preferenze" };
const CLOSED = {
  it: { title: "Sezione in manutenzione", p: "Questa pagina è temporaneamente non disponibile. Riprova più tardi.", admin: "Sezione in manutenzione: i visitatori non la vedono." },
  en: { title: "Section under maintenance", p: "This page is temporarily unavailable. Please try again later.", admin: "Section under maintenance: visitors cannot see it." },
} as const;

export async function DashShell({ active, children }: { active: "dashboard" | "telescope" | "meteors" | "settings"; children: ReactNode }) {
  const { lang, t } = await getContent();
  const me = await currentUser().catch(() => null);
  // pagina in manutenzione: gli altri vedono solo l'avviso (il contenuto non viene inviato), l'amministratore la vede con una nota
  const closedList = await closedSections();
  const closed = closedList.includes(SECTION[active]);
  // l'amministratore vede anche le sezioni chiuse (con l'avviso); gli altri non le trovano nell'elenco
  const admin = closedList.length > 0 && (await isAdmin().catch(() => false));
  const shown = (k: keyof typeof SECTION) => k === active || admin || !closedList.includes(SECTION[k]);
  const M = CLOSED[lang === "en" ? "en" : "it"];
  const site = publicSite;
  const T = lang === "en" ? { dash: "RF interference", scope: "Radio telescope (1 m)", meteors: "Meteors", settings: "Preferences" } : { dash: "Interferenze RF", scope: "Radiotelescopio (1 m)", meteors: "Meteore", settings: "Preferenze" };
  const items = (
    <>
      <a href={`${site}/`}>{t.ui.nav.home}</a>
      <span className="msep" aria-hidden />
      <a href="/dashboard" className="on" aria-current="page">Dashboard</a>
      <a href={wikiUrl}>{t.ui.nav.wiki}</a>
      <span className="msep" aria-hidden />
      <LangSelect current={lang} label={t.ui.langLabel} />
      <UserMenu lang={lang} user={me ? { name: me.name } : null} />
    </>
  );
  return (
    <>
      <header className="nav">
        <a href="/" className="brand"><Logo size={48} /><span>A.R.G.H. <em>Dashboard</em></span></a>
        <nav className="anav">{items}</nav>
        <MenuToggle label="Menu" />
      </header>
      <div className="wiki dashw">
        <aside className="side">
          <div className="side-body">
            <div className="side-extra">{items}</div>
            {shown("telescope") && <a href="/dashboard/radiotelescopio" className={`grp-h${active === "telescope" ? " cur" : ""}`} aria-current={active === "telescope" ? "page" : undefined}><SatelliteDish size={16} /><span>{T.scope}</span></a>}
            {shown("meteors") && <a href="/dashboard/meteors" className={`grp-h${active === "meteors" ? " cur" : ""}`} aria-current={active === "meteors" ? "page" : undefined}><Orbit size={16} /><span>{T.meteors}</span></a>}
            {shown("dashboard") && <a href="/dashboard/interferenze" className={`grp-h${active === "dashboard" ? " cur" : ""}`} aria-current={active === "dashboard" ? "page" : undefined}><LayoutDashboard size={16} /><span>{T.dash}</span></a>}
            <a href="/dashboard/preferenze" className={`grp-h${active === "settings" ? " cur" : ""}`} aria-current={active === "settings" ? "page" : undefined}><SlidersHorizontal size={16} /><span>{T.settings}</span></a>
          </div>
        </aside>
        <main className={`doc${active === "meteors" || active === "telescope" ? " doc-flush" : ""}`}>
          {!closed ? children : admin ? (
            <><p className="flash err" role="status">{M.admin} <a href="/admin/impostazioni/manutenzione"><u>Impostazioni</u></a></p>{children}</>
          ) : (
            <div className="dash"><section className="dsh-soon"><Wrench size={46} /><h1>{M.title}</h1><p>{M.p}</p></section></div>
          )}
        </main>
      </div>
      <footer className="foot">
        <span>© {new Date().getFullYear()} A.R.G.H. · Astronomical Radio Ground Hub · <a href="https://github.com/paul-iu4ucw/argh-space/" target="_blank" rel="noopener noreferrer">{lang === "en" ? "Frontend source code on GitHub" : "Codice del frontend su GitHub"}</a></span>
        <span className="flinks"><a href="/privacy">Privacy</a><a href="/cookie">Cookie</a><CookieSettings label={lang === "en" ? "Cookie settings" : "Impostazioni cookie"} /></span>
      </footer>
    </>
  );
}
