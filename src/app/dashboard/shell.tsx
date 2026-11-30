import type { ReactNode } from "react";
import { LayoutDashboard, SatelliteDish, SlidersHorizontal } from "lucide-react";
import { Logo } from "../logo";
import { LangSelect } from "../lang-select";
import { MenuToggle } from "../menu-toggle";
import { UserMenu } from "../user-menu";
import { CookieSettings } from "../cookie-settings";
import { getContent, wikiUrl } from "@/lib/i18n";
import { currentUser } from "@/lib/user-auth";
import { publicSite } from "@/lib/seo";

/**
 * Struttura della dashboard: la stessa della wiki (intestazione, hamburger e pannello laterale con le voci in riga).
 * La barra laterale per ora ha due voci, Interferenze RF e Preferenze; le sezioni future si aggiungono qui.
 */
export async function DashShell({ active, children }: { active: "dashboard" | "telescope" | "settings"; children: ReactNode }) {
  const { lang, t } = await getContent();
  const me = await currentUser().catch(() => null);
  const site = publicSite;
  const T = lang === "en" ? { dash: "RF interference", scope: "Radio telescope", settings: "Preferences" } : { dash: "Interferenze RF", scope: "Radiotelescopio", settings: "Preferenze" };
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
            <a href="/dashboard/radiotelescopio" className={`grp-h${active === "telescope" ? " cur" : ""}`} aria-current={active === "telescope" ? "page" : undefined}><SatelliteDish size={16} /><span>{T.scope}</span></a>
            <a href="/dashboard/interferenze" className={`grp-h${active === "dashboard" ? " cur" : ""}`} aria-current={active === "dashboard" ? "page" : undefined}><LayoutDashboard size={16} /><span>{T.dash}</span></a>
            <a href="/dashboard/preferenze" className={`grp-h${active === "settings" ? " cur" : ""}`} aria-current={active === "settings" ? "page" : undefined}><SlidersHorizontal size={16} /><span>{T.settings}</span></a>
          </div>
        </aside>
        <main className="doc">{children}</main>
      </div>
      <footer className="foot">
        <span>© {new Date().getFullYear()} A.R.G.H. · Astronomical Radio Ground Hub · <a href="https://github.com/paul-iu4ucw/argh-space/" target="_blank" rel="noopener noreferrer">{lang === "en" ? "Frontend source code on GitHub" : "Codice del frontend su GitHub"}</a></span>
        <span className="flinks"><a href="/privacy">Privacy</a><a href="/cookie">Cookie</a><CookieSettings label={lang === "en" ? "Cookie settings" : "Impostazioni cookie"} /></span>
      </footer>
    </>
  );
}
