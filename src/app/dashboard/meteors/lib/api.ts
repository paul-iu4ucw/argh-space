"use client";
import { useEffect, useRef, useState } from "react";

/** Dati della stazione: li serve il sito stesso (vedi src/lib/meteor.ts). */
export const API = "/api/v1/meteor";

export async function getJson<T>(url: string): Promise<T> {
  const r = await fetch(url, { cache: "no-store" });
  if (!r.ok) throw Object.assign(new Error(`HTTP ${r.status}`), { code: r.status });
  return (await r.json()) as T;
}

/** Scarica `url` subito e poi ogni `every` ms. Se la richiesta fallisce tiene l'ultimo dato e segnala l'errore. */
export function usePoll<T>(url: string, every = 0): { data: T | null; err: boolean; code: number; loading: boolean } {
  const [data, setData] = useState<T | null>(null);
  const [err, setErr] = useState(false), [code, setCode] = useState(0);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let alive = true, busy = false;
    setLoading(true);
    const run = async () => {
      if (busy) return;
      busy = true;
      try { const d = await getJson<T>(url); if (alive) { setData(d); setErr(false); setCode(0); } }
      catch (e) { if (alive) { setErr(true); setCode((e as { code?: number }).code ?? 0); } }
      finally { busy = false; if (alive) setLoading(false); }
    };
    run();
    const t = every ? setInterval(run, every) : undefined;
    return () => { alive = false; if (t) clearInterval(t); };
  }, [url, every]);
  return { data, err, code, loading };
}

/** Larghezza di un elemento, aggiornata al ridimensionamento. */
export function useWidth<T extends HTMLElement>(): [React.RefObject<T | null>, number] {
  const ref = useRef<T>(null);
  const [w, setW] = useState(0);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const ro = new ResizeObserver(() => setW(el.clientWidth));
    ro.observe(el); setW(el.clientWidth);
    return () => ro.disconnect();
  }, []);
  return [ref, w];
}
