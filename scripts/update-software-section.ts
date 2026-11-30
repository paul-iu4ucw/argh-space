// Riordina la sezione «Software» della wiki: nuovo nome, guida a OnAir, profilo per la riga H I e pagina su come si rileva la riga.
// Le pagine nuove nascono come BOZZE; quella sulla rilevazione sostituisce il testo della vecchia «Analisi». Nulla viene cancellato.
// Fonti: repository adswill/OnAir (v4.3.0: documentazione e codice) e paul-iu4ucw/argh-hi-software.
// Uso: npx tsx scripts/update-software-section.ts
import { config } from "dotenv";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { clean } from "../src/lib/content";

config({ path: ".env.local", quiet: true });
const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });

const preset = (name: string) => `{
  "format": "onair-preset",
  "version": 1,
  "name": "${name}",
  "mode": "astro",
  "values": {
    "freqMhz": 1420.40575,
    "sampleRate": 2500000,
    "bandwidthMhz": 2.5,
    "gainDb": 70,
    "autoGain": false,
    "biasTee": false
  }
}`;

const it = {
  section: "Software e osservazione",
  install: {
    slug: "onair-installazione", title: "OnAir: installazione e collegamento dell'SDR",
    html: `
<p>OnAir è il ricevitore SDR libero (GPL-3.0) usato da A.R.G.H. per registrare la riga dell'idrogeno. Il progetto ufficiale è <a href="https://github.com/adswill/OnAir">github.com/adswill/OnAir</a>. Questa guida si riferisce alla versione <strong>4.3.0</strong> su Windows.</p>
<h2>1. Scaricare e installare</h2>
<ol><li>Apri la pagina <a href="https://github.com/adswill/OnAir/releases/latest">dell'ultima versione</a>. Scarica solo da lì: esistono molte copie del repository.</li><li>Su Windows 10 o 11 a 64 bit scarica il file che termina con <code>-setup.exe</code> ed eseguilo. In alternativa c'è lo <code>.zip</code> da scompattare.</li><li>Su macOS si usa il file <code>.dmg</code>, su Linux il <code>.deb</code> o l'<code>.AppImage</code>.</li></ol>
<h2>2. Driver dell'SDR</h2>
<table><tbody><tr><th>Ricevitore</th><th>Cosa installare</th></tr>
<tr><td>SDRplay (RSP1A, RSP1B, RSP2, RSPduo, RSPdx)</td><td>La <a href="https://sdrplay.com/hardware-api/">SDRplay Hardware API</a>, una volta sola. Deve essere in esecuzione il servizio «SDRplay API Service». Poi riavvia OnAir.</td></tr>
<tr><td>RTL-SDR, Airspy, HackRF</td><td>Il driver WinUSB con <a href="https://zadig.akeo.ie">Zadig</a>, una volta sola.</td></tr></tbody></table>
<blockquote><p>Non usare Zadig su un ricevitore SDRplay: usa solo la sua API.</p></blockquote>
<h2>3. Collegare la catena di ricezione</h2>
<p>Nelle osservazioni di A.R.G.H.: parabola offset da 1 m con feed per 1420 MHz, LNA con filtro Nooelec SAWbird+ H1 vicino al feed, 5 m di cavo, SDR.</p>
<h2>4. Prima prova</h2>
<ol><li>Collega SDR e antenna, poi avvia OnAir: il ricevitore compare nel menu delle sorgenti.</li><li>Nell'elenco dei modi scegli <strong>Radio astronomy</strong>.</li><li>Premi <strong>Start</strong>.</li></ol>
<p>Senza ricevitore si può esplorare il programma con il segnale di prova incorporato.</p>
<p>Continua con il <a href="/software/onair-profilo-riga-hi">profilo per la riga H I</a>.</p>`,
  },
  profile: {
    slug: "onair-profilo-riga-hi", title: "OnAir: profilo Radio astronomy per la riga H I",
    html: `
<p>Impostazioni per registrare la riga dell'idrogeno con la modalità <strong>Radio astronomy</strong> di OnAir, in modo che le registrazioni si possano elaborare con <a href="/software/arghhi-programma-di-analisi">arghhi</a>.</p>
<h2>1. Importare il profilo</h2>
<p>Copia tutto il testo qui sotto. In OnAir premi <strong>Presets</strong> nella barra degli strumenti e scegli <strong>Import from the clipboard</strong>. Poi da <strong>Manage</strong> puoi impostarlo come predefinito per questo modo.</p>
<pre><code>${preset("ARGH riga H I")}</code></pre>
<table><tbody><tr><th>Impostazione</th><th>Valore</th><th>Perché</th></tr>
<tr><td>Frequenza</td><td>1420,40575 MHz</td><td>Riga dell'idrogeno neutro</td></tr>
<tr><td>Sample rate</td><td>2,5 Msps</td><td>È quello del modo: copre circa ±260 km/s</td></tr>
<tr><td>Gain</td><td>70</td><td>Valore usato nelle prime osservazioni, da adattare al tuo ricevitore</td></tr>
<tr><td>Guadagno automatico</td><td>Spento</td><td>Un guadagno che cambia rovina la calibrazione</td></tr>
<tr><td>Bias-tee</td><td>Spento nel profilo</td><td>Va acceso a mano, solo quando serve</td></tr></tbody></table>
<h2>2. Bias-tee (alimentazione dell'LNA)</h2>
<p>Se l'LNA è alimentato dal cavo d'antenna, attiva <strong>Bias-tee (antenna power)</strong>.</p>
<blockquote><p><strong>Attenzione:</strong> accendilo solo con l'LNA che richiede quell'alimentazione. Con un'antenna passiva o un cortocircuito in continua lungo la linea può danneggiare il ricevitore.</p></blockquote>
<h2>3. Guadagno</h2>
<p>Con l'LNA alimentato, alza il guadagno finché il rumore di fondo sale nettamente, senza saturare. Nelle prime registrazioni il livello dei campioni era basso (circa 1,5 livelli su 8 bit): conviene puntare più in alto e controllare il grafico <code>04_stabilita.png</code> di arghhi.</p>
<h2>4. Registrazione: le impostazioni che contano</h2>
<blockquote><p><strong>Il formato deve essere 8-bit.</strong> arghhi legge solo registrazioni a 8 bit (<code>ci8</code>): quelle a 16 bit o float vengono rifiutate.</p></blockquote>
<table><tbody><tr><th>Impostazione di OnAir</th><th>Valore</th></tr>
<tr><td>IQ recording format</td><td><strong>8-bit</strong></td></tr>
<tr><td>SigMF metadata beside IQ files</td><td>Attivo</td></tr>
<tr><td>Split IQ recordings every (MB)</td><td>2048</td></tr>
<tr><td>Stop recording below free space (MB)</td><td>Un margine di sicurezza</td></tr>
<tr><td>Recordings folder</td><td>Un disco con molto spazio libero</td></tr></tbody></table>
<ul><li>Servono circa <strong>18 GB per ogni ora</strong> a 2,5 Msps e 8 bit.</li><li>Controlla che l'orologio del computer sia sincronizzato: l'ora serve a calcolare dove puntava l'antenna.</li><li>Per avviare usa <strong>Record IQ</strong> nella riga diagnostica.</li><li>Annota azimut ed elevazione: non sono nei metadati e vanno scritti in <code>config.toml</code>.</li></ul>
<p>Per l'elaborazione copia nella cartella <code>raw/</code> le coppie <code>.sigmf-meta</code> e <code>.sigmf-data</code>.</p>
<h2>5. Il pannello Radio astronomy, per vedere la riga in diretta</h2>
<p>Queste impostazioni cambiano solo ciò che vedi: la registrazione IQ non ne dipende.</p>
<table><tbody><tr><th>Controllo</th><th>Valore di partenza</th></tr>
<tr><td>Line</td><td>Riga H I</td></tr>
<tr><td>FFT</td><td>4096</td></tr>
<tr><td>Integrate</td><td>2 min (10 s bastano per vedere il piano galattico)</td></tr>
<tr><td>Reference</td><td>none; oppure «reference (off source)» catturata lontano dal piano</td></tr>
<tr><td>Baseline</td><td>grado 1 (fino a 2–4 se la banda è ondulata)</td></tr>
<tr><td>Window</td><td>da −150 a 150 km/s</td></tr>
<tr><td>Remove DC</td><td>Attivo</td></tr>
<tr><td>X, Y</td><td>velocity, relative dB</td></tr></tbody></table>
<p>La velocità mostrata in questo grafico è <strong>topocentrica</strong>: non è corretta per il moto della Terra e del Sole, che la sposta fino a circa ±30 km/s. arghhi applica la correzione.</p>`,
  },
  detect: {
    title: "Come si rileva la riga dell'idrogeno",
    html: `
<p>L'idrogeno neutro emette a <strong>1420,405752 MHz</strong>, una lunghezza d'onda di 21 cm. È un segnale naturale, presente soprattutto lungo la Via Lattea.</p>
<h2>Perché non si vede a occhio</h2>
<p>La riga è molto più debole del rumore del ricevitore. Nelle prime osservazioni il picco era di circa 35 K contro 372 K di temperatura di sistema: circa il 10% in più. Per farla emergere bisogna <strong>mediare a lungo</strong> e togliere la forma della banda del ricevitore.</p>
<h2>Cosa serve</h2>
<ul><li>Un'antenna per 1420 MHz (anche una parabola da 1 m).</li><li>Un LNA con poco rumore, il più vicino possibile al feed, e un filtro per 1420 MHz.</li><li>Un SDR e <a href="/software/onair-installazione">OnAir</a> per registrare.</li><li>Il puntamento (azimut ed elevazione) e l'ora esatta.</li><li>Dati presi anche lontano dal piano galattico, da usare come riferimento.</li><li><a href="/software/arghhi-programma-di-analisi">arghhi</a> per l'elaborazione.</li></ul>
<h2>Come la ricava il programma</h2>
<ol><li><strong>Spettri brevi:</strong> dalle registrazioni calcola uno spettro ogni 5 secondi.</li><li><strong>Pulizia:</strong> scarta disturbi, saturazioni e canali con righe spurie.</li><li><strong>Guadagno:</strong> divide ogni spettro per la potenza nelle parti di banda senza riga.</li><li><strong>Forma della banda:</strong> divide per lo spettro mediano dei periodi lontani dal piano galattico, dove l'idrogeno è debole.</li><li><strong>Linea di base:</strong> toglie lo scostamento residuo usando le finestre di velocità senza riga.</li><li><strong>Velocità:</strong> trasforma la frequenza in velocità rispetto al Local Standard of Rest.</li><li><strong>Profili:</strong> media 10 minuti per volta.</li><li><strong>Verifica:</strong> confronta i profili con la survey HI4PI.</li></ol>
<h2>Frequenza e velocità</h2>
<p>Per effetto Doppler la riga si sposta: <code>v = c · (f0 − f) / f0</code>. Un km/s corrisponde a circa 4,7 kHz. Una velocità positiva indica gas che si allontana.</p>
<h2>È davvero la riga? I controlli da fare</h2>
<ol><li><strong>Posizione:</strong> la gobba sta vicino a 1420,4 MHz, entro poche centinaia di kHz.</li><li><strong>Forma:</strong> è larga decine di km/s, non una riga sottilissima. Le righe strette e immobili sono di solito disturbi.</li><li><strong>Cambia con il cielo:</strong> nel drift scan cresce quando il piano galattico entra nel fascio e cala quando esce.</li><li><strong>Dipende dalla direzione:</strong> puntando longitudini diverse cambiano velocità e numero di picchi.</li><li><strong>Accordo con HI4PI:</strong> sulle prime osservazioni la correlazione è stata di 0,97. La survey serve anche a correggere il riferimento, quindi non è una verifica del tutto indipendente.</li></ol>
<p>Dopo la registrazione segui <a href="/software/arghhi-installazione-e-uso">Installazione e uso</a>; i risultati sono spiegati in <a href="/software/arghhi-metodo-e-risultati">Metodo e risultati</a>.</p>`,
  },
};

const en = {
  section: "Software and observing",
  install: {
    slug: "onair-install", title: "OnAir: install and connect the SDR",
    html: `
<p>OnAir is the free (GPL-3.0) SDR receiver A.R.G.H. uses to record the hydrogen line. The official project is <a href="https://github.com/adswill/OnAir">github.com/adswill/OnAir</a>. This guide refers to version <strong>4.3.0</strong> on Windows.</p>
<h2>1. Download and install</h2>
<ol><li>Open the <a href="https://github.com/adswill/OnAir/releases/latest">latest release</a> page. Download only from there: there are many copies of the repository.</li><li>On 64-bit Windows 10 or 11 get the file ending in <code>-setup.exe</code> and run it. A <code>.zip</code> is also available.</li><li>On macOS use the <code>.dmg</code>, on Linux the <code>.deb</code> or <code>.AppImage</code>.</li></ol>
<h2>2. SDR drivers</h2>
<table><tbody><tr><th>Receiver</th><th>What to install</th></tr>
<tr><td>SDRplay (RSP1A, RSP1B, RSP2, RSPduo, RSPdx)</td><td>The <a href="https://sdrplay.com/hardware-api/">SDRplay Hardware API</a>, once. The “SDRplay API Service” must be running. Then restart OnAir.</td></tr>
<tr><td>RTL-SDR, Airspy, HackRF</td><td>The WinUSB driver with <a href="https://zadig.akeo.ie">Zadig</a>, once.</td></tr></tbody></table>
<blockquote><p>Do not use Zadig on an SDRplay receiver: it only needs its own API.</p></blockquote>
<h2>3. Connect the receive chain</h2>
<p>In A.R.G.H.'s observations: 1 m offset dish with a 1420 MHz feed, Nooelec SAWbird+ H1 LNA and filter next to the feed, 5 m of cable, SDR.</p>
<h2>4. First test</h2>
<ol><li>Connect SDR and antenna, then start OnAir: the receiver appears in the source menu.</li><li>In the mode list choose <strong>Radio astronomy</strong>.</li><li>Press <strong>Start</strong>.</li></ol>
<p>Without a receiver you can explore the program with the built-in test signal.</p>
<p>Continue with the <a href="/software-tools/onair-hydrogen-line-profile">hydrogen line profile</a>.</p>`,
  },
  profile: {
    slug: "onair-hydrogen-line-profile", title: "OnAir: Radio astronomy profile for the H I line",
    html: `
<p>Settings to record the hydrogen line with OnAir's <strong>Radio astronomy</strong> mode, so that the recordings can be processed with <a href="/software-tools/arghhi-analysis-software">arghhi</a>.</p>
<h2>1. Import the profile</h2>
<p>Copy all the text below. In OnAir press <strong>Presets</strong> in the toolbar and choose <strong>Import from the clipboard</strong>. From <strong>Manage</strong> you can then make it the default for this mode.</p>
<pre><code>${preset("ARGH H I line")}</code></pre>
<table><tbody><tr><th>Setting</th><th>Value</th><th>Why</th></tr>
<tr><td>Frequency</td><td>1420.40575 MHz</td><td>Neutral hydrogen line</td></tr>
<tr><td>Sample rate</td><td>2.5 Msps</td><td>The mode's own rate: covers about ±260 km/s</td></tr>
<tr><td>Gain</td><td>70</td><td>Used in the first observations, adapt it to your receiver</td></tr>
<tr><td>Automatic gain</td><td>Off</td><td>A changing gain spoils the calibration</td></tr>
<tr><td>Bias-tee</td><td>Off in the profile</td><td>Switch it on by hand, only when needed</td></tr></tbody></table>
<h2>2. Bias-tee (LNA power)</h2>
<p>If the LNA is powered through the antenna cable, switch on <strong>Bias-tee (antenna power)</strong>.</p>
<blockquote><p><strong>Warning:</strong> only with an LNA that needs that supply. With a passive antenna or a DC short in the line it can damage the receiver.</p></blockquote>
<h2>3. Gain</h2>
<p>With the LNA powered, raise the gain until the noise floor rises clearly, without overload. In the first recordings the sample level was low (about 1.5 levels out of 8 bits): aim higher and check arghhi's <code>04_stabilita.png</code> chart.</p>
<h2>4. Recording: the settings that matter</h2>
<blockquote><p><strong>The format must be 8-bit.</strong> arghhi only reads 8-bit recordings (<code>ci8</code>): 16-bit or float files are rejected.</p></blockquote>
<table><tbody><tr><th>OnAir setting</th><th>Value</th></tr>
<tr><td>IQ recording format</td><td><strong>8-bit</strong></td></tr>
<tr><td>SigMF metadata beside IQ files</td><td>On</td></tr>
<tr><td>Split IQ recordings every (MB)</td><td>2048</td></tr>
<tr><td>Stop recording below free space (MB)</td><td>A safety margin</td></tr>
<tr><td>Recordings folder</td><td>A disk with plenty of free space</td></tr></tbody></table>
<ul><li>About <strong>18 GB per hour</strong> at 2.5 Msps and 8 bits.</li><li>Check the computer clock is synchronised: the time is used to work out where the antenna pointed.</li><li>Start with <strong>Record IQ</strong> in the diagnostics row.</li><li>Write down azimuth and elevation: they are not in the metadata and go into <code>config.toml</code>.</li></ul>
<p>To process, copy the <code>.sigmf-meta</code> and <code>.sigmf-data</code> pairs into the <code>raw/</code> folder.</p>
<h2>5. The Radio astronomy panel, to watch the line live</h2>
<p>These settings only change what you see: the IQ recording does not depend on them.</p>
<table><tbody><tr><th>Control</th><th>Starting value</th></tr>
<tr><td>Line</td><td>H I line</td></tr>
<tr><td>FFT</td><td>4096</td></tr>
<tr><td>Integrate</td><td>2 min (10 s is enough to see the galactic plane)</td></tr>
<tr><td>Reference</td><td>none; or “reference (off source)” captured away from the plane</td></tr>
<tr><td>Baseline</td><td>degree 1 (up to 2–4 if the band is wavy)</td></tr>
<tr><td>Window</td><td>from −150 to 150 km/s</td></tr>
<tr><td>Remove DC</td><td>On</td></tr>
<tr><td>X, Y</td><td>velocity, relative dB</td></tr></tbody></table>
<p>The velocity in this chart is <strong>topocentric</strong>: not corrected for the motion of the Earth and Sun, which shifts it by up to about ±30 km/s. arghhi applies the correction.</p>`,
  },
  detect: {
    title: "How the hydrogen line is detected",
    html: `
<p>Neutral hydrogen emits at <strong>1420.405752 MHz</strong>, a wavelength of 21 cm. It is a natural signal, found mostly along the Milky Way.</p>
<h2>Why you cannot just see it</h2>
<p>The line is much weaker than the receiver noise. In the first observations the peak was about 35 K against a system temperature of 372 K: about 10% extra. To bring it out you must <strong>average for a long time</strong> and remove the shape of the receiver passband.</p>
<h2>What you need</h2>
<ul><li>An antenna for 1420 MHz (a 1 m dish is enough).</li><li>A low-noise LNA as close to the feed as possible, and a 1420 MHz filter.</li><li>An SDR and <a href="/software-tools/onair-install">OnAir</a> to record.</li><li>The pointing (azimuth and elevation) and the exact time.</li><li>Data taken away from the galactic plane too, used as reference.</li><li><a href="/software-tools/arghhi-analysis-software">arghhi</a> for processing.</li></ul>
<h2>How the software extracts it</h2>
<ol><li><strong>Short spectra:</strong> one every 5 seconds from the recordings.</li><li><strong>Cleaning:</strong> discards interference, saturation and channels with spurs.</li><li><strong>Gain:</strong> divides each spectrum by the power in line-free parts of the band.</li><li><strong>Passband shape:</strong> divides by the median spectrum of periods far from the galactic plane, where hydrogen is weak.</li><li><strong>Baseline:</strong> removes the residual offset using line-free velocity windows.</li><li><strong>Velocity:</strong> turns frequency into velocity relative to the Local Standard of Rest.</li><li><strong>Profiles:</strong> averages 10 minutes at a time.</li><li><strong>Check:</strong> compares the profiles with the HI4PI survey.</li></ol>
<h2>Frequency and velocity</h2>
<p>The Doppler effect shifts the line: <code>v = c · (f0 − f) / f0</code>. One km/s is about 4.7 kHz. A positive velocity means gas moving away.</p>
<h2>Is it really the line? What to check</h2>
<ol><li><strong>Position:</strong> the hump sits near 1420.4 MHz, within a few hundred kHz.</li><li><strong>Shape:</strong> tens of km/s wide, not a hair-thin line. Narrow, motionless lines are usually interference.</li><li><strong>It follows the sky:</strong> in a drift scan it grows as the galactic plane enters the beam and fades as it leaves.</li><li><strong>It depends on direction:</strong> other longitudes show other velocities and numbers of peaks.</li><li><strong>Agreement with HI4PI:</strong> the first observations reached a correlation of 0.97. The survey also corrects the reference, so this is not a fully independent check.</li></ol>
<p>After recording follow <a href="/software-tools/arghhi-install-and-use">Install and use</a>; the results are explained in <a href="/software-tools/arghhi-method-and-results">Method and results</a>.</p>`,
  },
};

// ordine nella sezione, per chiave
const ORDER = ["setup", "onair-install", "onair-profile", "hi-analysis", "arghhi-overview", "arghhi-usage", "arghhi-method", "arghhi-maps"];

async function main() {
  for (const [slug, t] of [["software", it], ["software-tools", en]] as const) {
    const section = await prisma.section.findUnique({ where: { slug }, include: { pages: true } });
    if (!section) { console.log(`${slug}: sezione non trovata`); continue; }
    await prisma.section.update({ where: { id: section.id }, data: { title: t.section } });
    for (const [key, p] of [["onair-install", t.install], ["onair-profile", t.profile]] as const) {
      if (section.pages.some((x) => x.slug === p.slug)) { console.log(`${slug}/${p.slug}: esiste già`); continue; }
      await prisma.page.create({ data: { sectionId: section.id, slug: p.slug, title: p.title, content: clean(p.html), key, position: 99, published: false, commentsEnabled: true } });
      console.log(`${slug}/${p.slug}: creata come bozza`);
    }
    const old = section.pages.find((x) => x.key === "hi-analysis");
    if (old) { await prisma.page.update({ where: { id: old.id }, data: { title: t.detect.title, content: clean(t.detect.html) } }); console.log(`${slug}/${old.slug}: riscritta`); }
    const pages = await prisma.page.findMany({ where: { sectionId: section.id } });
    for (const page of pages) {
      const i = ORDER.indexOf(page.key ?? "");
      // riordinare non deve far risultare la pagina «aggiornata di recente»
      if (i >= 0 && page.position !== i + 1) await prisma.page.update({ where: { id: page.id }, data: { position: i + 1, updatedAt: page.updatedAt } });
    }
    console.log(`${slug}: «${t.section}», ordine aggiornato`);
  }
}
main().finally(() => prisma.$disconnect());
