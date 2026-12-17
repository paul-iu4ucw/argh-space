import "server-only";
import { prisma } from "./db";
import { eqToGal } from "./sky-coords";
import { DEFAULT_SKY_OBJECTS, SKY_KINDS, SKY_RADIO, type SkyKind, type SkyObj, type SkyRadio } from "./sky-defaults";

type Row = Awaited<ReturnType<typeof prisma.skyObject.findMany>>[number];

export const rowToSky = (r: Row): SkyObj => {
  const [l, b] = eqToGal(r.ra, r.dec);
  return {
    id: String(r.id), kind: (SKY_KINDS as string[]).includes(r.kind) ? (r.kind as SkyKind) : "star", it: r.nameIt, en: r.nameEn || r.nameIt, names: r.names,
    l, b, ra: r.ra, dec: r.dec, mag: r.mag, absMag: r.absMag, distLy: r.distLy, spec: r.spec,
    radio: (SKY_RADIO as string[]).includes(r.radio) ? (r.radio as SkyRadio) : "none", fluxJy: r.fluxJy, descIt: r.descIt, descEn: r.descEn,
  };
};

/** Gli oggetti mostrati nel cielo 3D: quelli del database (solo attivi); finché il database è vuoto, i predefiniti. */
export async function skyObjects(): Promise<SkyObj[]> {
  try {
    if ((await prisma.skyObject.count()) === 0) return DEFAULT_SKY_OBJECTS;
    return (await prisma.skyObject.findMany({ where: { enabled: true }, orderBy: [{ kind: "asc" }, { nameIt: "asc" }] })).map(rowToSky);
  } catch {
    return DEFAULT_SKY_OBJECTS; // tabella non ancora creata (migrazione da applicare): il cielo funziona comunque
  }
}

/** Importa i predefiniti che mancano (per slug): non tocca quelli già presenti, quindi le modifiche dell'admin restano. */
export async function importDefaultSky(): Promise<number> {
  const have = new Set((await prisma.skyObject.findMany({ select: { slug: true } })).map((x) => x.slug));
  let n = 0;
  for (const o of DEFAULT_SKY_OBJECTS) {
    if (have.has(o.id)) continue;
    await prisma.skyObject.create({ data: { slug: o.id, kind: o.kind, nameIt: o.it, nameEn: o.en, names: o.names, ra: o.ra, dec: o.dec, mag: o.mag, absMag: o.absMag, distLy: o.distLy, spec: o.spec, radio: o.radio, fluxJy: o.fluxJy, descIt: o.descIt, descEn: o.descEn } });
    n++;
  }
  return n;
}
