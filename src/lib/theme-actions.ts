"use server";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isAdmin } from "./auth";
import { currentUser } from "./user-auth";
import { prisma } from "./db";
import { sharedDomain } from "./cookie-domain";
import { themeSettings } from "./theme-store";
import { COLOR_COOKIE, CUSTOM_KEY, MAX_CUSTOM, MODE_COOKIE, MODES, THEME_KEY, isHex, type Mode } from "./themes";

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const done = () => { revalidatePath("/", "layout"); redirect("/admin/impostazioni/aspetto?ok=1"); };
async function guard() { if (!(await isAdmin())) redirect("/admin/login"); }
const put = (key: string, value: string) => prisma.setting.upsert({ where: { key }, create: { key, value }, update: { value } });
const customList = async () => (await themeSettings()).all.filter((t) => t.custom).map(({ id, name, bg, acc, acc2 }) => ({ id, name, bg, acc, acc2 }));

const prefCookie = async () => ({ path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" as const, secure: process.env.NODE_ENV === "production", domain: await sharedDomain() });

/** Tema attivo per tutti. */
export async function saveTheme(f: FormData) {
  await guard();
  const { all } = await themeSettings();
  await put(THEME_KEY, all.find((t) => t.id === str(f, "theme"))?.id ?? "default");
  done();
}

export async function createTheme(f: FormData) {
  await guard();
  const name = str(f, "name").slice(0, 30), bg = str(f, "bg"), acc = str(f, "acc"), acc2 = str(f, "acc2");
  const list = await customList();
  if (name.length < 2 || !isHex(bg) || !isHex(acc) || !isHex(acc2) || list.length >= MAX_CUSTOM) redirect("/admin/impostazioni/aspetto?err=tema");
  await put(CUSTOM_KEY, JSON.stringify([...list, { id: "c-" + Date.now().toString(36), name, bg, acc, acc2 }]));
  done();
}

export async function deleteTheme(f: FormData) {
  await guard();
  await put(CUSTOM_KEY, JSON.stringify((await customList()).filter((t) => t.id !== str(f, "id"))));
  done();
}

/** Preferenza dell'utente collegato: automatico, chiaro o scuro. Resta in un cookie di questo dispositivo. */
export async function setThemeMode(mode: Mode) {
  if (!(await currentUser()) || !MODES.includes(mode)) return;
  (await cookies()).set(MODE_COOKIE, mode, await prefCookie());
  revalidatePath("/", "layout");
}

/** Colore scelto dall'utente collegato. Vuoto (o tema che non esiste) = torna a quello del sito. */
export async function setThemeColor(id: string) {
  if (!(await currentUser())) return;
  const ok = (await themeSettings()).all.some((t) => t.id === id);
  (await cookies()).set(COLOR_COOKIE, ok ? id : "", { ...(await prefCookie()), ...(ok ? {} : { maxAge: 0 }) });
  revalidatePath("/", "layout");
}
