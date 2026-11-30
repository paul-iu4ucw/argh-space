// Temi del sito. Ogni tema ha una versione scura e una chiara.
// - Temi di serie: la versione scura è in globals.css (:root[data-theme="<id>"]), quella chiara si calcola qui.
// - Temi creati dall'amministratore (tabella settings, chiave "custom_themes"): si calcola tutto da sfondo e due accenti.
// Nessun import dal server: lo usa anche l'anteprima nel browser.

export type Theme = { id: string; name: string; description: string; bg: string; acc: string; acc2: string; custom?: boolean };

export const THEMES: Theme[] = [
  { id: "default", name: "Predefinito", description: "Blu notte con accenti azzurro e viola.", bg: "#050816", acc: "#29b6f6", acc2: "#8b6cff" },
  { id: "ciano", name: "Anello ciano", description: "Il ciano del cerchio del logo su un blu petrolio.", bg: "#02101a", acc: "#12cfe8", acc2: "#3d8bff" },
  { id: "via-lattea", name: "Via Lattea", description: "Viola e rosa della galassia nel cielo del logo.", bg: "#0b0618", acc: "#b78bfa", acc2: "#ec6fb8" },
  { id: "nucleo", name: "Nucleo galattico", description: "L'arancio caldo del centro della galassia, con rosa e prugna.", bg: "#100812", acc: "#ff9a5c", acc2: "#e0559b" },
];

export const THEME_KEY = "theme";
export const CUSTOM_KEY = "custom_themes";
export const MAX_CUSTOM = 12;
export const MODES = ["auto", "light", "dark"] as const;
export type Mode = (typeof MODES)[number];
export const MODE_COOKIE = "theme_mode";
/** Colore scelto dall'utente collegato; senza cookie vale il tema deciso dall'amministratore. */
export const COLOR_COOKIE = "theme_color";

export const isHex = (v: unknown): v is string => typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v);

// --- calcolo dei colori ---
const parse = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (c: number[]) => "#" + c.map((x) => Math.round(x).toString(16).padStart(2, "0")).join("");
const mix = (a: string, b: string, t: number) => { const x = parse(a), y = parse(b); return hex(x.map((v, i) => v + (y[i] - v) * t)); };
const lum = (h: string) => {
  const [r, g, b] = parse(h).map((v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const contrast = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
/** Sposta il colore verso `toward` finché si legge abbastanza sullo sfondo. */
const readable = (color: string, bg: string, min: number, toward: string) => {
  let c = color;
  for (let i = 0; i < 20 && contrast(c, bg) < min; i++) c = mix(c, toward, 0.1);
  return c;
};

type Vars = Record<string, string>;
const withRgb = (v: Vars) => {
  for (const k of ["acc", "acc2", "bg", "bg2", "deep"]) v[k + "-rgb"] = parse(v[k]).join(",");
  return v;
};

export function darkVars(t: Pick<Theme, "bg" | "acc" | "acc2">): Vars {
  let bg = t.bg;
  for (let i = 0; i < 20 && lum(bg) > 0.02; i++) bg = mix(bg, "#000000", 0.15); // lo sfondo scuro deve restare scuro
  const bg2 = mix(mix(bg, "#ffffff", 0.045), t.acc, 0.03), fg = mix("#ffffff", t.acc, 0.07);
  return withRgb({
    bg, bg2, fg, mute: mix(fg, bg, 0.25), line: mix(bg, t.acc, 0.22), deep: mix(bg, "#ffffff", 0.015), panel: mix(bg, "#ffffff", 0.03),
    acc: readable(t.acc, bg2, 4.5, "#ffffff"), acc2: readable(t.acc2, bg2, 3.5, "#ffffff"),
  });
}

export function lightVars(t: Pick<Theme, "acc" | "acc2">): Vars {
  const bg = mix("#ffffff", t.acc, 0.05), fg = mix("#121729", t.acc, 0.08);
  return withRgb({
    bg, bg2: "#ffffff", fg, mute: readable(mix(fg, "#ffffff", 0.3), bg, 4.8, "#000000"), line: mix("#ffffff", mix(t.acc, "#33415c", 0.45), 0.22),
    deep: mix("#ffffff", t.acc, 0.08), panel: "#ffffff",
    acc: readable(t.acc, bg, 4.6, "#000000"), acc2: readable(t.acc2, bg, 4.6, "#000000"),
    "fg-strong": mix(fg, "#000000", 0.35), "fg-soft": mix(fg, "#ffffff", 0.1), "ink-rgb": "0,0,0",
    code: readable(t.acc, bg, 6, "#000000"), shadow: "rgba(25,35,75,.18)", ok: "#15803d", warn: "#92600a", err: "#b91c1c", stars: "0",
  });
}

const block = (v: Vars, scheme: "light" | "dark") => Object.entries(v).map(([k, x]) => `--${k}:${x}`).join(";") + `;color-scheme:${scheme}`;

/** Regole da aggiungere alla pagina per il tema attivo. Gli id e i colori sono già controllati. */
export function themeCss(t: Theme) {
  const sel = `:root[data-theme="${t.id}"]`, light = block(lightVars(t), "light");
  return (t.custom ? `${sel}{${block(darkVars(t), "dark")}}` : "")
    + `${sel}[data-mode="light"]{${light}}@media (prefers-color-scheme:light){${sel}[data-mode="auto"]{${light}}}`;
}

/** Temi creati dall'amministratore, letti dal JSON salvato: le voci non valide si scartano. */
export function parseCustom(json: string | undefined): Theme[] {
  try {
    const list: unknown = JSON.parse(json || "[]");
    if (!Array.isArray(list)) return [];
    return list
      .filter((t) => t && /^c-[a-z0-9]+$/.test(t.id) && typeof t.name === "string" && isHex(t.bg) && isHex(t.acc) && isHex(t.acc2))
      .map((t) => ({ id: t.id, name: t.name, description: "Creato dall'amministratore.", bg: t.bg, acc: t.acc, acc2: t.acc2, custom: true }));
  } catch { return []; }
}
