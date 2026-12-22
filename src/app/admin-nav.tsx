"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity, BookOpen, ChevronDown, Database, ExternalLink, GraduationCap, LayoutDashboard, ListChecks, MessageSquare, Newspaper, Orbit, Palette, Radio, Settings, Star, ShieldCheck, ToggleRight, Users, Wrench } from "lucide-react";

/** Menu laterale dell'area admin, in stile WordPress: sezioni, con i gruppi della wiki sotto "Wiki". */
export function AdminNav({ counts, extra }: { counts: { users: number; comments: number }; extra?: React.ReactNode }) {
  const path = usePathname();
  const on = (href: string) => (href === "/admin" ? path === "/admin" : path === href || path.startsWith(href + "/"));
  const item = (href: string, icon: React.ReactNode, label: string, n?: number, active = on(href)) => (
    <Link href={href} className={active ? "on" : ""} aria-current={path === href ? "page" : undefined}>{icon}<span>{label}</span>{n ? <em>{n}</em> : null}</Link>
  );
  /** Voce con sottomenu: si apre quando ci si trova in una delle sue pagine. */
  const tree = (href: string, icon: React.ReactNode, label: string, open: boolean, children: React.ReactNode) => (
    <>
      <Link href={href} className={open ? "parent open" : "parent"} aria-expanded={open}>{icon}<span>{label}</span><ChevronDown size={15} className="chev" aria-hidden /></Link>
      {open && <div className="asub">{children}</div>}
    </>
  );
  const sub = (href: string, icon: React.ReactNode, label: string, active = on(href)) => (
    <Link key={href} href={href} className={active ? "on" : ""} aria-current={path === href ? "page" : undefined}>{icon} {label}</Link>
  );
  return (
    <aside className="aside">
      <nav aria-label="Admin">
        {item("/admin", <LayoutDashboard size={17} />, "Panoramica")}

        <p className="agroup">Contenuti</p>
        {item("/admin/wiki", <BookOpen size={17} />, "Wiki", undefined, on("/admin/wiki") || on("/admin/page"))}
        {item("/admin/novita", <Newspaper size={17} />, "Novità ed eventi")}
        {item("/admin/percorso", <GraduationCap size={17} />, "Percorso")}

        <p className="agroup">Persone</p>
        {item("/admin/utenti", <Users size={17} />, "Utenti", counts.users)}
        {item("/admin/commenti", <MessageSquare size={17} />, "Commenti da approvare", counts.comments)}

        <p className="agroup">Radio</p>
        {item("/admin/registrazioni", <Database size={17} />, "Registrazioni")}
        {item("/admin/oggetti-cielo", <Star size={17} />, "Oggetti del cielo")}
        {item("/admin/meteors", <Orbit size={17} />, "Meteors")}
        {tree("/admin/rfi", <Activity size={17} />, "Monitoraggio RFI", on("/admin/rfi"), <>
          {sub("/admin/rfi", <LayoutDashboard size={13} />, "Riepilogo", path === "/admin/rfi")}
          {sub("/admin/rfi/stazioni", <Radio size={13} />, "Stazioni")}
          {sub("/admin/rfi/rapporti", <ListChecks size={13} />, "Rapporti")}
        </>)}

        <p className="agroup">Sistema</p>
        {tree("/admin/impostazioni/aspetto", <Settings size={17} />, "Impostazioni", on("/admin/impostazioni"), <>
          {sub("/admin/impostazioni/aspetto", <Palette size={13} />, "Aspetto")}
          {sub("/admin/impostazioni/funzioni", <ToggleRight size={13} />, "Funzioni del sito")}
          {sub("/admin/impostazioni/manutenzione", <Wrench size={13} />, "Manutenzione")}
        </>)}
        {item("/admin/sicurezza", <ShieldCheck size={17} />, "Sicurezza (2FA)")}

        <p className="agroup">Apri</p>
        <a href="/" target="_blank" rel="noreferrer"><ExternalLink size={17} /><span>Sito</span></a>
        <a href="/wiki" target="_blank" rel="noreferrer"><ExternalLink size={17} /><span>Wiki</span></a>
        {extra && <div className="aextra">{extra}</div>}
      </nav>
    </aside>
  );
}
