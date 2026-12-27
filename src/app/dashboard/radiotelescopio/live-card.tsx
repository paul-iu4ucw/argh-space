// Stato del radiotelescopio, a destra del titolo: compatto, sta nello spazio fra titolo e descrizione senza alzare l'intestazione.
import type { LiveState } from "@/lib/hi-live";

type Lang = "it" | "en";
type Tone = "on" | "boot" | "idle" | "warn";

const TXT = {
  it: {
    aria: "Stato del radiotelescopio", provisional: "provvisorio",
    on: "In registrazione", boot: "In avvio", idle: "Fermo", stale: "Non aggiornato", error: "Errore live",
    onSub: (az: string, el: string, inc: string) => `puntamento stimato · az ${az}° el ${el}°${inc}`,
    bootSub: (n: number) => `${n} profili · stima del puntamento in corso`,
    idleSub: (when: string) => `ultima registrazione ${when}`, staleSub: (when: string) => `dati fermi a ${when}`, errorSub: "restano i dati validati",
  },
  en: {
    aria: "Radio telescope status", provisional: "provisional",
    on: "Recording", boot: "Starting up", idle: "Idle", stale: "Not updated", error: "Live error",
    onSub: (az: string, el: string, inc: string) => `estimated pointing · az ${az}° el ${el}°${inc}`,
    bootSub: (n: number) => `${n} profiles · estimating the pointing`,
    idleSub: (when: string) => `last recording ${when}`, staleSub: (when: string) => `data stopped at ${when}`, errorSub: "validated data unaffected",
  },
} as const;

export function LiveCard({ live, lang }: { live: LiveState; lang: Lang }) {
  const T = TXT[lang];
  const when = (iso: string) => new Date(iso).toLocaleString(lang === "it" ? "it-IT" : "en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Rome" });
  const last = when(live.ultimoProfilo ?? live.aggiornato), p = live.puntamento;
  let tone: Tone, title: string, sub: string, provisional = false;
  if (live.vecchio) { tone = "warn"; title = T.stale; sub = T.staleSub(when(live.aggiornato)); }
  else if (live.stato === "errore") { tone = "warn"; title = T.error; sub = T.errorSub; }
  else if (live.stato === "fermo" || live.fase === "fermo") { tone = "idle"; title = T.idle; sub = T.idleSub(last); }
  else if (live.fase === "registrazione" && p) { tone = "on"; title = T.on; provisional = true; sub = T.onSub(p.az.toFixed(0), p.el.toFixed(0), p.incertezza !== null ? ` ±${p.incertezza.toFixed(0)}°` : ""); }
  else { tone = "boot"; title = T.boot; provisional = true; sub = T.bootSub(live.profili); }
  return (
    <div className={`live live-${tone === "on" ? "ok" : tone}`} role="status" aria-label={T.aria}>
      <div className="m-dot" aria-hidden />
      <div><b>{title}</b><small>{sub}</small></div>
      {provisional && <em className="live-prov">{T.provisional}</em>}
    </div>
  );
}
