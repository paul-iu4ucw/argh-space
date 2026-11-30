"use client";
import { useTransition } from "react";
import { setThemeMode } from "@/lib/theme-actions";
import type { Mode } from "@/lib/themes";

const T = {
  it: { title: "Aspetto", lead: "Automatico segue l'impostazione del tuo dispositivo. La scelta vale su questo browser.", auto: "Automatico", light: "Chiaro", dark: "Scuro" },
  en: { title: "Appearance", lead: "Automatic follows your device setting. The choice applies to this browser.", auto: "Automatic", light: "Light", dark: "Dark" },
} as const;

export function ThemeMode({ lang, mode }: { lang: "it" | "en"; mode: Mode }) {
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
    </div>
  );
}
