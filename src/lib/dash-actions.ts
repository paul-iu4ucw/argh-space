"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { DEFAULT_PREFS, sanitize } from "./dash-prefs";
import { getPrefs, storePrefs } from "./dash-store";

const form = (f: FormData) => Object.fromEntries(["temp", "freq", "uptime", "tz", "clock", "days", "heat"].map((k) => [k, f.get(k)]));

export async function saveDashPrefs(f: FormData) {
  const inAccount = await storePrefs(sanitize(form(f)));
  redirect(`/dashboard/preferenze?saved=${inAccount ? "account" : "browser"}`);
}
export async function resetDashPrefs() {
  const inAccount = await storePrefs(DEFAULT_PREFS);
  redirect(`/dashboard/preferenze?saved=${inAccount ? "account" : "browser"}`);
}
/** Cambio della scala dalla card della mappa oraria: le altre preferenze restano com'erano. */
export async function saveHeatScale(heat: "abs" | "rel") {
  const { prefs } = await getPrefs();
  await storePrefs(sanitize({ ...prefs, heat }));
  revalidatePath("/dashboard/interferenze");
}
