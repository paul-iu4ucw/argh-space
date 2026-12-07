"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { isAdmin } from "./auth";
import { fromRome } from "./rome";
import { fetchSession, removeEntry, repoFiles, saveEntry, trim } from "./hi-data";

const PAGE = "/admin/registrazioni";
const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const done = () => { revalidatePath("/dashboard/radiotelescopio"); revalidatePath(PAGE); };

/** Aggiunge (o aggiorna da GitHub) una registrazione, con intervallo orario opzionale in ora italiana. */
export async function addRecording(f: FormData) {
  if (!(await isAdmin())) redirect("/admin/login");
  const id = str(f, "id"), from = fromRome(str(f, "from")), to = fromRome(str(f, "to"));
  if (!/^[\w-]{3,60}$/.test(id)) redirect(`${PAGE}?err=id`);
  if (from && to && +from >= +to) redirect(`${PAGE}?err=range`);
  let n = 0;
  try {
    const file = (await repoFiles()).find((x) => x.id === id);
    if (!file) redirect(`${PAGE}?err=missing`);
    const session = trim(await fetchSession(file.url), from, to);
    n = session.profili.length;
    if (n === 0) redirect(`${PAGE}?err=empty`);
    await saveEntry(id, { session, from: from?.toISOString() ?? null, to: to?.toISOString() ?? null, fetchedAt: new Date().toISOString() });
  } catch (e) {
    if (e && typeof e === "object" && "digest" in e) throw e; // è un redirect
    redirect(`${PAGE}?err=net&m=${encodeURIComponent(e instanceof Error ? e.message : "errore")}`);
  }
  done();
  redirect(`${PAGE}?ok=${n}`);
}

export async function removeRecording(f: FormData) {
  if (!(await isAdmin())) redirect("/admin/login");
  await removeEntry(str(f, "id"));
  done();
  redirect(`${PAGE}?ok=removed`);
}
