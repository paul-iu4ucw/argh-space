// Aggiorna la pagina «Preparare il computer» (IT e EN) con ciò che serve per il programma di analisi arghhi.
// Uso: npx tsx scripts/update-setup-page.ts
import { config } from "dotenv";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { clean } from "../src/lib/content";

config({ path: ".env.local", quiet: true });
const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });
const REPO = "https://github.com/paul-iu4ucw/argh-hi-software";

const it = `
<p>Questa pagina prepara il computer che <strong>elabora</strong> le registrazioni della riga dell'idrogeno con <a href="/software/arghhi-programma-di-analisi">arghhi</a>, il programma di analisi di A.R.G.H. Funziona su Windows, Linux e macOS.</p>
<h2>Cosa serve</h2>
<table><tbody><tr><th>Elemento</th><th>Requisito</th></tr>
<tr><td>Python</td><td>3.11 o successivo</td></tr>
<tr><td>Git</td><td>Per scaricare il programma</td></tr>
<tr><td>Spazio su disco</td><td>Circa 18 GB per ogni ora di registrazione (95 GB per la sessione di 5 ore di esempio)</td></tr>
<tr><td>Internet</td><td>Alla prima elaborazione scarica alcune centinaia di MB dalla survey HI4PI, che restano in cache</td></tr></tbody></table>
<p>Le librerie Python (NumPy, SciPy, Matplotlib, Astropy, Pillow) si installano tutte con un solo comando, al passo 3.</p>
<h2>1. Python e Git</h2>
<h3>Windows</h3>
<p>Installa Python da <a href="https://www.python.org/downloads/">python.org</a>, spuntando «Add python.exe to PATH», e Git da <a href="https://git-scm.com/downloads">git-scm.com</a>.</p>
<h3>Linux (Ubuntu 24.04 o successivo)</h3>
<pre><code>sudo apt update
sudo apt install git python3 python3-pip python3-venv</code></pre>
<p>Controlla le versioni (su Linux il comando è <code>python3</code>):</p>
<pre><code>python --version
git --version</code></pre>
<h2>2. Scaricare il programma</h2>
<pre><code>git clone ${REPO}.git
cd argh-hi-software</code></pre>
<h2>3. Ambiente Python e librerie</h2>
<p>Windows (PowerShell):</p>
<pre><code>python -m venv .venv
.venv\\Scripts\\activate
pip install -r requirements.txt</code></pre>
<p>Linux e macOS:</p>
<pre><code>python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt</code></pre>
<p>L'ambiente va riattivato ogni volta che apri un nuovo terminale.</p>
<h2>4. Verifica</h2>
<pre><code>pip install -r requirements-dev.txt
python -m pytest</code></pre>
<p>I test usano dati sintetici: non servono registrazioni né rete.</p>
<h2>5. Le registrazioni</h2>
<p>Il programma legge registrazioni in formato <strong>SigMF</strong>, con campioni <code>ci8_le</code>. Le prime osservazioni sono state fatte con OnAir, a 2,5 Msps e frequenza centrale 1420,40575 MHz. Metti le coppie <code>.sigmf-meta</code> e <code>.sigmf-data</code> nella cartella <code>raw/</code>, poi segui <a href="/software/arghhi-installazione-e-uso">Installazione e uso</a>.</p>
<blockquote><p>Controlla lo spazio libero <strong>prima</strong> di avviare una registrazione lunga. Per archiviare i dati grezzi serve altro spazio: l'archivio compresso occupa circa un terzo e gli originali non vengono cancellati.</p></blockquote>
<h2>In futuro: l'impianto da 2,4 m</h2>
<p>Per l'impianto previsto dal progetto si prevedono anche GNU Radio e Jupyter. Non servono per elaborare le osservazioni di oggi.</p>`;

const en = `
<p>This page sets up the computer that <strong>processes</strong> hydrogen line recordings with <a href="/software-tools/arghhi-analysis-software">arghhi</a>, A.R.G.H.'s analysis software. It runs on Windows, Linux and macOS.</p>
<h2>What you need</h2>
<table><tbody><tr><th>Item</th><th>Requirement</th></tr>
<tr><td>Python</td><td>3.11 or later</td></tr>
<tr><td>Git</td><td>To download the software</td></tr>
<tr><td>Disk space</td><td>About 18 GB per hour of recording (95 GB for the 5-hour example session)</td></tr>
<tr><td>Internet</td><td>The first run downloads a few hundred MB from the HI4PI survey, which stay cached</td></tr></tbody></table>
<p>The Python libraries (NumPy, SciPy, Matplotlib, Astropy, Pillow) are all installed with a single command, in step 3.</p>
<h2>1. Python and Git</h2>
<h3>Windows</h3>
<p>Install Python from <a href="https://www.python.org/downloads/">python.org</a>, ticking “Add python.exe to PATH”, and Git from <a href="https://git-scm.com/downloads">git-scm.com</a>.</p>
<h3>Linux (Ubuntu 24.04 or later)</h3>
<pre><code>sudo apt update
sudo apt install git python3 python3-pip python3-venv</code></pre>
<p>Check the versions (on Linux the command is <code>python3</code>):</p>
<pre><code>python --version
git --version</code></pre>
<h2>2. Download the software</h2>
<pre><code>git clone ${REPO}.git
cd argh-hi-software</code></pre>
<h2>3. Python environment and libraries</h2>
<p>Windows (PowerShell):</p>
<pre><code>python -m venv .venv
.venv\\Scripts\\activate
pip install -r requirements.txt</code></pre>
<p>Linux and macOS:</p>
<pre><code>python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt</code></pre>
<p>Activate the environment again each time you open a new terminal.</p>
<h2>4. Check</h2>
<pre><code>pip install -r requirements-dev.txt
python -m pytest</code></pre>
<p>The tests use synthetic data: no recordings or network needed.</p>
<h2>5. The recordings</h2>
<p>The software reads <strong>SigMF</strong> recordings with <code>ci8_le</code> samples. The first observations were made with OnAir at 2.5 Msps, centre frequency 1420.40575 MHz. Put the <code>.sigmf-meta</code> and <code>.sigmf-data</code> pairs in the <code>raw/</code> folder, then follow <a href="/software-tools/arghhi-install-and-use">Install and use</a>.</p>
<blockquote><p>Check the free space <strong>before</strong> starting a long recording. Archiving raw data needs more space: the compressed archive takes about a third and the originals are not deleted.</p></blockquote>
<h2>Later: the 2.4 m system</h2>
<p>The system planned by the project will also use GNU Radio and Jupyter. They are not needed to process today's observations.</p>`;

async function main() {
  for (const [section, slug, html] of [["software", "preparare-il-computer", it], ["software-tools", "preparing-the-computer", en]]) {
    const page = await prisma.page.findFirst({ where: { slug, section: { slug: section } } });
    if (!page) { console.log(`${section}/${slug}: pagina non trovata`); continue; }
    await prisma.page.update({ where: { id: page.id }, data: { content: clean(html) } });
    console.log(`${section}/${slug}: aggiornata (${clean(html).length} caratteri)`);
  }
}
main().finally(() => prisma.$disconnect());
