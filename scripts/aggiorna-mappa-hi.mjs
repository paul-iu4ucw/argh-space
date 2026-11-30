// Prende le osservazioni da github.com/paul-iu4ucw/argh-hi-software (cartella mappe/dati)
// e scrive src/data/hi-mappe.json, usato dalla mappa interattiva della wiki.
// Uso: node scripts/aggiorna-mappa-hi.mjs
import { writeFileSync, mkdirSync } from "node:fs";

const REPO = "paul-iu4ucw/argh-hi-software";
const headers = { "User-Agent": "argh-space", Accept: "application/vnd.github+json" };

async function get(url) {
  const r = await fetch(url, { headers });
  if (!r.ok) throw new Error(`${url}: ${r.status}`);
  return r;
}

function parse(text) {
  const meta = {}, lines = [];
  for (const l of text.split(/\r?\n/)) {
    if (!l) continue;
    if (l.startsWith("#")) { const m = l.match(/^#\s*([^:]+):\s*(.*)$/); if (m) meta[m[1].trim()] = m[2].trim(); }
    else lines.push(l.split(","));
  }
  const [cols, ...rows] = lines;
  const vCols = cols.map((c, i) => [c, i]).filter(([c]) => /^v-?\d+$/.test(c)).map(([c, i]) => [Number(c.slice(1)), i]);
  // solo l'intervallo di velocità effettivamente misurato
  const used = vCols.filter(([, i]) => rows.some((r) => r[i] !== ""));
  const at = (r, name) => r[cols.indexOf(name)];
  return {
    id: meta.id, sito: meta.sito, az: Number(meta.azimut_gradi), el: Number(meta.elevazione_gradi), fascio: Number(meta.fascio_fwhm_gradi),
    tsys: Number(meta.tsys_k), tsysMisurata: !/non misurata/i.test(meta.tsys_origine ?? ""), efficienza: Number(meta.efficienza),
    correlazione: Number(meta.correlazione_hi4pi), v0: used[0][0], passo: used[1][0] - used[0][0],
    profili: rows.map((r) => ({
      ora: at(r, "ora_utc"), l: Number(at(r, "l_deg")), b: Number(at(r, "b_deg")), ra: Number(at(r, "ra_deg")), dec: Number(at(r, "dec_deg")),
      ok: at(r, "qualita") === "ok",
      t: used.map(([, i]) => (r[i] === "" ? null : Math.round(Number(r[i]) * 100) / 100)),
    })),
  };
}

const list = await (await get(`https://api.github.com/repos/${REPO}/contents/mappe/dati`)).json();
const sessioni = [];
for (const f of list.filter((x) => x.name.endsWith(".csv")).sort((a, b) => a.name.localeCompare(b.name))) {
  sessioni.push(parse(await (await get(f.download_url)).text()));
  console.log(f.name, sessioni.at(-1).profili.length, "profili");
}
mkdirSync("src/data", { recursive: true });
writeFileSync("src/data/hi-mappe.json", JSON.stringify({ fonte: `https://github.com/${REPO}`, aggiornato: new Date().toISOString().slice(0, 10), sessioni }));
console.log("scritto src/data/hi-mappe.json");
