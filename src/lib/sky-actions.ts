"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { isAdmin } from "./auth";
import { prisma } from "./db";
import { galToEq, parseDec, parseRa } from "./sky-coords";
import { SKY_KINDS, SKY_RADIO } from "./sky-defaults";
import { importDefaultSky } from "./sky-objects";

const PAGE = "/admin/oggetti-cielo";
const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const num = (f: FormData, k: string): number | null | undefined => {
  const t = str(f, k).replace(",", ".");
  if (!t) return null;
  const v = Number(t);
  return Number.isFinite(v) ? v : undefined; // undefined = scritto male
};
const done = () => { revalidatePath("/dashboard/radiotelescopio"); revalidatePath(PAGE); };

export async function saveSkyObject(f: FormData) {
  if (!(await isAdmin())) redirect("/admin/login");
  const id = Number(str(f, "id")) || 0, back = id ? `${PAGE}?edit=${id}` : `${PAGE}?edit=new`;
  const kind = str(f, "kind"), radio = str(f, "radio"), nameIt = str(f, "nameIt");
  if (!(SKY_KINDS as string[]).includes(kind) || !(SKY_RADIO as string[]).includes(radio)) redirect(`${back}&err=kind`);
  if (!nameIt) redirect(`${back}&err=name`);
  // coordinate: equatoriali J2000 (RA in ore, Dec in gradi) oppure galattiche (l, b in gradi)
  let ra: number | null, dec: number | null;
  if (str(f, "system") === "gal") {
    const l = num(f, "c1"), b = num(f, "c2");
    if (typeof l !== "number" || typeof b !== "number" || l < 0 || l > 360 || Math.abs(b) > 90) redirect(`${back}&err=coord`);
    [ra, dec] = galToEq(l, b);
  } else { ra = parseRa(str(f, "c1")); dec = parseDec(str(f, "c2")); }
  if (ra === null || dec === null) redirect(`${back}&err=coord`);
  const mag = num(f, "mag"), absMag = num(f, "absMag"), distLy = num(f, "distLy"), fluxJy = num(f, "fluxJy"), sizeDeg = num(f, "sizeDeg");
  if ([mag, absMag, distLy, fluxJy, sizeDeg].some((v) => v === undefined) || (typeof distLy === "number" && distLy < 0) || (typeof fluxJy === "number" && fluxJy < 0) || (typeof sizeDeg === "number" && (sizeDeg <= 0 || sizeDeg > 180))) redirect(`${back}&err=num`);
  const data = {
    kind, radio, nameIt, nameEn: str(f, "nameEn") || nameIt, ra, dec,
    names: str(f, "names").split(/[\n,;]+/).map((x) => x.trim()).filter(Boolean),
    mag: mag ?? null, absMag: absMag ?? null, distLy: distLy ?? null, sizeDeg: sizeDeg ?? null, fluxJy: fluxJy ?? null,
    spec: str(f, "spec") || null, descIt: str(f, "descIt"), descEn: str(f, "descEn"), enabled: f.get("enabled") === "on",
  };
  if (id) await prisma.skyObject.update({ where: { id }, data });
  else {
    await importDefaultSky(); // se il database era vuoto, i predefiniti non devono sparire dal cielo
    await prisma.skyObject.create({ data });
  }
  done();
  redirect(`${PAGE}?ok=saved`);
}

export async function deleteSkyObject(f: FormData) {
  if (!(await isAdmin())) redirect("/admin/login");
  await prisma.skyObject.delete({ where: { id: Number(str(f, "id")) } }).catch(() => null);
  done();
  redirect(`${PAGE}?ok=deleted`);
}

export async function importSkyDefaults() {
  if (!(await isAdmin())) redirect("/admin/login");
  const n = await importDefaultSky();
  done();
  redirect(`${PAGE}?ok=imported&n=${n}`);
}
