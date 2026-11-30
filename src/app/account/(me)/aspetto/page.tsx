import type { Metadata } from "next";
import { cookies } from "next/headers";
import { ThemeMode } from "../../theme-mode";
import { requireMe } from "../me";
import { COLOR_COOKIE, MODE_COOKIE, MODES, type Mode } from "@/lib/themes";
import { themeSettings } from "@/lib/theme-store";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Aspetto · Appearance", robots: { index: false, follow: false } };

export default async function Appearance() {
  const { lang } = await requireMe();
  const jar = await cookies(), savedMode = jar.get(MODE_COOKIE)?.value as Mode | undefined;
  const { all: themes, active: siteTheme } = await themeSettings();
  const savedColor = themes.find((x) => x.id === jar.get(COLOR_COOKIE)?.value)?.id ?? "";
  return <ThemeMode lang={lang} mode={savedMode && MODES.includes(savedMode) ? savedMode : "auto"} themes={themes} site={siteTheme} color={savedColor} />;
}
