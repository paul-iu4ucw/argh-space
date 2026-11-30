import { cache } from "react";
import { prisma } from "./db";
import { CUSTOM_KEY, THEME_KEY, THEMES, parseCustom } from "./themes";

/** Elenco dei temi e tema attivo, una lettura per richiesta. Se il database non risponde vale il predefinito. */
export const themeSettings = cache(async () => {
  let rows: { key: string; value: string }[] = [];
  try { rows = await prisma.setting.findMany({ where: { key: { in: [THEME_KEY, CUSTOM_KEY] } } }); } catch {}
  const v = (k: string) => rows.find((r) => r.key === k)?.value;
  const all = [...THEMES, ...parseCustom(v(CUSTOM_KEY))];
  // un tema poi eliminato torna al predefinito
  return { all, active: all.find((t) => t.id === v(THEME_KEY)) ?? THEMES[0] };
});
