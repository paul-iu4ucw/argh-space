"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Daily, Ev, Heat, Rate, Stats, Summary } from "./lib/types";
import { API, usePoll } from "./lib/api";
import { CLS, ago, dur, fx, it, signed, p2 } from "./lib/format";
import Starfield from "./Starfield";
import RateChart from "./RateChart";
import DailyChart from "./DailyChart";
import Heatmap from "./Heatmap";
import Histogram from "./Histogram";
import NoiseChart from "./NoiseChart";
import EventsTable from "./EventsTable";

/** Il ricevitore è «in ascolto» se l'ultimo stato è arrivato da meno di tanti secondi (la stazione lo invia ogni 30–60 s). */
const LISTEN_S = 150;
const d = (ms: number) => ({ "--d": ms + "ms" }) as React.CSSProperties;

function Spark({ v }: { v: number[] }) {
  const W = 600, H = 70, mx = Math.max(3, ...v), x = (i: number) => (i / Math.max(1, v.length - 1)) * W, y = (n: number) => H - 6 - (n / mx) * (H - 14);
  const p = v.map((n, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(n).toFixed(1)}`).join("");
  return (
    <svg className="spark" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" style={{ height: H }}>
      <defs><linearGradient id="sp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--acc)" stopOpacity=".45" /><stop offset="1" stopColor="var(--acc)" stopOpacity="0" /></linearGradient></defs>
      <path d={`${p}L${W},${H}L0,${H}Z`} fill="url(#sp)" />
      <path d={p} fill="none" stroke="var(--acc)" strokeWidth={2.5} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
    </svg>
  );
}

function NoiseGauge({ v }: { v: number | null | undefined }) {
  const lo = -120, hi = -60, k = v == null ? 0 : Math.max(0, Math.min(1, (v - lo) / (hi - lo)));
  const r = 80, cx = 100, cy = 98, a = (t: number) => Math.PI * (1 - t);
  const pt = (t: number) => `${cx + r * Math.cos(a(t))},${cy - r * Math.sin(a(t))}`;
  const col = k < .45 ? "#4ade80" : k < .75 ? "#fbbf24" : "#f87171";
  return (
    <div className="gauge">
      <svg viewBox="0 0 200 110">
        <path d={`M${pt(0)}A${r},${r} 0 0 1 ${pt(1)}`} fill="none" stroke="rgba(var(--ink-rgb),.14)" strokeWidth={12} strokeLinecap="round" />
        {v != null && <path d={`M${pt(0)}A${r},${r} 0 0 1 ${pt(Math.max(.001, k))}`} fill="none" stroke={col} strokeWidth={12} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 8px ${col})`, transition: "all .8s" }} />}
        <text x={14} y={108} className="m-axis">{lo}</text><text x={186} y={108} textAnchor="end" className="m-axis">{hi}</text>
      </svg>
      <div className="gauge-c"><b>{v == null ? "–" : v.toFixed(1)}</b><small>dB rumore</small></div>
    </div>
  );
}

export default function Dashboard() {
  const [now, setNow] = useState(0);
  const [hmDays, setHmDays] = useState(31);
  const [dyDays, setDyDays] = useState(30);
  const [toast, setToast] = useState<{ k: number; e: Ev } | null>(null);
  const sum = usePoll<Summary>(API + "/summary", 5000);
  const rate = usePoll<Rate>(API + "/rate?hours=48", 30000);
  const daily = usePoll<Daily>(API + "/daily?days=" + dyDays, 300000);
  const heat = usePoll<Heat>(API + "/heatmap?days=" + hmDays, 300000);
  const stats = usePoll<Stats>(API + "/stats?days=30", 300000);
  const s = sum.data;
  const lastHour = useRef<number | null>(null), [beat, setBeat] = useState(0);

  useEffect(() => { setNow(Date.now()); const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  useEffect(() => { if (s) { if (lastHour.current != null && lastHour.current !== s.last_hour) setBeat((b) => b + 1); lastHour.current = s.last_hour; } }, [s]);
  const onNew = useCallback((e: Ev) => setToast({ k: Date.now(), e }), []);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 5000); return () => clearTimeout(t); }, [toast]);

  const listening = !!s && s.status_age != null && s.status_age < LISTEN_S;
  const down = sum.err && !s && sum.code !== 404, noStation = sum.code === 404;
  const st = s?.status, hours = rate.data ? Array.from({ length: rate.data.hours }, (_, i) => Object.values(rate.data!.counts).reduce((a, c) => a + (c?.[i] || 0), 0)) : [];
  const dt = now ? new Date(now) : null;
  const bc = s?.by_class_today ?? {};

  return (
    <div className="mt mt-page">
      <Starfield /><div className="nebula"><i /><i /><i /></div>
      <div className="m-wrap">
        <header className="top rise">
          <div className="m-brand">
            <div><div className="m-eyebrow">A.R.G.H. · Meteor scatter</div>
              <h1><span className="grad">Meteor Observatory</span></h1>
              <p className="m-sub">Radar passivo GRAVES a 143.050 MHz{st?.location ? ` · ${st.location}` : ""}{st?.station ? ` · ${st.station}` : ""}</p></div>
          </div>
          <div className="top-r">
            <div className={"live " + (down ? "live-off" : listening ? "live-ok" : s ? "live-off" : "live-load")}>
              <div className="m-dot" /><div><b>{down ? "OFFLINE" : listening ? "IN ASCOLTO" : s ? "RICEVITORE FERMO" : "CARICO…"}</b>
                <small>{dt ? `${p2(dt.getUTCHours())}:${p2(dt.getUTCMinutes())}:${p2(dt.getUTCSeconds())} UTC` : "--:--:-- UTC"}{st?.mode === "simulazione" ? " · simulazione" : ""}</small></div>
            </div>
          </div>
        </header>

        {down && <div className="m-banner">⚠ Non riesco a leggere i dati dal sito. Riprovo da solo ogni 5 secondi.</div>}
        {noStation && <div className="m-banner">☄ Nessuna stazione Meteor collegata: i dati compariranno qui appena la stazione inizia a inviarli.</div>}
        {s && !listening && !down && <div className="m-banner m-warn">⏸ La stazione non invia dati da {s.status_age == null ? "un po'" : ago(Date.now() / 1000 - s.status_age, now)}: quello che vedi sono gli ultimi dati ricevuti.</div>}

        <>
            <section className="grid g-hero">
              <div className="m-card rise" style={d(60)}>
                <div className="hero-cap">Meteore nell&apos;ultima ora</div>
                <div className="hero-n">
                  <div key={beat} className={"bignum" + (beat ? " beat" : "")}>{s ? s.last_hour : "–"}</div>
                  <div className="hero-sub"><b>{s ? s.today : "–"}</b> oggi (UTC)<br />{(bc.underdense || 0)} sottodense · {(bc.overdense || 0)} sovradense · {(bc.head_echo || 0)} head echo</div>
                </div>
                {hours.length > 0 && <Spark v={hours} />}
                <div className="cap" style={{ display: "flex", justifyContent: "space-between" }}><span>48 ore fa</span><span>adesso</span></div>
                {s && s.showers.length > 0 && <div className="showers">
                  {s.showers.map((x) => (
                    <span key={x.name} className={"shower" + (x.days_to_peak === 0 ? " hot" : Math.abs(x.days_to_peak) <= 3 ? " near" : "")}>
                      ✦ {x.name} · {x.days_to_peak === 0 ? "picco oggi!" : x.days_to_peak > 0 ? `picco tra ${x.days_to_peak} gg` : `picco ${-x.days_to_peak} gg fa`} · {x.velocity_kms} km/s</span>
                  ))}</div>}
              </div>
              <div className="m-card rise" style={d(120)}>
                <div className="card-h"><div><h2>Ricevitore</h2><p>{st?.antenna || "—"}</p></div>
                  <span className={"state " + (listening ? "m-ok" : "m-bad")}>{listening ? "● attivo" : "● fermo"}</span></div>
                <NoiseGauge v={st?.noise_db} />
                <div className="kv"><span>Funzionamento</span><b>{st?.uptime_s != null ? dur(st.uptime_s) : "–"}</b></div>
                <div className="kv"><span>Guadagno IF / RF</span><b>{st?.ifgr != null ? `${st.ifgr} / ${st.rfgr}` : "–"} dB</b></div>
                <div className="kv"><span>Saturazione</span><b style={{ color: (st?.clip_pct ?? 0) > 0.1 ? "var(--warn)" : undefined }}>{fx(st?.clip_pct ?? 0, 3)} %</b></div>
                <div className="kv"><span>Campioni USB persi</span><b style={{ color: (st?.overflows ?? 0) > 0 ? "var(--warn)" : undefined }}>{st?.overflows ?? "–"}</b></div>
                <div className="kv"><span>Correzione ppm</span><b>{st?.ppm ?? "–"}{s?.ppm_hint != null && <span className="dim"> · suggerito {s.ppm_hint}</span>}</b></div>
              </div>
            </section>

            <section className="stats">
              {[
                ["Totale", s ? it(s.total) : "–", "", "dall'installazione", "☄"],
                ["Oggi", s ? String(s.today) : "–", "", `${bc.aircraft || 0} aerei · ${bc.interference || 0} disturbi · ${bc.fragment || 0} frammenti`, "☀"],
                ["Eco più lungo", s?.longest_today != null ? fx(s.longest_today, 2) : "–", "s", "oggi", "⏱"],
                ["Più brillante", s ? signed(s.brightest_today) : "–", "", "magnitudine stimata, oggi", "✦"],
                ["Più massiccia", s?.biggest_today_mm != null ? fx(s.biggest_today_mm, 1) : "–", "mm", "diametro stimato, oggi", "●"],
                ["Doppler mediano", s?.median_doppler_7d != null ? fx(s.median_doppler_7d, 1) : "–", "Hz", "ultimi 7 giorni", "≈"],
              ].map(([l, v, u, sub, ic], i) => (
                <div key={l} className="m-stat rise" style={d(160 + i * 50)}><span className="stat-ic">{ic}</span><small>{l}</small><b>{v}{u && <i>{u}</i>}</b><em>{sub}</em></div>
              ))}
            </section>

            <section className="grid g-2">
              <div className="m-card rise" style={d(200)}>
                <div className="card-h"><div><h2>Frequenza oraria</h2><p>Eventi per ora UTC, ultime 48 ore · clicca la legenda per filtrare</p></div></div>
                <RateChart rate={rate.data} />
              </div>
              <div className="m-card rise" style={d(240)}>
                <div className="card-h"><div><h2>Magnitudine</h2><p>Luminosità stimata · 30 giorni · {stats.data ? it(stats.data.n) : "–"} eventi</p></div></div>
                <Histogram h={stats.data?.mag} color="#fbbf24" fmt={(x) => (x > 0 ? "+" : "") + x} unit="mag" label="Mag." />
                <p className="cap">Più il numero è alto, più la meteora è debole.</p>
              </div>
            </section>

            <section className="m-card rise" style={{ ...d(250), marginBottom: 14 }}>
              <div className="card-h"><div><h2>Meteore al giorno</h2><p>Totale giornaliero (UTC) con i periodi degli sciami</p></div>
                <div className="pills">{[[30, "30 giorni"], [90, "3 mesi"], [365, "1 anno"]].map(([v, l]) => <button key={v} className={dyDays === v ? "m-on" : ""} onClick={() => setDyDays(v as number)}>{l}</button>)}</div></div>
              <DailyChart data={daily.data} />
            </section>

            <section className="m-card rise" style={{ ...d(260), marginBottom: 14 }}>
              <div className="card-h"><div><h2>Colorgramma giorno × ora</h2><p>Quando arrivano le meteore: le ore del mattino (UTC 4–8) sono di solito le più ricche</p></div>
                <div className="pills">{[[31, "31 giorni"], [92, "3 mesi"], [366, "1 anno"]].map(([v, l]) => <button key={v} className={hmDays === v ? "m-on" : ""} onClick={() => setHmDays(v as number)}>{l}</button>)}</div></div>
              <Heatmap heat={heat.data} days={hmDays} />
            </section>

            <section className="grid g-3">
              {[
                ["Durata degli echi", "30 giorni · scala logaritmica", stats.data?.log_duration, "var(--acc)", (x: number) => { const v = 10 ** x; return v < 1 ? v.toFixed(2) : v.toFixed(v < 10 ? 1 : 0); }, "s", "Durata", false],
                ["Doppler al picco", "30 giorni · Hz", stats.data?.doppler, "var(--acc2)", (x: number) => String(x), "Hz", "Doppler", true],
                ["Diametro stimato", "30 giorni · mm, scala logaritmica", stats.data?.log_diam, "#ff9a5c", (x: number) => { const v = 10 ** x; return v < 1 ? v.toFixed(2) : v.toFixed(1); }, "mm", "Ø", false],
              ].map(([t, sub, h, c, f, u, lb, z], i) => (
                <div key={t as string} className="m-card rise" style={d(300 + i * 40)}>
                  <div className="card-h"><div><h2>{t as string}</h2><p>{sub as string}</p></div></div>
                  <Histogram h={h as never} color={c as string} fmt={f as (x: number) => string} unit={u as string} label={lb as string} zero={z as boolean} />
                  {i === 1 && s?.median_doppler_7d != null && <p className="cap">Mediano 7 gg: {fx(s.median_doppler_7d)} Hz → ppm suggerito ≈ {s.ppm_hint}</p>}
                </div>
              ))}
            </section>

            <section className="m-card rise" style={{ ...d(340), marginBottom: 14 }}><NoiseChart data={stats.data?.noise} /></section>

            <EventsTable onNew={onNew} />
          </>

        <footer className="m-foot"><span>Fonte dati: {s?.station?.name ?? "stazione Meteor"} · GRAVES 143.050 MHz{st?.time ? ` · ultimo aggiornamento ${ago(st.time, now)}` : ""}</span><span>A.R.G.H. · Meteor Observatory</span></footer>
      </div>
      {toast && <div key={toast.k} className="toast">☄ Nuova meteora · <b style={{ color: CLS[toast.e.class].color }}>{CLS[toast.e.class].name}</b> · {fx(toast.e.duration, 2)} s · {fx(toast.e.peak_snr)} dB</div>}
    </div>
  );
}
