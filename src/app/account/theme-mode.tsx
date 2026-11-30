"use client";
import { useTransition } from "react";
import { setThemeColor, setThemeMode } from "@/lib/theme-actions";
import type { Mode, Theme } from "@/lib/themes";

const T = {
  it: { title: "Aspetto", lead: "Automatico segue l'impostazione del tuo dispositivo. La scelta vale su questo browser.", auto: "Automatico", light: "Chiaro", dark: "Scuro", color: "Colore del tema", site: "Come il sito", now: "ora" },
  en: { title: "Appearance", lead: "Automatic follows your device setting. The choice applies to this browser.", auto: "Automatic", light: "Light", dark: "Dark", color: "Theme colour", site: "Site default", now: "currently" },
} as const;
// i temi di serie hanno il nome in italiano; quelli creati dall'amministratore restano come li ha chiamati
const EN: Record<string, string> = { default: "Blue night", ciano: "Cyan ring", "via-lattea": "Milky Way", nucleo: "Galactic core" };

const Swatch = ({ t }: { t: Theme }) => <span className="theme-sw" aria-hidden="true"><i style={{ background: t.bg }} /><i style={{ background: t.acc }} /><i style={{ background: t.acc2 }} /></span>;

export function ThemeMode({ lang, mode, themes, site, color }: { lang: "it" | "en"; mode: Mode; themes: Theme[]; site: Theme; color: string }) {
  const name = (x: Theme) => (lang === "en" && !x.custom ? EN[x.id] ?? x.name : x.name);
  const t = T[lang];
  const [pending, start] = useTransition();
  return (
    <div className="tfbox">
      <p><b>{t.title}</b></p>
      <p className="meta">{t.lead}</p>
      <div className="upop-tabs" role="radiogroup" aria-label={t.title}>
        {(["auto", "light", "dark"] as const).map((m) => (
          <button key={m} type="button" role="radio" aria-checked={mode === m} aria-selected={mode === m} disabled={pending} onClick={() => start(() => setThemeMode(m))}>{t[m]}</button>
        ))}
      </div>
      <p><b>{t.color}</b></p>
      <div className="theme-grid" role="radiogroup" aria-label={t.color}>
        {[null, ...themes].map((x) => {
          const id = x?.id ?? "";
          return (
            <label key={id} className="theme-opt">
              <input type="radio" name="color" checked={color === id} disabled={pending} onChange={() => start(() => setThemeColor(id))} />
              <Swatch t={x ?? site} />
              <span>{x ? name(x) : t.site}{!x && <small>{t.now}: {name(site)}</small>}</span>
            </label>
          );
        })}
      </div>
    </div>
  );
}
