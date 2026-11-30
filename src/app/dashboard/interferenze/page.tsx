import type { Metadata } from "next";
import { Construction, Info } from "lucide-react";
import { DashShell } from "../shell";
import { getPrefs } from "@/lib/dash-store";
import { fmtDateTime, fmtFreq, fmtTemp, fmtTime, fmtUptime, hour12, tzLabel, tzName } from "@/lib/dash-prefs";
import { getContent } from "@/lib/i18n";
import { prisma } from "@/lib/db";
import { canSeeDashboard, isDashboardPublic } from "@/lib/dash-access";
import { STALE_MIN, stationStatus, stationSummary, trend } from "@/lib/rfi";
import { HeatMap, clsColor } from "../charts";
import { HeatScale } from "../heat-scale";
import { RfiBoard, type Series } from "../rfi-board";
import { QualityInfo, type QualityText } from "../quality-info";
import { StationPicker } from "../station-picker";
import { SignalTabs } from "../signal-tabs";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Interferenze RF a 1420 MHz",
    description: "Qualità della banda dell'idrogeno neutro misurata in tempo reale dalle stazioni A.R.G.H.: indice, andamento, orari più puliti e segnali ricorrenti.",
    robots: { index: await isDashboardPublic(), follow: true }, // nei motori di ricerca solo quando è pubblica
  };
}

const SOON = {
  it: { title: "Dashboard in costruzione", p: "Stiamo preparando la dashboard con i dati delle stazioni che misurano le interferenze radio a 1420 MHz. Registrati per essere aggiornato sullo stato dei lavori.", login: "Accedi", register: "Registrati" },
  en: { title: "Dashboard under construction", p: "We are building the dashboard with data from the stations that measure radio interference at 1420 MHz. Sign up to stay updated on how the work is going.", login: "Sign in", register: "Sign up" },
} as const;

const T = {
  it: {
    changeHint: "Variazione nel periodo", inBandShort: "In banda", marginShort: "Margine",
    nav: { status: "Stato attuale", trend: "Andamento", heat: "Orari più puliti", windows: "Finestre pulite e salute", signals: "Segnali ricorrenti", legend: "Come leggere l'indice" },
    title: "Interferenze RF", intro: "Stazioni di monitoraggio A.R.G.H. sulla banda dell'idrogeno neutro, 1400–1427 MHz. Un rapporto ogni 30 minuti.",
    none: "Nessuna stazione attiva per ora.", noData: "Nessun rapporto ricevuto ancora.", online: "Online", offline: "Non raggiungibile", index: "Indice di qualità", cls: "Classe",
    updated: "Ultimo rapporto", occBand: "Occupazione della banda", occHi: "Finestra riga H I", noise: "Aumento del rumore", days7: "7 giorni", days30: "30 giorni",
    trend: "Andamento dell'indice di qualità", trendHi: "Occupazione della finestra H I", heat: "Quando la banda è più pulita", scale: "Scala colori", scaleAbs: "Assoluta (0–100)", scaleRel: "Relativa (min–max)", heatNote: "Media degli ultimi 30 giorni (fuso orario dalle impostazioni). Verde = pulito, rosso = disturbato, grigio = nessun dato.",
    sig: "Segnali ricorrenti", sigNote: "Le frequenze più presenti tra i segnali principali degli ultimi 30 giorni.", freq: "Frequenza (MHz)", times: "Rapporti", avgOcc: "Occupazione media", maxEx: "Max sopra il fondo", inBand: "In banda protetta", yes: "Sì", no: "No (margine)",
    clean: "Finestre pulite (ultime 24 ore)", cleanNote: "Periodi di classe A: i migliori momenti per osservare la riga H I.", cleanNone: "Nessun periodo di classe A nelle ultime 24 ore.",
    health: "Salute della stazione", cpu: "Temperatura CPU", uptime: "Uptime", legend: "Come leggere l'indice",
    classes: [["A", "90–100", "Sito pulito: osservazioni H I senza restrizioni"], ["B", "75–90", "Interferenze occasionali: osservazioni possibili"], ["C", "50–75", "Interferenze frequenti o un segnale nella finestra H I: meglio pianificare"], ["D", "0–50", "Sito disturbato: osservazioni sconsigliate"]],
    method: "L'indice parte da 100 e perde punti per l'occupazione della banda, per quella della finestra H I e per l'aumento del rumore di fondo. Le potenze sono relative (dBFS) finché la stazione non è calibrata; la posizione è approssimata.",
    days: ["Lun", "Mar", "Mer", "Gio", "Ven", "Sab", "Dom"], tip: (d: string, h: number, q: number | null, n: number) => `${d} ${h}:00 · ${q === null ? "nessun dato" : `indice ${q.toFixed(0)} (${n} rapporti)`}`, locale: "it-IT", hours: "h", position: "Posizione (±1 km)", stations: "Stazioni", station: "Stazione", peak: "Picco sul fondo", bandCol: "Banda", protectedB: "Protetta", margin: "Margine", online1: "online", choose: "Scegli la stazione", searchSt: "Cerca una stazione…", noSt: "Nessuna stazione trovata.",
    detected: "Segnali rilevati", ignored: "Segnali ignorati", of: "su", notes: "Note", fixed: "Sempre presente", hiWin: "Finestra H I", spur: "Spuria della stazione", rare: "Vista di rado",
    detectedHelp: "Contano nell'indice. «Sempre presente» indica una riga fissa: è sospetta, ma va verificata prima di escluderla.",
    ignoredHelp: "Spurie note del ricevitore, che la stazione esclude dall'indice, e righe viste in meno del 5% dei rapporti.",
    premiseT: "Come leggere questi dati.", premise: "Sono le misure così come le registra la stazione, non calibrate e non ancora verificate. Una parte dei segnali può essere generata dalla stazione stessa o dall'elettronica vicina (computer, alimentatori, cavi) e non da trasmettitori esterni: righe sempre presenti e a frequenza fissa sono sospette. L'indice può quindi risultare peggiore delle reali condizioni radio del sito.",
  },
  en: {
    changeHint: "Change over the period", inBandShort: "In band", marginShort: "Margin",
    nav: { status: "Current status", trend: "Trend", heat: "Cleanest hours", windows: "Clean windows and health", signals: "Recurring signals", legend: "How to read the index" },
    title: "RF interference", intro: "A.R.G.H. monitoring stations on the neutral hydrogen band, 1400–1427 MHz. One report every 30 minutes.",
    none: "No active station yet.", noData: "No report received yet.", online: "Online", offline: "Unreachable", index: "Quality index", cls: "Class",
    updated: "Last report", occBand: "Band occupancy", occHi: "H I line window", noise: "Noise rise", days7: "7 days", days30: "30 days",
    trend: "Quality index over time", trendHi: "H I window occupancy", heat: "When the band is cleanest", scale: "Colour scale", scaleAbs: "Absolute (0–100)", scaleRel: "Relative (min–max)", heatNote: "Average over the last 30 days (time zone from settings). Green = clean, red = disturbed, grey = no data.",
    sig: "Recurring signals", sigNote: "Frequencies that appear most often among the main signals in the last 30 days.", freq: "Frequency (MHz)", times: "Reports", avgOcc: "Average occupancy", maxEx: "Max above floor", inBand: "In protected band", yes: "Yes", no: "No (margin)",
    clean: "Clean windows (last 24 hours)", cleanNote: "Class A periods: the best times to observe the H I line.", cleanNone: "No class A period in the last 24 hours.",
    health: "Station health", cpu: "CPU temperature", uptime: "Uptime", legend: "How to read the index",
    classes: [["A", "90–100", "Clean site: H I observations without restrictions"], ["B", "75–90", "Occasional interference: observations possible"], ["C", "50–75", "Frequent interference or a signal in the H I window: plan observations"], ["D", "0–50", "Disturbed site: observations not recommended"]],
    method: "The index starts at 100 and loses points for band occupancy, H I window occupancy and noise-floor rise. Powers are relative (dBFS) until the station is calibrated; the position is approximate.",
    days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], tip: (d: string, h: number, q: number | null, n: number) => `${d} ${h}:00 · ${q === null ? "no data" : `index ${q.toFixed(0)} (${n} reports)`}`, locale: "en-GB", hours: "h", position: "Position (±1 km)", stations: "Stations", station: "Station", peak: "Peak above floor", bandCol: "Band", protectedB: "Protected", margin: "Margin", online1: "online", choose: "Choose a station", searchSt: "Search a station…", noSt: "No station found.",
    detected: "Detected signals", ignored: "Ignored signals", of: "of", notes: "Notes", fixed: "Always present", hiWin: "H I window", spur: "Station spur", rare: "Rarely seen",
    detectedHelp: "They count towards the index. «Always present» marks a fixed line: suspicious, but it must be verified before excluding it.",
    ignoredHelp: "Known receiver spurs, which the station already leaves out of the index, and lines seen in less than 5% of reports.",
    premiseT: "How to read this data.", premise: "These are the measurements as the station records them, not calibrated and not yet verified. Some signals may be generated by the station itself or by nearby electronics (computer, power supplies, cables) rather than by external transmitters: lines that are always present at a fixed frequency are suspect. The index may therefore look worse than the actual radio conditions at the site.",
  },
} as const;

const QI: Record<"it" | "en", QualityText> = {
  it: {
    button: "Come si calcola l'indice", close: "Chiudi", title: "Come si calcola l'indice di qualità",
    intro: "L'indice va da 0 a 100 e dice quanto la banda dell'idrogeno neutro (1400–1427 MHz) è libera da interferenze nell'ultimo periodo di misura di 30 minuti. Si parte da 100 e si tolgono punti per cinque motivi.",
    head: ["Motivo", "Punti tolti"],
    rows: [
      ["Occupazione della banda", "Quanta parte della banda e del tempo è occupata da segnali.", "2 per ogni 1%"],
      ["Occupazione della finestra H I", "La stessa misura entro ±500 kHz dalla riga dell'idrogeno (1420,406 MHz), la zona più importante per le osservazioni.", "3 per ogni 1%"],
      ["Aumento del rumore di fondo", "Rispetto al valore più basso degli ultimi 7 giorni.", "4 per ogni dB oltre 0,5 dB"],
      ["Segnali in banda", "Per ogni segnale: 0,1 per dB sopra il fondo, moltiplicato per la frazione di tempo in cui è presente.", "al massimo 10 in tutto"],
      ["Segnali nella finestra H I", "Per ogni segnale: 2 per dB sopra il fondo (al massimo 20), moltiplicato per la frazione di tempo in cui è presente.", "al massimo 40 in tutto"],
    ],
    example: "Esempio: un segnale di 10 dB sempre presente nella finestra H I toglie 20 punti; lo stesso segnale altrove nella banda ne toglie 1.",
    notes: "Contano solo i segnali presenti in almeno il 10% del tempo. I disturbi prodotti dalla stazione stessa (armoniche del clock del ricevitore, multipli di 14,4 MHz) sono esclusi. Le potenze sono relative (dBFS) finché la stazione non è calibrata.",
    classesTitle: "Classi",
    classes: [["A", "90–100", "Sito pulito: osservazioni H I senza restrizioni"], ["B", "75–90", "Interferenze occasionali: osservazioni possibili"], ["C", "50–75", "Interferenze frequenti o un segnale nella finestra H I: meglio pianificare"], ["D", "0–50", "Sito disturbato: osservazioni sconsigliate"]],
  },
  en: {
    button: "How the index works", close: "Close", title: "How the quality index works",
    intro: "The index runs from 0 to 100 and shows how free the neutral hydrogen band (1400–1427 MHz) is from interference over the last 30-minute measurement period. It starts at 100 and loses points for five reasons.",
    head: ["Reason", "Points removed"],
    rows: [
      ["Band occupancy", "How much of the band and of the time is taken by signals.", "2 per 1%"],
      ["H I window occupancy", "The same measure within ±500 kHz of the hydrogen line (1420.406 MHz), the most important region for observations.", "3 per 1%"],
      ["Noise floor rise", "Compared with the lowest value of the last 7 days.", "4 per dB above 0.5 dB"],
      ["Signals in the band", "For each signal: 0.1 per dB above the noise floor, multiplied by the fraction of time it is present.", "at most 10 in total"],
      ["Signals in the H I window", "For each signal: 2 per dB above the noise floor (at most 20), multiplied by the fraction of time it is present.", "at most 40 in total"],
    ],
    example: "Example: a 10 dB signal that is always present in the H I window removes 20 points; the same signal elsewhere in the band removes 1.",
    notes: "Only signals present at least 10% of the time count. Interference produced by the station itself (receiver clock harmonics, multiples of 14.4 MHz) is excluded. Power levels are relative (dBFS) until the station is calibrated.",
    classesTitle: "Classes",
    classes: [["A", "90–100", "Clean site: H I observations without restrictions"], ["B", "75–90", "Occasional interference: observations possible"], ["C", "50–75", "Frequent interference or a signal in the H I window: plan observations"], ["D", "0–50", "Disturbed site: observations not recommended"]],
  },
};

const QC = { A: clsColor("A"), B: clsColor("B"), C: clsColor("C"), D: clsColor("D") };
const n1 = (v: number | null | undefined, u = "") => (v === null || v === undefined ? "—" : `${v.toFixed(1)}${u}`);

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ station?: string; days?: string }> }) {
  const { prefs } = await getPrefs();
  const { lang, t } = await getContent(), L = T[lang], q = await searchParams, days: 7 | 30 = q.days === "30" ? 30 : q.days === "7" ? 7 : prefs.days;
  // se non è pubblica, i dati li vedono utenti registrati e amministratore; gli altri una pagina «in costruzione»
  const allowed = await canSeeDashboard();
  if (!allowed) {
    const C = SOON[lang], next = encodeURIComponent("/dashboard");
    return (
      <DashShell active="dashboard">
        <div className="dash">
          <section className="dsh-soon">
            <Construction size={46} />
            <h1>{C.title}</h1>
            <p>{C.p}</p>
            <p className="dsh-soon-act"><a className="btn" href={`/account/login?next=${next}`}>{C.login}</a><a className="btn ghost" href={`/account/register?next=${next}`}>{C.register}</a></p>
          </section>
        </div>
      </DashShell>
    );
  }
  const stations = await prisma.rfiStation.findMany({ where: { active: true, approved: true }, orderBy: { stationId: "asc" } }).catch(() => []);
  const st = stations.find((s) => s.stationId === q.station) ?? stations[0];
  const sum = st ? await stationSummary(st, days, tzName(prefs)).catch(() => null) : null;
  // andamento di tutte le stazioni attive (la selezionata per prima): il grafico le confronta
  const ordered = st ? [st, ...stations.filter((x) => x.id !== st.id)].slice(0, 4) : [];
  const trends = await Promise.all(ordered.map((x) => (x.id === st?.id && sum ? Promise.resolve(sum.trend) : trend(x.id, days).catch(() => ({ bucket: "hour" as const, points: [] })))));
  const series: Series[] = ordered.map((x, i) => ({ id: x.stationId, name: x.name, points: trends[i].points.map((p) => ({ t: new Date(p.t).toISOString(), q: p.qualityIndex, band: p.occupancyProtectedPct, hi: p.occupancyHiWindowPct, noise: p.noiseRiseDb })) }));
  // ultimo stato di tutte le stazioni, per la tabella di confronto
  const overview = await Promise.all(stations.map((x) => (x.id === st?.id && sum ? Promise.resolve(sum.status) : stationStatus(x).catch(() => null))));
  const fmt = (d: Date | null | undefined) => fmtDateTime(d, prefs, L.locale);
  const href = (s: string, d: number) => `/dashboard/interferenze?station=${s}&days=${d}`;
  const latest = sum?.status.latest;
  // «ricorrente» vuol dire visto in almeno il 5% dei rapporti del periodo
  const total = sum?.reports30d ?? 0, rare = (n: number) => total > 0 && n / total < 0.05;
  const detected = (sum?.recurringSignals ?? []).filter((x) => !rare(x.reports));
  const ignored = [
    ...(sum?.instrumentSpurs ?? []).map((x) => ({ ...x, why: L.spur })),
    ...(sum?.recurringSignals ?? []).filter((x) => rare(x.reports)).map((x) => ({ ...x, why: L.rare })),
  ];
  // finestra della riga H I: ±500 kHz da 1420,406 MHz
  const inHi = (f: number) => Math.abs(f - 1420.406) <= 0.5;
  const sigTable = (rows: { freqMhz: number; reports: number; avgOccupancyPct: number | null; maxExcessDb: number | null }[], note: (i: number) => React.ReactNode) => (
    <div className="dx-scroll">
      <table className="dx-sig">
        <thead><tr><th>{L.freq}</th><th>{L.avgOcc}</th><th>{L.peak}</th><th>{L.times}</th><th>{L.notes}</th></tr></thead>
        <tbody>
          {rows.length === 0 && <tr><td colSpan={5}>—</td></tr>}
          {rows.map((x, i) => (
            <tr key={x.freqMhz}>
              <td className="dx-freq">{fmtFreq(x.freqMhz, prefs)}</td>
              <td data-label={L.avgOcc}><span className="dx-bar"><i style={{ width: `${Math.max(2, Math.min(100, x.avgOccupancyPct ?? 0))}%` }} /></span>{n1(x.avgOccupancyPct, "%")}</td>
              <td data-label={L.peak}>{n1(x.maxExcessDb, " dB")}</td>
              <td data-label={L.times}>{x.reports} <span className="dx-when">{L.of} {total}</span></td>
              <td className="dx-notes">{note(i)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
  const online = overview.filter((o) => o?.reachable).length;
  return (
    <DashShell active="dashboard">
      <div className="dash dx">
        <header className="dx-head">
          <div><h1>{L.title}</h1><p>{L.intro}</p></div>
        </header>
        <p className="dx-premise" role="note"><Info size={17} /><span><b>{L.premiseT}</b> {L.premise}</span></p>

        {!st || !sum ? <p className="dsh-empty">{L.none}</p> : (
          <>
            <section id="stato">
              <div className="dx-title"><h2>{L.stations}</h2><span>{online}/{stations.length} {L.online1}</span></div>
              <div className="dx-bar-row">
                <StationPicker
                  current={st.stationId}
                  labels={{ choose: L.choose, search: L.searchSt, none: L.noSt, online: L.online, offline: `${L.offline} (>${STALE_MIN} min)` }}
                  items={stations.map((x, i) => {
                    const r = overview[i]?.latest;
                    return { id: x.stationId, name: x.name, href: href(x.stationId, days), online: !!overview[i]?.reachable, cls: r?.qualityClass ?? null, q: n1(r?.qualityIndex), color: clsColor(r?.qualityClass) };
                  })}
                />
                <div className="dx-tools">
                <QualityInfo t={QI[lang]} colors={QC} />
                <nav className="dx-seg">
                  <a href={href(st.stationId, 7)} aria-current={days === 7 ? "true" : undefined}>{L.days7}</a>
                  <a href={href(st.stationId, 30)} aria-current={days === 30 ? "true" : undefined}>{L.days30}</a>
                </nav>
              </div>
              </div>
            </section>

            <section id="andamento">
              <div className="dx-title">
                <h2>{st.name}</h2>
                <span className="dx-meta">
                  <span><small>{L.updated}</small> {fmt(sum.status.lastSeenAt)}</span>
                  {sum.station.lat !== null && <span><small>{L.position}</small> {sum.station.lat}, {sum.station.lon}</span>}
                  <span><small>{L.cpu}</small> {fmtTemp(sum.status.health?.cpuTempC, prefs)}</span>
                  <span><small>{L.uptime}</small> {fmtUptime(sum.status.health?.uptimeH, prefs)}</span>
                </span>
              </div>
              {!latest && <p className="meta">{L.noData}</p>}
              <RfiBoard
                series={series} bucket={sum.trend.bucket as "hour" | "day"} locale={L.locale} tz={tzName(prefs)} hour12={hour12(prefs)}
                latest={latest ? { cls: latest.qualityClass, values: { q: latest.qualityIndex, band: latest.occupancyProtectedPct, hi: latest.occupancyHiWindowPct, noise: latest.noiseRiseDb } } : null}
                labels={{ metrics: { q: L.index, band: L.occBand, hi: L.occHi, noise: L.noise }, change: L.changeHint, noData: L.noData, reports: L.times }}
                clsColors={{ A: clsColor("A"), B: clsColor("B"), C: clsColor("C"), D: clsColor("D") }}
              />
            </section>

            <section id="orari">
              <div className="dx-title"><h2>{L.heat}</h2><HeatScale value={prefs.heat} label={L.scale} abs={L.scaleAbs} rel={L.scaleRel} /></div>
              <p className="dx-note">{L.heatNote}</p>
              <HeatMap cells={sum.hourlyMap} days={[...L.days]} tip={L.tip} scale={prefs.heat} />
            </section>

            <div className="dx-cols">
              <section id="segnali">
                <div className="dx-title"><h2>{L.sig}</h2></div>
                <SignalTabs tabs={[
                  { label: L.detected, count: detected.length, help: L.detectedHelp, content: sigTable(detected, (i) => {
                    const x = detected[i], always = total >= 10 && x.reports / total >= 0.95 && (x.avgOccupancyPct ?? 0) >= 99;
                    return <>{inHi(x.freqMhz) && <span className="dx-tag hi">{L.hiWin}</span>}{always && <span className="dx-tag">{L.fixed}</span>}</>;
                  }) },
                  { label: L.ignored, count: ignored.length, help: L.ignoredHelp, content: sigTable(ignored, (i) => <span className="dx-tag">{ignored[i].why}</span>) },
                ]} />
              </section>
              <section id="finestre">
                <div className="dx-title"><h2>{L.clean}</h2></div>
                <p className="dx-note">{L.cleanNote}</p>
                {sum.cleanWindows.length === 0 ? <p className="dx-none">{L.cleanNone}</p> : (
                  <ul className="dx-windows">{sum.cleanWindows.map((w) => <li key={+new Date(w.start)}><b>{fmtTime(w.start, prefs, L.locale)}–{fmtTime(w.end, prefs, L.locale)}</b><span>{L.index} {w.avgQuality.toFixed(0)}</span></li>)}</ul>
                )}
              </section>
            </div>
          </>
        )}

        <section id="legenda">
          <div className="dx-title"><h2>{L.legend}</h2></div>
          <ul className="dx-classes">{L.classes.map(([c, r, d]) => <li key={c} style={{ borderTopColor: clsColor(c), borderLeftColor: clsColor(c) }}><b>{c} · {r}</b><span>{d}</span></li>)}</ul>
          <p className="dx-note">{L.method}</p>
        </section>
      </div>
    </DashShell>
  );
}
