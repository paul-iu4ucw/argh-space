# Stazione Meteor → sito A.R.G.H.

Il detector **Meteor-Pi** (radar passivo GRAVES, 143,050 MHz) resta sul Raspberry e continua a funzionare come sempre.
In più, un piccolo script (`argh_meteor_sync.py`, solo libreria standard di Python) legge l'API locale del detector e manda i dati al sito,
dove finiscono nel database di A.R.G.H. e compaiono in **Dashboard › Meteors**.

```
Meteor-Pi (Raspberry)                              argh.space
  detector  ──►  API locale :8080  ──►  argh_meteor_sync.py  ──HTTPS──►  /api/v1/meteor/ingest  ──►  database
```

Si parla solo in uscita (il Raspberry chiama il sito): niente porte da aprire sul router.

## 1. Sul sito (una volta)

1. **Admin › Meteors › Nuova stazione**: identificativo `argh-meteor-01`, nome, località.
2. Si apre una finestra con l'**URL dell'API** e la **chiave API**: copiali subito, la chiave non viene più mostrata
   (se la perdi: icona chiave → nuova chiave; quella vecchia smette di funzionare).

## 2. Sul Raspberry

```bash
# lo script (copialo da questo repository)
sudo install -m 755 argh_meteor_sync.py /usr/local/bin/argh_meteor_sync.py

# le due variabili: URL e chiave
sudo tee /etc/argh-meteor.env >/dev/null <<'EOF'
ARGH_API_URL=https://argh.space/api/v1/meteor
ARGH_API_KEY=argh_met_…la chiave copiata dal sito…
# METEOR_LOCAL_URL=http://127.0.0.1:8080     # solo se il detector usa un'altra porta
EOF
sudo chmod 600 /etc/argh-meteor.env

# prova: deve rispondere "OK: stazione argh-meteor-01 …"
set -a; . /etc/argh-meteor.env; set +a
python3 /usr/local/bin/argh_meteor_sync.py --check
```

### Prima sincronizzazione (storico)

```bash
python3 /usr/local/bin/argh_meteor_sync.py --full
```

Invia tutto lo storico che il detector ha ancora: circa **1.200 meteore** + le frammentazioni (con waterfall e curva di luce, ~7 KB l'una),
i **conteggi orari** di aerei, disturbi e portanti, e i punti di **rumore**. Va a lotti di 100 eventi e scrive l'avanzamento; richiede qualche minuto.
Si può interrompere e rilanciare: il sito riconosce gli eventi già ricevuti, non ci sono doppioni.

### Servizio permanente

```bash
sudo tee /etc/systemd/system/argh-meteor-sync.service >/dev/null <<'EOF'
[Unit]
Description=Invio dei dati Meteor ad A.R.G.H.
After=network-online.target
Wants=network-online.target

[Service]
EnvironmentFile=/etc/argh-meteor.env
ExecStart=/usr/bin/python3 /usr/local/bin/argh_meteor_sync.py --loop
Restart=always
RestartSec=20

[Install]
WantedBy=multi-user.target
EOF
sudo systemctl daemon-reload && sudo systemctl enable --now argh-meteor-sync
journalctl -u argh-meteor-sync -f        # per vedere cosa fa
```

Cosa fa in ciclo: ogni **30 s** manda lo stato del ricevitore (rumore, guadagni, saturazione, ppm, uptime) e ogni **60 s** gli eventi nuovi.
Se la rete cade, riprova al giro dopo e recupera tutto da dove il sito era rimasto (`GET /state`).

## 3. Cosa compare sul sito

| Dato | Da dove |
|---|---|
| meteore (sottodense, sovradense, head echo), frammentazioni | eventi singoli, con waterfall, curva di luce, durata, Doppler, magnitudine, massa, diametro |
| aerei, disturbi, portanti | solo conteggi orari (sono migliaia al giorno: non servono i singoli eventi) |
| «In ascolto / Ricevitore fermo» | arrivo dell'ultimo stato (entro 150 s = in ascolto) |
| grafico del rumore | serie del detector (un punto ogni ~4 min) |

La scheda **Live** (waterfall in tempo reale) resta sul dashboard locale del Raspberry: non passa dal sito.

---

## Riferimento dell'API

Base: `https://argh.space/api/v1/meteor` · autenticazione: `Authorization: Bearer <chiave API>` · corpo JSON.

### `POST /ingest` — invio dati (schema `argh.meteor.batch/1`)

Ogni campo è facoltativo; si possono mandare insieme o separati. Massimo 8 MB per richiesta, 500 eventi, 5000 conteggi orari, 5000 punti di rumore.

```jsonc
{
  "schema": "argh.meteor.batch/1",
  "status": {                       // stato del ricevitore (ogni 30–60 s)
    "station": "Meteor-Pi", "location": "Italia", "antenna": "Tuner 1 50 ohm", "mode": "SDR",
    "noise_db": -85.47, "ifgr": 40, "rfgr": 0, "clip_pct": 0.0, "overflows": 0, "ppm": -0.6,
    "uptime_s": 65993, "fs_out": 5000, "in_event": false, "time": 1797932810.1
  },
  "events": [ {                     // lo stesso JSON di <detector>/api/event/<id>
    "id": 9614, "class": "underdense", "ts_start": 1797932536.0241816,   // secondi Unix UTC
    "duration": 0.173, "peak_snr": 18.66, "energy": 5.7, "doppler_peak": -30.7, "doppler_drift": 0, "doppler_span": 12.5,
    "width": 58.6, "rise": 0.021, "tau": 0.067, "plateau": 0.1, "decay_r2": 0.844, "fading": 1, "q": 2.06e13,
    "mag": 6.72, "mass_g": 0.00018, "diam_mm": 0.703, "v_assumed": 33, "shower": "Ursidi",
    "ts_peak": 1797932536.045, "lc_t0": 1797932535.263, "lc_dt": 0.025, "lightcurve": [ … ],           // facoltativi
    "wf": "<base64>", "wf_rows": 81, "wf_cols": 61, "wf_f0": -292.97, "wf_df": 9.765625, "wf_dt": 0.025
  } ],
  "hourly": [ { "hour": 1797930000, "class": "interference", "n": 41 } ],   // classi: aircraft | interference | carrier
  "noise": [ [1797932640, -85.05] ]                                       // [secondi Unix, dB]
}
```

* `class` degli eventi: `underdense`, `overdense`, `head_echo`, `fragment`. Aerei, disturbi e portanti si mandano **solo** in `hourly`.
* `hour` è l'inizio dell'ora UTC (arrotondato per difetto). Rimandare la stessa ora+classe **sostituisce** il valore: si può rimandare l'ora in corso.
* Gli eventi si riconoscono dall'`id` assegnato dal detector: rimandarli li aggiorna, non li duplica. Se il database del detector viene azzerato (gli `id` ripartono da 1), crea una **nuova stazione** sul sito con un nuovo identificativo.
* Un elemento non valido non blocca gli altri: finisce in `events.rejected` con il motivo.

Risposte: `200` salvato · `400` JSON/schema non valido o troppi elementi · `401` chiave errata o stazione disattivata · `413` troppo grande.

```json
{ "status": "ok", "events": { "created": 98, "updated": 2, "rejected": [] }, "hourly": { "saved": 12, "rejected": 0 }, "noise": { "saved": 60, "rejected": 0 }, "statusSaved": true }
```

### `GET /state` — dove è arrivato il sito

```json
{ "station": "argh-meteor-01", "server_time": 1797933574.1, "last_event_id": 9614, "last_event_ts": 1797932536.0,
  "events_total": 1360, "meteors_total": 1176, "last_hourly": 1797930000, "last_noise_ts": 1797932640 }
```

Lo script lo usa per mandare solo ciò che manca.

## Problemi comuni

| Sintomo | Causa |
|---|---|
| `Chiave API rifiutata (401)` | chiave sbagliata, stazione disattivata, o chiave rigenerata: aggiorna `/etc/argh-meteor.env` e riavvia il servizio |
| Il sito dice «La stazione non invia dati» | lo stato non arriva da più di 150 s: controlla `journalctl -u argh-meteor-sync` e che il detector risponda su `:8080` |
| `detector non raggiungibile` | il detector è fermo o usa un'altra porta (`METEOR_LOCAL_URL`) |
| Eventi scartati «ts_start non valido» | l'orologio del Raspberry è sbagliato (NTP) |
