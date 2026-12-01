// Sito in locale collegato al database del VPS, attraverso un tunnel SSH (Postgres non viene esposto su internet).
// uso: npm run dev:vps                    (con VPS_SSH=utente@server in .env.local)
//      npm run dev:vps -- utente@server
//      VPS_SSH_KEY=percorso/chiave.pem       (facoltativa, se non è tra quelle predefinite di ssh)
//      npm run dev:vps -- --email         per spedire davvero le email (di norma sono spente)
// Password del database e AUTH_SECRET si leggono dai container al momento e restano solo in memoria.
// Sul server serve un utente che possa usare "docker" senza sudo.
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";
import net from "node:net";
import { config } from "dotenv";

config({ path: ".env.local", quiet: true });
const args = process.argv.slice(2);
const sendEmail = args.includes("--email");
const target = args.find((a) => !a.startsWith("-")) ?? process.env.VPS_SSH;
const port = Number(process.env.VPS_DB_PORT) || 5434;
const DB = process.env.VPS_DB_CONTAINER || "argh-argh-db-1";
const WEB = process.env.VPS_WEB_CONTAINER || "argh-argh-web-1";

const stop = (msg) => { console.error(`\n[dev:vps] ${msg}`); process.exit(1); };
if (!target) stop("Manca il server: aggiungi VPS_SSH=utente@indirizzo in .env.local, oppure: npm run dev:vps -- utente@indirizzo");
if (!/^[\w.-]+(@[\w.:-]+)?$/.test(target) || target.startsWith("-")) stop(`Indirizzo non valido: ${target}`);
if (![DB, WEB].every((n) => /^[\w.-]+$/.test(n))) stop("Nome del container non valido.");

const key = process.env.VPS_SSH_KEY;
if (key && !existsSync(key)) stop(`Chiave non trovata: ${key}`);
const auth = key ? ["-i", key, "-o", "IdentitiesOnly=yes"] : [];

const listening = () => new Promise((resolve) => {
  const s = net.connect({ host: "127.0.0.1", port }, () => { s.destroy(); resolve(true); });
  s.on("error", () => resolve(false));
});
if (await listening()) stop(`La porta ${port} è già occupata su questo computer: chiudi l'altro tunnel o imposta VPS_DB_PORT.`);

console.log(`[dev:vps] leggo la configurazione da ${target}…`);
const r = spawnSync("ssh", [...auth, target, `docker inspect ${DB} ${WEB}`], { stdio: ["inherit", "pipe", "inherit"], encoding: "utf8", maxBuffer: 10_000_000 });
if (r.error) stop(`Non riesco ad avviare ssh: ${r.error.message}`);
if (r.status !== 0) stop("Collegamento non riuscito: controlla la chiave SSH, il nome del server e che i container siano attivi.");

const [db, web] = JSON.parse(r.stdout);
const envOf = (c) => Object.fromEntries(c.Config.Env.map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)]));
const dbEnv = envOf(db), webEnv = envOf(web);
const ip = Object.values(db.NetworkSettings.Networks).map((n) => n.IPAddress).find(Boolean);
if (!ip || !dbEnv.POSTGRES_PASSWORD) stop("Non trovo indirizzo o password del database nel container.");

// copia in locale delle immagini caricate sul server, solo per vederle (si aggiorna a ogni avvio)
const MEDIA = ".media/vps";
mkdirSync(MEDIA, { recursive: true });
console.log("[dev:vps] scarico le immagini dal server…");
const copied = await new Promise((resolve) => {
  const from = spawn("ssh", [...auth, target, `docker exec ${WEB} tar -C /data/media -cf - .`], { stdio: ["inherit", "pipe", "inherit"] });
  const to = spawn("tar", ["-xf", "-", "-C", MEDIA], { stdio: ["pipe", "ignore", "inherit"] });
  from.stdout.pipe(to.stdin);
  to.stdin.on("error", () => {});
  Promise.all([from, to].map((p) => new Promise((done) => { p.on("close", (c) => done(c === 0)); p.on("error", () => done(false)); }))).then((r) => resolve(r.every(Boolean)));
});
if (!copied) console.warn("[dev:vps] immagini non scaricate: il sito parte lo stesso, ma quelle caricate sul server non si vedranno.");

const tunnel = spawn("ssh", [...auth, "-N", "-o", "ExitOnForwardFailure=yes", "-o", "ServerAliveInterval=30", "-L", `127.0.0.1:${port}:${ip}:5432`, target], { stdio: "inherit" });
let app;
const close = () => { tunnel.kill(); app?.kill(); };
process.on("exit", close);
for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => { close(); process.exit(0); });
tunnel.on("exit", () => stop("Il tunnel SSH si è chiuso."));

for (let i = 0; !(await listening()); i++) {
  if (i > 120) stop("Il tunnel non si è aperto.");
  await new Promise((resolve) => setTimeout(resolve, 500));
}

const url = `postgres://${dbEnv.POSTGRES_USER || "argh"}:${encodeURIComponent(dbEnv.POSTGRES_PASSWORD)}@127.0.0.1:${port}/${dbEnv.POSTGRES_DB || "argh"}?sslmode=disable`;
// le variabili già presenti hanno la precedenza su .env.local
const env = { ...process.env, DATABASE_URL: url, DATABASE_URL_POOLED: url };
if (webEnv.AUTH_SECRET) env.AUTH_SECRET = webEnv.AUTH_SECRET; // senza, il 2FA degli account del server non funziona
if (!sendEmail) env.SMTP_HOST = "";
env.MEDIA_DIR = MEDIA;
env.MEDIA_READONLY = "1"; // un'immagine caricata da qui resterebbe solo su questo computer

console.log(`
[dev:vps] ATTENZIONE: stai lavorando sui DATI VERI del server. Ogni salvataggio o eliminazione vale anche online.
[dev:vps] Email ${sendEmail ? "ATTIVE: partono davvero, con i link che puntano a quanto scritto in .env.local" : "spente (per attivarle: npm run dev:vps -- --email)"}.
[dev:vps] Immagini: si vedono quelle del server, ma il caricamento è disattivato (caricale dal sito online). Le migrazioni non vengono applicate.
`);

app = spawn(process.execPath, ["node_modules/next/dist/bin/next", "dev"], { stdio: "inherit", env });
app.on("exit", (code) => { tunnel.removeAllListeners("exit"); tunnel.kill(); process.exit(code ?? 0); });
