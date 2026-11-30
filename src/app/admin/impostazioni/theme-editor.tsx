"use client";
import { useState, type CSSProperties } from "react";
import { createTheme } from "@/lib/theme-actions";
import { darkVars, lightVars } from "@/lib/themes";

const asStyle = (v: Record<string, string>) => Object.fromEntries(Object.entries(v).map(([k, x]) => ["--" + k, x])) as CSSProperties;

function Preview({ title, vars }: { title: string; vars: Record<string, string> }) {
  return (
    <div className="tprev" style={asStyle(vars)}>
      <small>{title}</small>
      <b>Esplora l&apos;Universo</b>
      <p>Testo di esempio con un <em>collegamento</em>.</p>
      <span>Pulsante</span>
    </div>
  );
}

export function ThemeEditor() {
  const [c, setC] = useState({ bg: "#050816", acc: "#29b6f6", acc2: "#8b6cff" });
  const field = (k: keyof typeof c, label: string) => (
    <label className="tcolor"><input type="color" name={k} value={c[k]} onChange={(e) => setC({ ...c, [k]: e.target.value })} /><span>{label}<small>{c[k]}</small></span></label>
  );
  return (
    <form action={createTheme} className="tedit">
      <label className="keyf">Nome del tema<input name="name" required minLength={2} maxLength={30} placeholder="Per esempio: Aurora" /></label>
      <div className="tcolors">{field("bg", "Sfondo scuro")}{field("acc", "Accento principale")}{field("acc2", "Secondo accento")}</div>
      <div className="tprevs"><Preview title="Scuro" vars={darkVars(c)} /><Preview title="Chiaro" vars={lightVars(c)} /></div>
      <p className="meta">Gli altri colori si calcolano da soli. Uno sfondo troppo chiaro viene scurito e un accento poco leggibile viene corretto: l&apos;anteprima mostra il risultato.</p>
      <div className="adlg-act"><button className="btn">Crea tema</button></div>
    </form>
  );
}
