"use client";
import { useEffect, useRef, useState } from "react";
import type { Ev } from "./lib/types";
import { API, usePoll } from "./lib/api";
import { CLS, fx, signed, mass, utcFull } from "./lib/format";
import EventModal from "./EventModal";

const CLASSES: [string, string][] = [["meteors", "Solo meteore"], ["overdense", "Sovradensi"], ["underdense", "Sottodensi"], ["head_echo", "Head echo"], ["fragment", "Frammentazioni"], ["all", "Tutto (con frammentazioni)"]];
const SORTS: [string, string][] = [["recent", "Più recenti"], ["longest", "Più lunghi"], ["brightest", "Più brillanti"], ["strongest", "SNR più alto"], ["biggest", "Più massicce"]];
const DAYS: [number, string][] = [[1, "24 ore"], [7, "7 giorni"], [30, "30 giorni"], [3650, "Sempre"]];

export default function EventsTable({ onNew }: { onNew: (e: Ev) => void }) {
  const [cls, setCls] = useState("meteors"), [sort, setSort] = useState("recent"), [days, setDays] = useState(1);
  const [open, setOpen] = useState<number | null>(null);
  const { data, err } = usePoll<Ev[]>(`${API}/events?limit=100&class=${cls}&sort=${sort}&days=${days}`, 10000);
  const seen = useRef<number | null>(null), fresh = useRef<Set<number>>(new Set());

  useEffect(() => {
    if (!data || cls !== "meteors" || sort !== "recent") { seen.current = null; return; }
    const top = data[0]?.id ?? 0;
    if (seen.current != null && top > seen.current) {
      const nw = data.filter((e) => e.id > seen.current!);
      nw.forEach((e) => fresh.current.add(e.id));
      onNew(nw[0]);
    }
    seen.current = Math.max(seen.current ?? 0, top);
  }, [data, cls, sort, onNew]);

  return (
    <div className="m-card rise" style={{ "--d": "300ms" } as React.CSSProperties}>
      <div className="card-h"><div><h2>Eventi</h2><p>Clicca una riga per vedere il waterfall, la curva di luce e ascoltare il ping</p></div>
        <a className="m-btn" href={API + "/export?days=365"}>⬇ Esporta CSV</a></div>
      <div className="tools">
        <select className="m-sel" value={cls} onChange={(e) => setCls(e.target.value)}>{CLASSES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
        <select className="m-sel" value={sort} onChange={(e) => setSort(e.target.value)}>{SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
        <div className="pills">{DAYS.map(([v, l]) => <button key={v} className={days === v ? "m-on" : ""} onClick={() => setDays(v)}>{l}</button>)}</div>
        {data && <span className="dim" style={{ fontSize: 13 }}>{data.length}{data.length === 100 ? "+" : ""} eventi</span>}
      </div>
      <div className="m-tbl"><table>
        <thead><tr><th>UTC</th><th>Classe</th><th>Durata s</th><th>SNR dB</th><th>Doppler Hz</th><th>Deriva Hz/s</th><th>τ s</th><th>Fading</th><th>Mag.</th><th>Massa</th><th>Ø mm</th></tr></thead>
        <tbody>
          {data?.map((e) => (
            <tr key={e.id} className={fresh.current.has(e.id) ? "fresh" : ""} onClick={() => setOpen(e.id)}>
              <td>{utcFull(e.ts_start)}</td>
              <td><span className="m-pill" style={{ "--c": CLS[e.class].color } as React.CSSProperties}><i />{CLS[e.class].name}</span></td>
              <td>{fx(e.duration, 2)}</td><td>{fx(e.peak_snr)}</td><td>{fx(e.doppler_peak)}</td><td>{fx(e.doppler_drift)}</td>
              <td>{(e.decay_r2 ?? 0) < .5 ? "–" : fx(e.tau, 2)}</td><td>{e.fading ?? "–"}</td><td>{signed(e.mag)}</td><td>{mass(e.mass_g)}</td>
              <td>{e.diam_mm == null ? "–" : fx(e.diam_mm, e.diam_mm < 1 ? 2 : 1)}</td>
            </tr>
          ))}
          {data && !data.length && <tr><td colSpan={11} className="dim" style={{ textAlign: "center", padding: 30 }}>Nessun evento in questo periodo</td></tr>}
          {!data && <tr><td colSpan={11} className="dim" style={{ textAlign: "center", padding: 30 }}>{err ? "Detector non raggiungibile" : "Carico…"}</td></tr>}
        </tbody>
      </table></div>
      {open != null && <EventModal id={open} onClose={() => setOpen(null)} />}
    </div>
  );
}
