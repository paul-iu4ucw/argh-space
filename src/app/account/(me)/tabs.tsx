"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Award, Lock, Palette, Radio, User } from "lucide-react";

const TXT = {
  it: { nav: "Sezioni del profilo", profile: "Profilo", look: "Aspetto", stations: "Stazioni", certs: "Attestati", security: "Sicurezza" },
  en: { nav: "Profile sections", profile: "Profile", look: "Appearance", stations: "Stations", certs: "Certificates", security: "Security" },
} as const;
const TABS = [["/account", "profile", User], ["/account/aspetto", "look", Palette], ["/account/stazioni", "stations", Radio], ["/account/attestati", "certs", Award], ["/account/sicurezza", "security", Lock]] as const;

export function AccountTabs({ lang }: { lang: "it" | "en" }) {
  const T = TXT[lang], path = usePathname();
  return (
    <nav className="acp-nav" aria-label={T.nav}>
      {TABS.map(([href, key, I]) => <Link key={href} href={href} aria-current={path === href ? "page" : undefined}><I size={17} /> {T[key]}</Link>)}
    </nav>
  );
}
