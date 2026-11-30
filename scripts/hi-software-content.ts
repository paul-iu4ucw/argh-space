// Pagine della wiki sul software di analisi della riga HI (github.com/paul-iu4ucw/argh-hi-software).
// Fonte: README, config.toml e codice del repository (versione del 29/11/2026).
export type Lang = "it" | "en";
export type Page = { key: string; slug: Record<Lang, string>; title: Record<Lang, string>; html: Record<Lang, string> };
/** Sezioni esistenti in cui aggiungere le pagine. */
export const SECTION: Record<Lang, string> = { it: "software", en: "software-tools" };

const REPO = "https://github.com/paul-iu4ucw/argh-hi-software";
const DASH = "https://argh.space/dashboard/radiotelescopio";

export const pages: Page[] = [
  // ───────── 1. panoramica ─────────
  {
    key: "arghhi-overview",
    slug: { it: "arghhi-programma-di-analisi", en: "arghhi-analysis-software" },
    title: { it: "arghhi: il programma di analisi", en: "arghhi: the analysis software" },
    html: {
      it: `
<p><code>arghhi</code> è il programma in Python di A.R.G.H. che trasforma le registrazioni radio della riga dell'idrogeno neutro (1420,405752 MHz) in spettri, mappe e confronti con le survey. È pensato per i <strong>drift scan</strong>: la parabola resta ferma e il cielo le passa davanti per la rotazione terrestre.</p>
<p>Il codice è su GitHub con licenza MIT: <a href="${REPO}">github.com/paul-iu4ucw/argh-hi-software</a>.</p>
<h2>Cosa fa</h2>
<ol><li>Legge le registrazioni SigMF e calcola uno spettro ogni 5 secondi.</li><li>Scarta disturbi e canali con righe spurie.</li><li>Calibra la banda usando come riferimento i periodi ad alta latitudine galattica.</li><li>Converte le frequenze in velocità rispetto al Local Standard of Rest (LSR) e calcola le coordinate galattiche puntate.</li><li>Confronta i profili con la survey HI4PI, vista con il fascio dell'antenna.</li><li>Se richiesto, stima azimut ed elevazione dai dati stessi.</li></ol>
<h2>Lo strumento delle prime osservazioni</h2>
<blockquote><p>Le prime registrazioni sono state fatte con una <strong>parabola offset da 1 metro</strong>, non con la parabola da 2,4 m prevista dal progetto.</p></blockquote>
<table><tbody><tr><th>Elemento</th><th>Valore</th></tr>
<tr><td>Antenna</td><td>Parabola offset da 1 m, fascio calcolato di circa 14,8°, feed per 1420 MHz</td></tr>
<tr><td>Catena di ricezione</td><td>Feed, Nooelec SAWbird H1 (LNA e filtro), 5 m di cavo, SDR</td></tr>
<tr><td>Registrazione</td><td>OnAir, guadagno 70, SigMF <code>ci8_le</code>, 2,5 Msps, centro 1420,40575 MHz</td></tr>
<tr><td>Temperatura di sistema</td><td>Circa 372 K, misurata caldo/freddo (Y = 1,765)</td></tr>
<tr><td>Sito</td><td>Bibbiano (RE), 44,66° N, 10,47° E</td></tr></tbody></table>
<h2>Le osservazioni</h2>
<table><tbody><tr><th>Data</th><th>Puntamento (az, el)</th><th>Note</th></tr>
<tr><td>21/11/2026</td><td>295°, 56° (stimato)</td><td>Temperatura di sistema non misurata: scala normalizzata su HI4PI</td></tr>
<tr><td>29/11/2026</td><td>132°, 57° (elevazione stimata)</td><td>Circa 5 ore, da l = 42° b = +27° a l = 85° b = −34°; un intervallo disturbato</td></tr></tbody></table>
<p>I risultati si esplorano nella <a href="${DASH}">mappa interattiva del radiotelescopio</a>.</p>
<h2>Le altre pagine</h2>
<ul><li><a href="/software/arghhi-installazione-e-uso">Installazione e uso</a></li><li><a href="/software/arghhi-metodo-e-risultati">Metodo e risultati</a></li><li><a href="/software/arghhi-mappe-archivio-limiti">Mappe, archivio e limiti</a></li></ul>`,
      en: `
<p><code>arghhi</code> is A.R.G.H.'s Python software that turns radio recordings of the neutral hydrogen line (1420.405752 MHz) into spectra, maps and comparisons with surveys. It is meant for <strong>drift scans</strong>: the dish stays still and the sky passes in front of it as the Earth rotates.</p>
<p>The code is on GitHub under the MIT licence: <a href="${REPO}">github.com/paul-iu4ucw/argh-hi-software</a>. Its documentation is in Italian.</p>
<h2>What it does</h2>
<ol><li>Reads SigMF recordings and computes a spectrum every 5 seconds.</li><li>Discards interference and channels with spurious lines.</li><li>Calibrates the passband using high galactic latitude periods as reference.</li><li>Converts frequencies into velocities relative to the Local Standard of Rest (LSR) and computes the pointed galactic coordinates.</li><li>Compares the profiles with the HI4PI survey as seen by the antenna beam.</li><li>On request, estimates azimuth and elevation from the data.</li></ol>
<h2>The instrument used for the first observations</h2>
<blockquote><p>The first recordings were made with a <strong>1 metre offset dish</strong>, not with the 2.4 m dish planned for the project.</p></blockquote>
<table><tbody><tr><th>Item</th><th>Value</th></tr>
<tr><td>Antenna</td><td>1 m offset dish, computed beam of about 14.8°, 1420 MHz feed</td></tr>
<tr><td>Receive chain</td><td>Feed, Nooelec SAWbird H1 (LNA and filter), 5 m of cable, SDR</td></tr>
<tr><td>Recording</td><td>OnAir, gain 70, SigMF <code>ci8_le</code>, 2.5 Msps, centre 1420.40575 MHz</td></tr>
<tr><td>System temperature</td><td>About 372 K, hot/cold measurement (Y = 1.765)</td></tr>
<tr><td>Site</td><td>Bibbiano (RE), 44.66° N, 10.47° E</td></tr></tbody></table>
<h2>The observations</h2>
<table><tbody><tr><th>Date</th><th>Pointing (az, el)</th><th>Notes</th></tr>
<tr><td>21 Nov 2026</td><td>295°, 56° (estimated)</td><td>System temperature not measured: scale normalised on HI4PI</td></tr>
<tr><td>29 Nov 2026</td><td>132°, 57° (estimated elevation)</td><td>About 5 hours, from l = 42° b = +27° to l = 85° b = −34°; one disturbed interval</td></tr></tbody></table>
<p>Explore the results in the <a href="${DASH}">interactive radio telescope map</a>.</p>
<h2>The other pages</h2>
<ul><li><a href="/software-tools/arghhi-install-and-use">Install and use</a></li><li><a href="/software-tools/arghhi-method-and-results">Method and results</a></li><li><a href="/software-tools/arghhi-maps-archive-limits">Maps, archive and limits</a></li></ul>`,
    },
  },
  // ───────── 2. installazione e uso ─────────
  {
    key: "arghhi-usage",
    slug: { it: "arghhi-installazione-e-uso", en: "arghhi-install-and-use" },
    title: { it: "arghhi: installazione e uso", en: "arghhi: install and use" },
    html: {
      it: `
<p>Serve Python 3.11 o successivo. Le librerie principali sono NumPy, SciPy, Matplotlib e Astropy.</p>
<h2>1. Installazione</h2>
<pre><code>git clone ${REPO}.git
cd argh-hi-software
python -m venv .venv
# Windows:      .venv\\Scripts\\activate
# Linux/macOS:  source .venv/bin/activate
pip install -r requirements.txt</code></pre>
<h2>2. Preparare le registrazioni</h2>
<p>Metti nella cartella <code>raw/</code> le coppie <code>nome.sigmf-meta</code> e <code>nome.sigmf-data</code>. Tieni ogni sessione in una cartella di dati grezzi separata. Le registrazioni occupano molto spazio: circa 95 GB per la sessione di 5 ore di esempio.</p>
<h2>3. Configurare</h2>
<p>I metadati SigMF non contengono sito e puntamento: vanno scritti in <code>config.toml</code>.</p>
<table><tbody><tr><th>Sezione</th><th>Cosa indicare</th></tr>
<tr><td><code>[site]</code></td><td>Nome, latitudine, longitudine, quota, fuso orario</td></tr>
<tr><td><code>[pointing]</code></td><td>Azimut (da nord verso est) ed elevazione</td></tr>
<tr><td><code>[antenna]</code></td><td>Diametro; il fascio si calcola come 70° × λ / D, oppure si indica quello misurato</td></tr>
<tr><td><code>[calibration]</code></td><td>Temperatura di sistema misurata caldo/freddo; togliere la sezione se non c'è</td></tr>
<tr><td><code>[processing]</code></td><td>Tempi di integrazione, finestre senza riga, frequenze disturbate, orari da escludere</td></tr></tbody></table>
<blockquote><p>In una parabola offset l'elevazione del fascio <strong>non</strong> coincide con l'inclinazione del disco: va considerato l'angolo di offset.</p></blockquote>
<h2>4. Elaborare</h2>
<pre><code>python -m arghhi raw</code></pre>
<table><tbody><tr><th>Opzione</th><th>Effetto</th></tr>
<tr><td><code>--fit-pointing</code></td><td>Stima azimut ed elevazione confrontando i dati con HI4PI</td></tr>
<tr><td><code>--az 126 --el 58</code></td><td>Prova un puntamento diverso da quello configurato</td></tr>
<tr><td><code>--no-survey</code></td><td>Nessun confronto con HI4PI (funziona senza rete)</td></tr>
<tr><td><code>-j 6</code></td><td>Numero di processi per l'estrazione</td></tr>
<tr><td><code>-c</code>, <code>-o</code></td><td>File di configurazione e cartella dei risultati</td></tr>
<tr><td><code>--sessione 20261129-1131</code></td><td>Sceglie la sessione quando i dati grezzi non ci sono più</td></tr>
<tr><td><code>--archivia</code></td><td>Alla fine comprime i dati grezzi in uno ZIP</td></tr>
<tr><td><code>--aggiungi-mappa</code></td><td>Salva i profili nell'archivio delle mappe e le aggiorna</td></tr></tbody></table>
<p>La prima esecuzione è la più lunga: legge tutti i dati grezzi e scarica i tasselli HI4PI necessari (alcune centinaia di MB, di più con <code>--fit-pointing</code>). Entrambe le cose restano in cache.</p>
<h2>5. Controllare che tutto funzioni</h2>
<pre><code>pip install -r requirements-dev.txt
python -m pytest</code></pre>
<p>I test usano dati sintetici: non servono registrazioni né rete.</p>`,
      en: `
<p>You need Python 3.11 or later. The main libraries are NumPy, SciPy, Matplotlib and Astropy.</p>
<h2>1. Install</h2>
<pre><code>git clone ${REPO}.git
cd argh-hi-software
python -m venv .venv
# Windows:      .venv\\Scripts\\activate
# Linux/macOS:  source .venv/bin/activate
pip install -r requirements.txt</code></pre>
<h2>2. Prepare the recordings</h2>
<p>Put the <code>name.sigmf-meta</code> and <code>name.sigmf-data</code> pairs in the <code>raw/</code> folder. Keep each session in a separate raw data folder. Recordings are large: about 95 GB for the 5-hour example session.</p>
<h2>3. Configure</h2>
<p>SigMF metadata contain neither site nor pointing: write them in <code>config.toml</code>.</p>
<table><tbody><tr><th>Section</th><th>What to set</th></tr>
<tr><td><code>[site]</code></td><td>Name, latitude, longitude, height, time zone</td></tr>
<tr><td><code>[pointing]</code></td><td>Azimuth (from north towards east) and elevation</td></tr>
<tr><td><code>[antenna]</code></td><td>Diameter; the beam is computed as 70° × λ / D, or give the measured one</td></tr>
<tr><td><code>[calibration]</code></td><td>System temperature from a hot/cold measurement; remove the section if you have none</td></tr>
<tr><td><code>[processing]</code></td><td>Integration times, line-free windows, disturbed frequencies, hours to exclude</td></tr></tbody></table>
<blockquote><p>With an offset dish the beam elevation is <strong>not</strong> the tilt of the reflector: the offset angle must be taken into account.</p></blockquote>
<h2>4. Run</h2>
<pre><code>python -m arghhi raw</code></pre>
<table><tbody><tr><th>Option</th><th>Effect</th></tr>
<tr><td><code>--fit-pointing</code></td><td>Estimates azimuth and elevation by comparing with HI4PI</td></tr>
<tr><td><code>--az 126 --el 58</code></td><td>Tries a pointing different from the configured one</td></tr>
<tr><td><code>--no-survey</code></td><td>No HI4PI comparison (works offline)</td></tr>
<tr><td><code>-j 6</code></td><td>Number of processes for extraction</td></tr>
<tr><td><code>-c</code>, <code>-o</code></td><td>Configuration file and results folder</td></tr>
<tr><td><code>--sessione 20261129-1131</code></td><td>Picks the session when the raw data are gone</td></tr>
<tr><td><code>--archivia</code></td><td>Compresses the raw data into a ZIP at the end</td></tr>
<tr><td><code>--aggiungi-mappa</code></td><td>Saves the profiles into the map archive and updates the maps</td></tr></tbody></table>
<p>The first run is the longest: it reads all raw data and downloads the HI4PI tiles it needs (a few hundred MB, more with <code>--fit-pointing</code>). Both stay cached.</p>
<h2>5. Check that it works</h2>
<pre><code>pip install -r requirements-dev.txt
python -m pytest</code></pre>
<p>The tests use synthetic data: no recordings or network needed.</p>`,
    },
  },
  // ───────── 3. metodo e risultati ─────────
  {
    key: "arghhi-method",
    slug: { it: "arghhi-metodo-e-risultati", en: "arghhi-method-and-results" },
    title: { it: "arghhi: metodo e risultati", en: "arghhi: method and results" },
    html: {
      it: `
<h2>Il modello</h2>
<p>La potenza ricevuta si descrive così: <code>P(ν,t) = G(t) · B(ν) · [Tsys + T_HI(ν,t)]</code>, dove G è il guadagno nel tempo, B la forma della banda e T_HI il segnale dell'idrogeno.</p>
<ul><li><strong>Guadagno:</strong> ogni spettro si divide per la potenza nelle zone di banda senza riga.</li><li><strong>Banda:</strong> si divide per lo spettro mediano dei periodi lontani dal piano galattico (nella sessione del 29/11, |b| ≥ 25°).</li><li><strong>Idrogeno nel riferimento:</strong> anche ad alta latitudine c'è un po' di HI. Il contributo atteso si toglie usando HI4PI.</li><li><strong>Linea di base:</strong> si adatta nelle finestre di velocità senza riga.</li><li><strong>Fascio:</strong> gaussiano, con larghezza 70° × λ / D.</li><li><strong>Velocità LSR:</strong> correzione baricentrica di Astropy più il moto solare standard di 20 km/s.</li></ul>
<h2>Che cosa significano i kelvin</h2>
<p>La temperatura d'antenna misura la potenza ricevuta, non la temperatura di un oggetto. Se in <code>config.toml</code> c'è la temperatura di sistema, vale <code>T_A = r × Tsys</code>, dove r è il segnale in unità della potenza di sistema.</p>
<p>HI4PI dà temperature di brillanza. Per allinearle ai dati del 29/11 serve un fattore di circa 648 K contro i 372 K misurati: il rapporto, circa <strong>0,57</strong>, è l'efficienza complessiva con cui l'antenna raccoglie il segnale del cielo. È un valore indicativo.</p>
<h2>File prodotti</h2>
<p>Ogni sessione ha la sua cartella in <code>output/</code>, con data, orari e puntamento nel nome.</p>
<table><tbody><tr><th>File</th><th>Contenuto</th></tr>
<tr><td><code>01_spettro_grezzo.png</code></td><td>Spettro medio non calibrato, utile per trovare disturbi</td></tr>
<tr><td><code>02_spettro_dinamico.png</code></td><td>Velocità LSR in funzione del tempo</td></tr>
<tr><td><code>03_profili.png</code></td><td>Profili da 10 minuti confrontati con HI4PI</td></tr>
<tr><td><code>04_stabilita.png</code></td><td>Guadagno, livello dei campioni, intensità della riga</td></tr>
<tr><td><code>05_traccia_galattica.png</code></td><td>Percorso del fascio sulla Via Lattea</td></tr>
<tr><td><code>06_confronto_intensita.png</code></td><td>Intensità misurata e attesa nel tempo</td></tr>
<tr><td><code>07_stima_puntamento.png</code></td><td>Mappa di correlazione az/el (con <code>--fit-pointing</code>)</td></tr>
<tr><td><code>08_tutti_i_profili.png</code></td><td>Tutti i profili, sovrapposti e in sequenza</td></tr>
<tr><td><code>09_residui.png</code></td><td>Differenza fra misura e HI4PI: mette in evidenza i disturbi</td></tr>
<tr><td><code>10_integrale_vs_latitudine.png</code></td><td>Intensità integrata attraversando il piano galattico</td></tr>
<tr><td><code>11_rotazione_galattica.png</code></td><td>Metodo del punto tangente</td></tr>
<tr><td><code>12_mappa_galassia.png</code></td><td>La Galassia vista dall'alto</td></tr>
<tr><td><code>13_rumore.png</code></td><td>Rumore al crescere del tempo di integrazione</td></tr>
<tr><td><code>*.csv</code>, <code>riepilogo.json</code></td><td>Dati numerici</td></tr></tbody></table>
<h2>Risultati del 29/11/2026</h2>
<ul><li>Correlazione con HI4PI di 0,97 con elevazione 57° stimata (era 0,80 assumendo 50°).</li><li>Picco intorno a −55 km/s: gas a circa 11–12 kpc dal Centro galattico, assumendo rotazione piatta (R0 = 8,15 kpc, V0 = 236 km/s).</li><li>Il rumore segue la legge del radiometro fino a circa un minuto, poi cala più lentamente.</li></ul>
<blockquote><p>Il metodo del punto tangente dà pochi punti, con velocità più alte di quelle del Sole perché non si corregge la turbolenza del gas e il fascio è largo. <strong>Non è una curva di rotazione.</strong></p></blockquote>`,
      en: `
<h2>The model</h2>
<p>The received power is described as <code>P(ν,t) = G(t) · B(ν) · [Tsys + T_HI(ν,t)]</code>, where G is the gain over time, B the passband shape and T_HI the hydrogen signal.</p>
<ul><li><strong>Gain:</strong> each spectrum is divided by the power in line-free parts of the band.</li><li><strong>Passband:</strong> divided by the median spectrum of periods far from the galactic plane (|b| ≥ 25° on 29 November).</li><li><strong>Hydrogen in the reference:</strong> there is some HI even at high latitude. Its expected contribution is removed using HI4PI.</li><li><strong>Baseline:</strong> fitted in line-free velocity windows.</li><li><strong>Beam:</strong> Gaussian, width 70° × λ / D.</li><li><strong>LSR velocity:</strong> Astropy barycentric correction plus the standard solar motion of 20 km/s.</li></ul>
<h2>What the kelvins mean</h2>
<p>Antenna temperature measures received power, not the temperature of an object. If <code>config.toml</code> gives the system temperature, then <code>T_A = r × Tsys</code>, where r is the signal in units of system power.</p>
<p>HI4PI gives brightness temperatures. Matching them to the 29 November data needs a factor of about 648 K against 372 K measured: the ratio, about <strong>0.57</strong>, is the overall efficiency with which the antenna collects the sky signal. It is an indicative value.</p>
<h2>Output files</h2>
<p>Each session has its own folder in <code>output/</code>, named after date, times and pointing.</p>
<table><tbody><tr><th>File</th><th>Contents</th></tr>
<tr><td><code>01_spettro_grezzo.png</code></td><td>Uncalibrated average spectrum, useful to spot interference</td></tr>
<tr><td><code>02_spettro_dinamico.png</code></td><td>LSR velocity against time</td></tr>
<tr><td><code>03_profili.png</code></td><td>10-minute profiles compared with HI4PI</td></tr>
<tr><td><code>04_stabilita.png</code></td><td>Gain, sample level, line intensity</td></tr>
<tr><td><code>05_traccia_galattica.png</code></td><td>Beam track over the Milky Way</td></tr>
<tr><td><code>06_confronto_intensita.png</code></td><td>Measured and expected intensity over time</td></tr>
<tr><td><code>07_stima_puntamento.png</code></td><td>az/el correlation map (with <code>--fit-pointing</code>)</td></tr>
<tr><td><code>08_tutti_i_profili.png</code></td><td>All profiles, overlaid and in sequence</td></tr>
<tr><td><code>09_residui.png</code></td><td>Difference between measurement and HI4PI: highlights interference</td></tr>
<tr><td><code>10_integrale_vs_latitudine.png</code></td><td>Integrated intensity across the galactic plane</td></tr>
<tr><td><code>11_rotazione_galattica.png</code></td><td>Tangent point method</td></tr>
<tr><td><code>12_mappa_galassia.png</code></td><td>The Galaxy seen from above</td></tr>
<tr><td><code>13_rumore.png</code></td><td>Noise against integration time</td></tr>
<tr><td><code>*.csv</code>, <code>riepilogo.json</code></td><td>Numerical data</td></tr></tbody></table>
<h2>Results of 29 November 2026</h2>
<ul><li>Correlation with HI4PI of 0.97 with an estimated elevation of 57° (0.80 assuming 50°).</li><li>Peak around −55 km/s: gas about 11–12 kpc from the Galactic centre, assuming flat rotation (R0 = 8.15 kpc, V0 = 236 km/s).</li><li>Noise follows the radiometer law up to about a minute, then decreases more slowly.</li></ul>
<blockquote><p>The tangent point method gives few points, with velocities higher than the Sun's because gas turbulence is not corrected and the beam is wide. <strong>It is not a rotation curve.</strong></p></blockquote>`,
    },
  },
  // ───────── 4. mappe, archivio, limiti ─────────
  {
    key: "arghhi-maps",
    slug: { it: "arghhi-mappe-archivio-limiti", en: "arghhi-maps-archive-limits" },
    title: { it: "arghhi: mappe, archivio e limiti", en: "arghhi: maps, archive and limits" },
    html: {
      it: `
<h2>Mappe cumulative</h2>
<p>Ogni osservazione si conserva in un piccolo file CSV in <code>mappe/dati/</code>; le mappe si completano nel tempo.</p>
<pre><code>python -m arghhi raw -c config.toml --aggiungi-mappa</code></pre>
<p>Rielaborare la stessa osservazione sostituisce il suo file. Per toglierla si cancella il file e si lancia <code>python -m arghhi.mappe</code>. Per aggiungere un'osservazione serve la temperatura di sistema misurata.</p>
<table><tbody><tr><th>Mappa</th><th>Contenuto</th></tr>
<tr><td>Cielo</td><td>Intensità integrata in coordinate galattiche</td></tr>
<tr><td>Longitudine–velocità</td><td>Velocità del gas al variare della longitudine, entro 5° dal piano</td></tr>
<tr><td>Galassia dall'alto</td><td>Distanze cinematiche, profili entro 10° dal piano</td></tr>
<tr><td>Riferimenti</td><td>Zone osservate, oggetti noti e costellazioni, solo per orientarsi</td></tr></tbody></table>
<p>La versione interattiva è nella <a href="${DASH}">dashboard del radiotelescopio</a>. Puoi contribuire con la tua stazione aggiungendo il file CSV con una pull request su <a href="${REPO}">GitHub</a>.</p>
<h2>Spazio su disco</h2>
<table><tbody><tr><th>Livello</th><th>Dimensione (sessione di esempio)</th><th>Cosa permette</th></tr>
<tr><td>Campioni IQ grezzi</td><td>Circa 95 GB</td><td>Rifare tutto, anche con altra risoluzione</td></tr>
<tr><td>Spettri ogni 5 s</td><td>Circa 60 MB</td><td>Rifare calibrazione e analisi</td></tr>
<tr><td>Profili delle mappe</td><td>Meno di 100 kB</td><td>Le mappe</td></tr></tbody></table>
<pre><code>python -m arghhi.archivia raw      # ZIP dei dati grezzi, riletto e verificato
python -m arghhi.pubblica          # prepara il materiale da pubblicare, senza caricarlo</code></pre>
<p>L'archivio è senza perdite, occupa circa un terzo e non cancella gli originali.</p>
<h2>Limiti: cosa non dicono questi dati</h2>
<ul><li>La scala in kelvin è approssimata: si basa su una singola misura di temperatura di sistema.</li><li>Il confronto con HI4PI non è del tutto indipendente, perché la survey serve anche a correggere il riferimento.</li><li>Il puntamento stimato è un risultato di modello, con un'incertezza di diversi gradi: va verificato con un inclinometro o con un transito del Sole.</li><li>Con un fascio di circa 15° nessun oggetto viene distinto singolarmente.</li><li>Un disturbo strumentale vicino a 1420,0 MHz è mascherato; il 29/11 l'intervallo 13:50–14:55 è disturbato ed escluso dalle mappe.</li><li>Entro l'orbita del Sole ogni velocità corrisponde a due distanze.</li></ul>
<h2>Per le prossime sessioni</h2>
<ul><li>Aumentare il livello dei campioni: nei dati di esempio il valore rms è di circa 1,5 livelli su 8 bit; conviene puntare a 10–20, controllando che non ci sia saturazione.</li><li>Misurare l'elevazione del fascio, tenendo conto dell'offset.</li><li>Misurare la temperatura di sistema in ogni sessione.</li></ul>`,
      en: `
<h2>Cumulative maps</h2>
<p>Each observation is kept in a small CSV file in <code>mappe/dati/</code>; the maps fill up over time.</p>
<pre><code>python -m arghhi raw -c config.toml --aggiungi-mappa</code></pre>
<p>Processing the same observation again replaces its file. To remove it, delete the file and run <code>python -m arghhi.mappe</code>. Adding an observation requires a measured system temperature.</p>
<table><tbody><tr><th>Map</th><th>Contents</th></tr>
<tr><td>Sky</td><td>Integrated intensity in galactic coordinates</td></tr>
<tr><td>Longitude–velocity</td><td>Gas velocity against longitude, within 5° of the plane</td></tr>
<tr><td>Galaxy from above</td><td>Kinematic distances, profiles within 10° of the plane</td></tr>
<tr><td>Landmarks</td><td>Observed areas, known objects and constellations, for orientation only</td></tr></tbody></table>
<p>The interactive version is in the <a href="${DASH}">radio telescope dashboard</a>. You can contribute your own station by adding its CSV file with a pull request on <a href="${REPO}">GitHub</a>.</p>
<h2>Disk space</h2>
<table><tbody><tr><th>Level</th><th>Size (example session)</th><th>What it allows</th></tr>
<tr><td>Raw IQ samples</td><td>About 95 GB</td><td>Redo everything, also at another resolution</td></tr>
<tr><td>Spectra every 5 s</td><td>About 60 MB</td><td>Redo calibration and analysis</td></tr>
<tr><td>Map profiles</td><td>Under 100 kB</td><td>The maps</td></tr></tbody></table>
<pre><code>python -m arghhi.archivia raw      # ZIP of the raw data, read back and verified
python -m arghhi.pubblica          # prepares the material to publish, without uploading</code></pre>
<p>The archive is lossless, takes about a third of the space and does not delete the originals.</p>
<h2>Limits: what these data do not say</h2>
<ul><li>The kelvin scale is approximate: it rests on a single system temperature measurement.</li><li>The comparison with HI4PI is not fully independent, because the survey also corrects the reference.</li><li>The estimated pointing is a model result, uncertain by several degrees: check it with an inclinometer or a Sun transit.</li><li>With a beam of about 15° no object is resolved individually.</li><li>An instrumental disturbance near 1420.0 MHz is masked; on 29 November the 13:50–14:55 interval is disturbed and left out of the maps.</li><li>Inside the Sun's orbit each velocity matches two distances.</li></ul>
<h2>For the next sessions</h2>
<ul><li>Raise the sample level: in the example data the rms is about 1.5 levels out of 8 bits; aim for 10–20 while checking for saturation.</li><li>Measure the beam elevation, taking the offset into account.</li><li>Measure the system temperature in every session.</li></ul>`,
    },
  },
];
