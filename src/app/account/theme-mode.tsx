"use client";
import { useTransition } from "react";
import { Monitor, Moon, Palette, Sun } from "lucide-react";
import { setThemeColor, setThemeMode } from "@/lib/theme-actions";
import type { Mode, Theme } from "@/lib/themes";

const T = {
  it: { title: "Aspetto", lead: "Automatico segue l'impostazione del tuo dispositivo. La scelta vale su questo browser.", auto: "Automatico", light: "Chiaro", dark: "Scuro", color: "Colore del tema" },
  en: { title: "Appearance", lead: "Automatic follows your device setting. The choice applies to this browser.", auto: "Automatic", light: "Light", dark: "Dark", color: "Theme colour" },
} as const;
// i temi di serie hanno il nome in italiano; quelli creati dall'amministratore restano come li ha chiamati
const EN: Record<string, string> = { default: "Blue night", ciano: "Cyan ring", "via-lattea": "Milky Way", nucleo: "Galactic core" };

const MODE_ICON = { auto: Monitor, light: Sun, dark: Moon } as const;
const Swatch = ({ t }: { t: Theme }) => <span className="theme-sw" aria-hidden="true"><i style={{ background: t.bg }} /><i style={{ background: t.acc }} /><i style={{ background: t.acc2 }} /></span>;

export function ThemeMode({ lang, mode, themes, site, color }: { lang: "it" | "en"; mode: Mode; themes: Theme[]; site: Theme; color: string }) {
  const name = (x: Theme) => (lang === "en" && !x.custom ? EN[x.id] ?? x.name : x.name);
  const t = T[lang];
  const [pending, start] = useTransition();
  // senza una scelta valida si vede il tema del sito (di norma «Predefinito»): è quello che risulta selezionato
  const current = themes.some((x) => x.id === color) ? color : site.id;
  return (
    <div className="tfbox">
      <h3><Palette size={18} /> {t.title}</h3>
      <p className="meta">{t.lead}</p>
      <div className="upop-tabs" role="radiogroup" aria-label={t.title}>
        {(["auto", "light", "dark"] as const).map((m) => {
          const I = MODE_ICON[m];
          return <button key={m} type="button" role="radio" aria-checked={mode === m} aria-selected={mode === m} disabled={pending} onClick={() => start(() => setThemeMode(m))}><I size={15} /> {t[m]}</button>;
        })}
      </div>
      <p className="tf-sub">{t.color}</p>
      <div className="theme-grid" role="radiogroup" aria-label={t.color}>
        {themes.map((x) => (
          <label key={x.id} className="theme-opt">
            {/* scegliere il tema del sito toglie la preferenza personale: si continua a seguire il sito */}
            <input type="radio" name="color" checked={current === x.id} disabled={pending} onChange={() => start(() => setThemeColor(x.id === site.id ? "" : x.id))} />
            <Swatch t={x} />
            <span>{name(x)}</span>
          </label>
        ))}
      </div>
    </div>
  );
}
