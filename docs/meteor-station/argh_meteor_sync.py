#!/usr/bin/env python3
"""Invia al sito A.R.G.H. (argh.space) i dati del detector Meteor-Pi.

Va eseguito sul Raspberry accanto al detector: legge l'API locale del detector (http://127.0.0.1:8080)
e la manda a  <ARGH_API_URL>/ingest  (schema argh.meteor.batch/1). Solo libreria standard di Python 3.8+.

Variabili d'ambiente
  ARGH_API_URL     URL dell'API, es. https://argh.space/api/v1/meteor        (obbligatoria)
  ARGH_API_KEY     chiave API della stazione (Admin > Meteors > Stazioni)       (obbligatoria)
  METEOR_LOCAL_URL API locale del detector, predefinito http://127.0.0.1:8080

Uso
  argh_meteor_sync.py --full      prima sincronizzazione: tutto lo storico (eventi, conteggi orari, rumore)
  argh_meteor_sync.py --once      un solo giro di sincronizzazione e esce
  argh_meteor_sync.py --loop      resta in esecuzione: stato ogni 30 s, eventi nuovi ogni 60 s (è l'uso normale, da servizio systemd)
  argh_meteor_sync.py --check     controlla chiave e raggiungibilità, senza inviare dati

È sicuro rilanciarlo: il sito riconosce gli eventi già ricevuti. Non cancella nulla, né sul Raspberry né sul sito.
"""
import argparse, csv, io, json, os, sys, time, urllib.error, urllib.request
from collections import Counter

LOCAL = os.environ.get("METEOR_LOCAL_URL", "http://127.0.0.1:8080").rstrip("/")
API = os.environ.get("ARGH_API_URL", "").rstrip("/")
if API.endswith("/ingest"):
    API = API[: -len("/ingest")]
KEY = os.environ.get("ARGH_API_KEY", "")
SCHEMA = "argh.meteor.batch/1"
EVENT_CLASSES = {"underdense", "overdense", "head_echo", "fragment"}   # inviati come eventi singoli, con waterfall e curva di luce
COUNT_CLASSES = {"aircraft", "interference", "carrier"}                # solo conteggi orari
BATCH = 100                                                            # eventi per richiesta (~7 KB ciascuno)
HEARTBEAT_S, EVENTS_S = 30, 60


def log(*a):
    print(time.strftime("%Y-%m-%d %H:%M:%S"), *a, flush=True)


def local_get(path, timeout=30, raw=False):
    with urllib.request.urlopen(LOCAL + path, timeout=timeout) as r:
        data = r.read()
    return data.decode("utf-8") if raw else json.loads(data)


class Unauthorized(Exception):
    pass


def site(method, path, body=None, timeout=60):
    """Chiamata al sito. Restituisce il JSON, oppure None se il sito non è raggiungibile (si riprova al giro dopo)."""
    data = json.dumps(body, separators=(",", ":")).encode() if body is not None else None
    req = urllib.request.Request(API + path, data=data, method=method, headers={"Authorization": "Bearer " + KEY, "Content-Type": "application/json", "User-Agent": "argh-meteor-sync/1"})
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return json.loads(r.read())
    except urllib.error.HTTPError as e:
        if e.code == 401:
            raise Unauthorized()
        log(f"sito: HTTP {e.code} su {path}: {e.read()[:300]!r}")
    except Exception as e:  # rete assente, timeout, DNS…
        log(f"sito non raggiungibile ({e}): riprovo")
    return None


def status():
    """Stato del ricevitore, come lo dà il detector."""
    try:
        return local_get("/api/summary", 10).get("status")
    except Exception as e:
        log(f"detector non raggiungibile ({e})")
        return None


def heartbeat():
    st = status()
    if st is not None:
        site("POST", "/ingest", {"schema": SCHEMA, "status": st}, 20)


def export_rows(days):
    text = local_get(f"/api/export.csv?days={days}", 120, raw=True)
    return list(csv.DictReader(io.StringIO(text)))


def num(v):
    try:
        return float(v) if v not in ("", None) else None
    except ValueError:
        return None


def event_payload(row):
    """L'evento completo (con waterfall e curva di luce); se il dettaglio non c'è, almeno le misure dell'esportazione."""
    try:
        return local_get(f"/api/event/{row['id']}", 20)
    except Exception:
        ev = {"id": int(row["id"]), "class": row["class"], "ts_start": num(row["ts_start"])}
        for k in ("duration", "peak_snr", "energy", "doppler_peak", "doppler_drift", "doppler_span", "width", "rise", "tau", "plateau", "fading", "decay_r2", "q", "mag", "mass_g", "diam_mm", "v_assumed"):
            ev[k] = num(row.get(k))
        ev["shower"] = row.get("shower") or None
        return ev


def hourly_counts(rows, since_ts=0):
    c = Counter()
    for r in rows:
        if r["class"] in COUNT_CLASSES:
            t = num(r["ts_start"])
            if t and t >= since_ts:
                c[(int(t // 3600) * 3600, r["class"])] += 1
    return [{"hour": h, "class": k, "n": n} for (h, k), n in sorted(c.items())]


def noise_points(after_ts):
    try:
        pts = local_get("/api/stats?days=3650", 60).get("noise") or []
    except Exception as e:
        log(f"rumore non disponibile ({e})")
        return []
    return [p for p in pts if p[0] > (after_ts or 0)]


def sync(full=False):
    st = site("GET", "/state", None, 20)
    if st is None:
        return False
    last_id = 0 if full else st["last_event_id"]
    days = 3650 if (full or last_id == 0) else 3
    rows = export_rows(days)
    new = sorted((r for r in rows if r["class"] in EVENT_CLASSES and int(r["id"]) > last_id), key=lambda r: int(r["id"]))
    log(f"{len(new)} eventi da inviare (ultimo sul sito: {st['last_event_id']}, storico richiesto: {days} giorni)")
    stat = status()
    sent = 0
    for i in range(0, len(new), BATCH):
        chunk = [event_payload(r) for r in new[i:i + BATCH]]
        res = site("POST", "/ingest", {"schema": SCHEMA, "events": chunk, **({"status": stat} if i == 0 and stat else {})}, 120)
        if res is None:
            return False
        sent += len(chunk)
        rej = res["events"]["rejected"]
        log(f"  {sent}/{len(new)} (nuovi {res['events']['created']}, aggiornati {res['events']['updated']}, scartati {len(rej)})")
        for x in rej[:5]:
            log("   scartato:", x)

    # conteggi orari di aerei/disturbi/portanti: tutto lo storico la prima volta, poi le ultime ore (l'ora in corso cambia ancora)
    horizon = 0 if (full or last_id == 0 or not st.get("last_hourly")) else st["last_hourly"] - 3 * 3600
    hourly = hourly_counts(rows, horizon)
    for i in range(0, len(hourly), 2000):
        if site("POST", "/ingest", {"schema": SCHEMA, "hourly": hourly[i:i + 2000]}, 60) is None:
            return False
    if hourly:
        log(f"{len(hourly)} conteggi orari inviati")

    pts = noise_points(0 if full else st.get("last_noise_ts"))
    for i in range(0, len(pts), 2000):
        if site("POST", "/ingest", {"schema": SCHEMA, "noise": pts[i:i + 2000]}, 60) is None:
            return False
    if pts:
        log(f"{len(pts)} punti di rumore inviati")
    if not new and stat:
        site("POST", "/ingest", {"schema": SCHEMA, "status": stat}, 20)
    return True


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    g = ap.add_mutually_exclusive_group(required=True)
    g.add_argument("--full", action="store_true"); g.add_argument("--once", action="store_true")
    g.add_argument("--loop", action="store_true"); g.add_argument("--check", action="store_true")
    a = ap.parse_args()
    if not API or not KEY:
        sys.exit("Imposta ARGH_API_URL e ARGH_API_KEY (vedi la guida in testa al file).")
    try:
        if a.check:
            st = site("GET", "/state", None, 20)
            if st is None:
                sys.exit("Sito non raggiungibile.")
            print(f"OK: stazione {st['station']}, sul sito {st['meteors_total']} meteore, ultimo evento {st['last_event_id']}.")
            return
        if a.full or a.once:
            sys.exit(0 if sync(full=a.full) else 1)
        last_events = 0.0
        while True:
            t = time.time()
            if t - last_events >= EVENTS_S:
                last_events = t
                sync()
            else:
                heartbeat()
            time.sleep(HEARTBEAT_S)
    except Unauthorized:
        sys.exit("Chiave API rifiutata (401): controlla ARGH_API_KEY, oppure genera una nuova chiave in Admin > Meteors.")
    except KeyboardInterrupt:
        pass


if __name__ == "__main__":
    main()
