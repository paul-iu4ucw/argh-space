import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { prisma } from "./db";
import { sharedDomain } from "./cookie-domain";

// Account dei lettori della wiki (servono per commentare). Separati dall'admin.
const COOKIE = "argh_user_session"; // condiviso tra argh.space e wiki.argh.space (vedi cookie-domain)
const key = () => {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 32) throw new Error("AUTH_SECRET mancante o troppo corto (min 32 caratteri)");
  return new TextEncoder().encode(s);
};

export function hashPassword(pw: string) {
  const salt = randomBytes(16);
  return `${salt.toString("hex")}:${scryptSync(pw, salt, 64).toString("hex")}`;
}
export function verifyPassword(pw: string, stored: string) {
  const [s, h] = stored.split(":");
  if (!s || !h) return false;
  const a = Buffer.from(h, "hex"), b = scryptSync(pw, Buffer.from(s, "hex"), 64);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function createUserSession(uid: number) {
  // la versione della sessione sta nel token: dopo un cambio/reset password i token vecchi non valgono più
  const v = (await prisma.user.findUnique({ where: { id: uid }, select: { sessionVersion: true } }))?.sessionVersion ?? 0;
  const token = await new SignJWT({ uid, v }).setProtectedHeader({ alg: "HS256" }).setExpirationTime("30d").sign(key());
  (await cookies()).set(COOKIE, token, {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production",
    path: "/", maxAge: 60 * 60 * 24 * 30, domain: await sharedDomain(),
  });
}
export async function destroyUserSession() { (await cookies()).delete({ name: COOKIE, path: "/", domain: await sharedDomain() }); }

/** Segna l'attività dell'utente, al massimo una volta al minuto. Un errore qui non deve mai chiudere la sessione. */
async function seen(id: number) {
  const now = new Date();
  await prisma.user.updateMany({
    where: { id, OR: [{ lastSeenAt: null }, { lastSeenAt: { lt: new Date(now.getTime() - 60_000) } }] }, data: { lastSeenAt: now },
  }).catch((e) => console.error("ultima attività", e));
}

/** Utente collegato (verificato sul database) oppure null. */
export async function currentUser() {
  const t = (await cookies()).get(COOKIE)?.value;
  if (!t) return null;
  try {
    const { payload } = await jwtVerify(t, key());
    const id = Number(payload.uid);
    const u = id ? await prisma.user.findUnique({ where: { id }, select: { id: true, name: true, deleteAt: true, sessionVersion: true } }) : null;
    if (u && u.sessionVersion !== Number(payload.v ?? 0)) return null; // sessione chiusa da un cambio password
    // con l'eliminazione richiesta la sessione non vale più: rientrando con la password l'eliminazione si annulla
    if (!u || u.deleteAt) return null;
    await seen(u.id);
    return { id: u.id, name: u.name };
  } catch { return null; }
}
