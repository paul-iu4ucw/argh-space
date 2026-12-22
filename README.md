# A.R.G.H. – Astronomical Radio Ground Hub

Sito del progetto **A.R.G.H.**, radiotelescopio educativo in Emilia-Romagna
(referente: Paolo Marzi, IU4UCW; associazione di supporto: ARI Reggio Emilia).

Il repository contiene:

- la **landing page** (`argh.space`), bilingue IT/EN;
- la **wiki** (`wiki.argh.space`), con contenuti bilingue collegati tra loro;
- la sezione fissa **Strumenti** della wiki (`/strumenti`, `/tools`): il simulatore del beam a 21 cm, non modificabile dall'admin;
- l'**area admin** (`/admin`) per gestire gruppi e pagine della wiki con un editor rich text.

## Stack

- [Next.js 16](https://nextjs.org) (App Router) e React
- Prisma 7 + Postgres (Prisma Postgres), driver `@prisma/adapter-pg`
- Tiptap v3 per l'editor rich text, `sanitize-html` per ripulire i contenuti
- `jose` per l'autenticazione admin (cookie JWT)
- Lucide per le icone
- Deploy su Vercel, regione `fra1`

## Requisiti

- Node.js 20 o superiore
- Un database Postgres raggiungibile (es. Prisma Postgres)

## Avvio in locale

```bash
npm install            # esegue anche `prisma generate`
cp .env.example .env.local
# compila .env.local (vedi sotto)
npm run db:migrate     # applica le migrazioni
npm run dev
```

Il sito è su <http://localhost:3000>, l'admin su <http://localhost:3000/admin>.

### Variabili d'ambiente

| Variabile | Descrizione |
| --- | --- |
| `ADMIN_EMAIL` | Email del proprietario: è l'unica che può creare il primo amministratore da `/admin/setup` |
| `AUTH_SECRET` | Stringa casuale (almeno 32 caratteri) per firmare la sessione |
| `DATABASE_URL` | Connessione diretta, usata da migrazioni e seed |
| `DATABASE_URL_POOLED` | Connessione pooled, usata dall'app se presente (consigliata su Vercel) |
| `NEXT_PUBLIC_SITE_URL` | URL pubblico del sito (canonical, sitemap) |
| `NEXT_PUBLIC_WIKI_URL` | URL pubblico della wiki |
| `NEXT_PUBLIC_GTM_ID` | ID del contenitore Google Tag Manager (facoltativa; in produzione il valore predefinito è `GTM-NFZ4HSFL`). Il tag si carica solo dopo il consenso ai cookie |
| `SMTP_HOST` / `SMTP_PORT` | Server SMTP per le email di conferma (OVH: `ssl0.ovh.net`, porta 465) |
| `SMTP_USER` / `SMTP_PASSWORD` | Casella da cui partono le email; `SMTP_FROM` (opzionale) cambia il mittente |

Non committare `.env.local`. Imposta `AUTH_SECRET` (almeno 32 caratteri, e non cambiarlo più dopo aver attivato il 2FA) prima di andare online.

## Script

| Comando | Cosa fa |
| --- | --- |
| `npm run dev` | Server di sviluppo |
| `npm run build` | `prisma generate` + build di produzione |
| `npm start` | Avvia la build di produzione |
| `npm run db:migrate` | Applica le migrazioni (`prisma migrate deploy`) |
| `npm run db:studio` | Apre Prisma Studio |
| `npm run seed` | Gruppi e pagine di esempio |
| `npm run seed:hardware` | Sezione Hardware (IT `hardware`, EN `hardware-system`) |
| `npm run seed:translations` | Traduzioni EN di Per iniziare, Software, Scuole |
| `npx tsx scripts/check-hisim.ts` | Verifica i calcoli del simulatore (beam, guadagno, convoluzione, conteggio puntamenti) |
| `npx tsx scripts/check-2fa.ts` | Verifica TOTP (vettori RFC 6238), cifratura del segreto e codici di recupero |
| `node scripts/prepare-hi4pi.mjs` | Rigenera `public/sim/hi4pi-lb.png` dalla mappa HI4PI del file HTML originale |

Gli script di seed **sostituiscono** le pagine dei gruppi che gestiscono, comprese le
modifiche fatte dall'admin: non rilanciarli su contenuti già rivisti.

## Struttura

```
prisma/               schema e migrazioni
scripts/              seed dei contenuti della wiki
src/proxy.ts          riscrittura dell'host wiki.* verso /wiki
src/lib/              db, auth, azioni server, contenuti, SEO, i18n
src/lib/i18n/         dizionari it/en per landing, wiki e pagine legali
src/app/              landing, /wiki, /admin, /privacy, /cookie, sitemap, robots
public/               logo e immagini
```

## Come funziona

### Wiki su un sottodominio

`src/proxy.ts` riscrive le richieste dell'host `wiki.*` verso `/wiki`, quindi la wiki
risponde su `wiki.argh.space` senza prefisso. Sul dominio principale resta sotto `/wiki`.
Sitemap, robots e canonical tengono conto dell'host.

### Lingue

- La lingua si sceglie dal cookie `lang`, poi da `Accept-Language`
  (lingue diverse da it/en → en; nessuna indicazione → it), con un fallback lato client.
- Ogni gruppo (`Section`) ha una lingua; le traduzioni sono collegate dal campo **key**
  (stessa key su gruppo e pagina nelle due lingue).
- Il selettore lingua porta alla pagina tradotta; le pagine hanno gli alternate `hreflang`.

### Admin

Gli amministratori sono nel database (tabella `admins`). Il primo si crea da `/admin/setup`: la pagina è aperta solo finché non esiste un amministratore con l'email confermata e accetta soltanto l'indirizzo in `ADMIN_EMAIL`, che va confermato con il link ricevuto per email (serve l'SMTP configurato). Poi si accede da `/admin/login` con email e password (e codice 2FA, se attivo). «Password dimenticata?» invia un link per sceglierne una nuova; da *Sicurezza* si cambia la password e si attiva il 2FA.

Su `/admin`, dopo il login, si possono creare, rinominare, riordinare ed eliminare sezioni e pagine, pubblicare o nascondere una pagina, moderare commenti e utenti. Per collegare una pagina alla sua traduzione usa lo stesso valore nel campo "Collegamento traduzione", sia sulla sezione sia sulla pagina.
L'area admin è marcata `noindex`.

### Strumenti (simulatore)

Sezione fissa, definita nel codice (`src/lib/tools.ts`, testi in `src/lib/i18n/tools.ts`, logica in `src/lib/hisim.ts`, interfaccia in `src/app/wiki/_tools/`). Compare nel menu della wiki, nella home della wiki, nella sitemap e nel cambio lingua. Gli slug `strumenti` e `tools` sono riservati.

### Account, commenti e 2FA

I lettori si registrano su `/account/register` (email confermata con un link inviato via SMTP; chi non conferma riceve un promemoria entro 6 ore e viene eliminato entro 48 ore, tramite il cron orario `/api/cron/purge`; da *Utenti* l'admin può rinviare l'email) e accedono da `/account/login`; da `/account` attivano il 2FA. Se una pagina ha «Feedback dei lettori» attivo, selezionando un testo si può commentare quel passaggio. L'area admin ha un menu laterale: Panoramica, Wiki (gruppi e pagine), Commenti, Utenti e Sicurezza (2FA dell'admin). Il 2FA è TOTP (Google Authenticator, Aegis, Authy…) con codici di recupero; i segreti sono cifrati nel database con una chiave derivata da `AUTH_SECRET`.

### Contenuti

Le pagine sono salvate come HTML, ripulito con `sanitize-html`. I titoli ricevono un `id`
e la pagina mostra un indice laterale. Il vecchio Markdown viene convertito al volo.

### SEO

Metadata per pagina, `sitemap.xml`, `robots.txt`, Open Graph e Twitter card, manifest,
JSON-LD (Organization, WebSite, TechArticle, BreadcrumbList).

## Stazioni RFI (backend)

Le stazioni di monitoraggio a 1420 MHz (Raspberry Pi + RTL-SDR, script `argh_rfi_monitor.py`) inviano un rapporto JSON ogni 30 minuti.

1. Nel menu admin «Monitoraggio RFI» (Panoramica, Stazioni, Rapporti) premi «Nuova stazione»: un popup mostra **URL e chiave API** con i pulsanti di copia, una sola volta; nel database resta solo l'hash. Si può rigenerare (quella vecchia smette subito di funzionare), disattivare o eliminare.
2. Sul Raspberry imposta `ARGH_API_KEY` (e `ARGH_API_URL=https://argh.space/api/v1/rfi/reports`).
3. Prova a mano: `curl -X POST https://argh.space/api/v1/rfi/reports -H "Authorization: Bearer <chiave>" -H "Content-Type: application/json" -d @rapporto.json`

**`POST /api/v1/rfi/reports`** (schema `argh.rfi.report/1`, chiave univoca stazione + `period_start`)

| Risposta | Quando |
|---|---|
| `201` | rapporto nuovo salvato |
| `200` | già ricevuto (duplicato) **oppure non valido**: viene salvato grezzo con `valid=false` e l'errore, così la coda dello script non si blocca |
| `401` | chiave mancante, errata o stazione disattivata |
| `5xx` | errore del server: lo script ritenta |

**`GET /api/v1/rfi/summary`** (stesso accesso della pagina `/dashboard`: pubblica oppure solo per utenti registrati e admin, secondo *Gestione > Impostazioni*; quando è riservata gli altri vedono «Dashboard in costruzione». Solo stazioni approvate): senza parametri l'elenco delle stazioni attive con ultimo stato; con `?station=argh-rfi-01&days=7|30` stato, andamento (orario a 7 giorni, giornaliero a 30), mappa oraria (ora italiana), segnali ricorrenti, finestre pulite (classe A, 24 h) e salute del Raspberry. Una stazione è «non raggiungibile» se non arrivano rapporti da più di 90 minuti. La posizione pubblica è arrotondata a 2 decimali (≈ 1 km).

Tabelle: `rfi_stations`, `rfi_reports` (una colonna per metrica + `raw_json`), `rfi_signals`. La logica sta in `src/lib/rfi*.ts`; `npx tsx scripts/check-rfi.ts` verifica il validatore.

## Stazione Meteor (radar meteorico, backend)

Il detector **Meteor-Pi** (radar passivo GRAVES a 143,050 MHz) manda i suoi dati al sito con lo script `docs/meteor-station/argh_meteor_sync.py`: eventi con waterfall e curva di luce, conteggi orari di aerei/disturbi/portanti, rumore e stato del ricevitore. La pagina è **Dashboard › Meteors**.

1. Menu admin «Meteors» → «Nuova stazione»: popup con URL e chiave API (una sola volta; nel database resta solo l'hash, come per l'RFI).
2. Sul Raspberry: guida passo passo (variabili, prima sincronizzazione dello storico, servizio systemd) in [`docs/meteor-station/README.md`](docs/meteor-station/README.md), con il riferimento dell'API.

**`POST /api/v1/meteor/ingest`** (schema `argh.meteor.batch/1`, chiave `argh_met_…`) · **`GET /api/v1/meteor/state`** (punto di ripresa). I dati per la pagina li servono `/api/v1/meteor/{summary,rate,heatmap,stats,events,event/<id>,export}`, con lo stesso accesso della dashboard (sezione «Meteors», si può mettere in manutenzione dalle Impostazioni).

Tabelle: `meteor_stations`, `meteor_events` (curva di luce e waterfall in `detail`, JSON), `meteor_hourly`, `meteor_samples`. La logica sta in `src/lib/meteor*.ts`.

## Deploy su Vercel

1. Importa il repository su Vercel (la regione `fra1` è in `vercel.json`).
2. Imposta le variabili d'ambiente della tabella sopra.
3. Applica le migrazioni al database con `npm run db:migrate` (da locale, con `DATABASE_URL`).
4. Aggiungi i domini `argh.space` e `wiki.argh.space` allo stesso progetto.

`postinstall` e `build` eseguono `prisma generate`, quindi l'installazione funziona anche
senza `DATABASE_URL`.

## Note

- Cookie: il sito usa solo cookie tecnici (sessione admin e preferenza lingua).
- I PDF e `unnamed.png` nella radice sono materiale di riferimento, non usato dal sito.
