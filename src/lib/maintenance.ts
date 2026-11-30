// Modalità manutenzione: stato salvato nella tabella settings, applicato da src/proxy.ts. Niente "use server".
import { jwtVerify } from "jose";
import { prisma } from "./db";

export const MAINTENANCE_KEY = "maintenance";
export const MESSAGE_KEY = "maintenance_message";
const TTL = 10_000; // per non interrogare il database a ogni richiesta

export async function readMaintenance() {
  const rows = await prisma.setting.findMany({ where: { key: { in: [MAINTENANCE_KEY, MESSAGE_KEY] } } });
  const v = (k: string) => rows.find((r) => r.key === k)?.value ?? "";
  return { on: v(MAINTENANCE_KEY) === "1", message: v(MESSAGE_KEY) };
}

let cached: { at: number; value: Awaited<ReturnType<typeof readMaintenance>> } | undefined;
/** Se il database non risponde il sito resta aperto. */
export async function maintenanceState() {
  if (cached && Date.now() - cached.at < TTL) return cached.value;
  let value = { on: false, message: "" };
  try { value = await readMaintenance(); } catch (e) { console.error("manutenzione", e); }
  cached = { at: Date.now(), value };
  return value;
}

/** Stessa verifica di currentAdmin() in auth.ts, ma dal valore del cookie: nel proxy non c'è next/headers. */
export async function isAdminToken(token: string | undefined) {
  const secret = process.env.AUTH_SECRET;
  if (!token || !secret) return false;
  try {
    const { payload } = await jwtVerify(token, new TextEncoder().encode(secret));
    const id = Number(payload.aid);
    if (!id) return false;
    const a = await prisma.admin.findUnique({ where: { id }, select: { emailVerifiedAt: true, sessionVersion: true } });
    return !!a?.emailVerifiedAt && a.sessionVersion === Number(payload.v ?? 0);
  } catch { return false; }
}

// Restano raggiungibili: gestione, cron, controllo di stato, invio dati delle stazioni, link ricevuti per email,
// disiscrizione e informative. I file (con un punto nel nome) passano sempre.
const OPEN = /^\/(admin|api\/(admin|cron|health|v1\/rfi|unsubscribe)|account\/(verify|reset|email)|unsubscribe|privacy|cookie|_next)(\/|$)/;
export const openInMaintenance = (pathname: string) => OPEN.test(pathname) || /\.[a-z0-9]+$/i.test(pathname);

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

export function maintenancePage(lang: "it" | "en", message: string) {
  const T = lang === "en"
    ? { title: "We'll be right back", text: "The site is under maintenance. Please try again in a little while." }
    : { title: "Torniamo presto", text: "Il sito è in manutenzione. Riprova tra poco." };
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${T.title} · A.R.G.H.</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;padding:24px;box-sizing:border-box;background:radial-gradient(ellipse 70% 50% at 50% 30%,rgba(41,182,246,.18),transparent),#050816;color:#e9eefc;font:16px/1.65 system-ui,-apple-system,"Segoe UI",sans-serif;text-align:center}img{width:160px;height:auto}h1{margin:20px 0 8px;font-size:2rem;color:#29b6f6}p{margin:0 auto;max-width:460px;color:#b8c3df;white-space:pre-line}</style></head>
<body><main><img src="/logo.png" alt="A.R.G.H."><h1>${T.title}</h1><p>${esc(message || T.text)}</p></main></body></html>`;
}
