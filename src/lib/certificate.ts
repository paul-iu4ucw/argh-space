import { readFile } from "node:fs/promises";
import path from "node:path";
import { LineCapStyle, PDFDocument, StandardFonts, rgb, setCharacterSpacing, type PDFFont, type PDFPage, type RGB } from "pdf-lib";
import { levelName } from "./course-rules";
import { certificateHash, certificateNumber } from "./certificate-hash";
import { siteUrl } from "./seo";

export type CertData = { id: number; name: string; level: number; topics: string[]; issuedAt: Date };

const WHITE = rgb(1, 1, 1), SOFT = rgb(0.8, 0.86, 0.97), CYAN = rgb(0.2, 0.86, 1), BLUE = rgb(0.15, 0.45, 1),
  VIOLET = rgb(0.38, 0.24, 0.82);

// Le misure sono in pixel dello sfondo (public/bg_attestato.png), con origine in alto a sinistra.
const BG_W = 1491, BG_H = 1055, PAGE_W = 841.89, S = PAGE_W / BG_W, PAGE_H = BG_H * S;

/** I font standard del PDF coprono l'alfabeto latino occidentale: le altre lettere perdono l'accento invece di far fallire il file. */
const safe = (font: PDFFont, s: string) => [...s.normalize("NFC")].map((ch) => {
  for (const c of [ch, ch.normalize("NFD").replace(/\p{M}/gu, "")]) { try { font.encodeText(c); return c; } catch { /* prova la successiva */ } }
  return "?";
}).join("");

type Text = { font: PDFFont; size: number; color?: RGB; spacing?: number; opacity?: number };

const width = (text: string, { font, size, spacing = 0 }: Text) => {
  const t = safe(font, text);
  return font.widthOfTextAtSize(t, size) + spacing * Math.max(t.length - 1, 0);
};
const fit = (text: string, o: Text, max: number): Text => ({ ...o, size: Math.min(o.size, (o.size * max) / width(text, o)) });

/** Testo con la linea di base in (x, y). */
function write(page: PDFPage, text: string, x: number, y: number, o: Text) {
  page.pushOperators(setCharacterSpacing((o.spacing ?? 0) * S));
  page.drawText(safe(o.font, text), { x: x * S, y: PAGE_H - y * S, size: o.size * S, font: o.font, color: o.color ?? WHITE, opacity: o.opacity });
  page.pushOperators(setCharacterSpacing(0));
}
const center = (page: PDFPage, text: string, y: number, o: Text, cx = BG_W / 2) => write(page, text, cx - width(text, o) / 2, y, o);

/** Disegno vettoriale: il percorso SVG usa direttamente le coordinate dello sfondo. */
function shape(page: PDFPage, d: string, o: { fill?: RGB; stroke?: RGB; width?: number; opacity?: number }) {
  page.drawSvgPath(d, {
    x: 0, y: PAGE_H, scale: S, color: o.fill, opacity: o.opacity,
    borderColor: o.stroke, borderWidth: o.stroke ? (o.width ?? 1) : 0, borderOpacity: o.opacity, borderLineCap: LineCapStyle.Round,
  });
}
const pill = (x: number, y: number, w: number, h: number) =>
  `M ${x + h / 2} ${y} H ${x + w - h / 2} A ${h / 2} ${h / 2} 0 0 1 ${x + w - h / 2} ${y + h} H ${x + h / 2} A ${h / 2} ${h / 2} 0 0 1 ${x + h / 2} ${y} Z`;

/** Lo spettro con la riga dell'idrogeno. */
function spectrum(page: PDFPage, regular: PDFFont, bold: PDFFont) {
  const base = 838, peak = BG_W / 2, from = peak - 337, to = peak + 337;
  let d = `M ${from} ${base}`;
  for (let x = from + 3, i = 0; x <= to; x += 3, i++) {
    // rumore deterministico: lo stesso attestato esce sempre uguale
    const edge = Math.min(1, (x - from) / 140, (to - x) / 140);
    const noise = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;
    const line = 58 * Math.exp(-(((x - peak) / 7) ** 2));
    d += ` L ${x} ${(base - edge * noise * noise * 18 - line).toFixed(1)}`;
  }
  shape(page, d, { stroke: CYAN, width: 6, opacity: 0.18 });
  shape(page, d, { stroke: CYAN, width: 1.6 });
  shape(page, `M ${peak - 6} 771 a 6 6 0 1 0 12 0 a 6 6 0 1 0 -12 0`, { stroke: WHITE, width: 1.4 });
  shape(page, `M ${peak - 2} 771 a 2 2 0 1 0 4 0 a 2 2 0 1 0 -4 0`, { fill: WHITE });
  center(page, "H I – 21 cm", 739, { font: bold, size: 17 });
  center(page, "1420,405751 MHz", 758, { font: bold, size: 15 });
}

/** Attestato A4 orizzontale. */
export async function certificatePdf(c: CertData): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  doc.setTitle(`Attestato A.R.G.H. - ${c.name}`); doc.setAuthor("A.R.G.H. - Astronomical Radio Ground Hub");
  const page = doc.addPage([PAGE_W, PAGE_H]);
  const [regular, bold, italic, signature] = await Promise.all([StandardFonts.Helvetica, StandardFonts.HelveticaBold, StandardFonts.HelveticaOblique, StandardFonts.TimesRomanItalic].map((f) => doc.embedFont(f)));
  const [bg, logo] = await Promise.all(["bg_attestato.png", "logo.png"].map(async (f) => doc.embedPng(await readFile(path.join(process.cwd(), "public", f)))));

  page.drawImage(bg, { x: 0, y: 0, width: PAGE_W, height: PAGE_H });
  page.drawImage(logo, { x: (BG_W / 2 - 108) * S, y: PAGE_H - 260 * S, width: 216 * S, height: 216 * S });

  const org = "A.R.G.H. – ASTRONOMICAL RADIO GROUND HUB", orgStyle = { font: regular, size: 22, spacing: 2 };
  center(page, org, 285, orgStyle);
  const half = width(org, orgStyle) / 2 + 24;
  shape(page, `M ${BG_W / 2 - half - 130} 277 h 130 M ${BG_W / 2 + half} 277 h 130`, { stroke: CYAN, width: 2.5 });

  const title = "ATTESTATO DI COMPLETAMENTO", titleStyle = fit(title, { font: bold, size: 52, spacing: 3 }, 950);
  for (const [dx, dy] of [[-3, 0], [3, 0], [0, -3], [0, 3]]) center(page, title, 360 + dy, { ...titleStyle, color: BLUE, opacity: 0.35 }, BG_W / 2 + dx);
  center(page, title, 360, titleStyle);
  shape(page, "M 238 316 H 214 L 208 372 H 232 M 1257 316 H 1281 L 1275 372 H 1251", { stroke: CYAN, width: 3.5 });

  center(page, "Si attesta che", 414, { font: regular, size: 25, color: SOFT });
  center(page, c.name, 488, fit(c.name, { font: bold, size: 66 }, 1000));
  shape(page, "M 390 512 H 1101", { stroke: CYAN, width: 6, opacity: 0.25 });
  shape(page, "M 390 512 H 1101", { stroke: CYAN, width: 2 });
  center(page, "ha completato il percorso di introduzione alla radioastronomia", 555, { font: regular, size: 29 });

  const level = `Livello: ${levelName(c.level)}`, levelStyle = { font: bold, size: 27 }, pw = width(level, levelStyle) + 60;
  shape(page, pill((BG_W - pw) / 2, 575, pw, 46), { fill: VIOLET });
  center(page, level, 607, levelStyle);

  // argomenti superati: tra il livello e lo spettro; oltre tre, due colonne con il blocco centrato nella pagina
  const topics = c.topics.slice(0, 12), two = topics.length > 3;
  const rows = two ? Math.ceil(topics.length / 2) : topics.length, step = Math.min(23, 72 / Math.max(rows - 1, 1));
  const style: Text = { font: italic, size: Math.min(21, step - 2), color: SOFT };
  const items = topics.map((t) => ({ line: `• ${t}`, style: fit(`• ${t}`, style, two ? 440 : 700) }));
  if (two) {
    const columns = [items.slice(0, rows), items.slice(rows)];
    const widths = columns.map((col) => Math.max(...col.map((t) => width(t.line, t.style)))), gap = 90;
    let x = (BG_W - widths[0] - widths[1] - gap) / 2;
    columns.forEach((col, n) => {
      col.forEach((t, i) => write(page, t.line, x, 646 + i * step, t.style));
      x += widths[n] + gap;
    });
  } else items.forEach((t, i) => center(page, t.line, 648 + i * step, t.style));

  spectrum(page, regular, bold);

  // data e numero, con le icone
  const date = c.issuedAt.toLocaleDateString("it-IT", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Rome" });
  shape(page, "M 87 878 V 958", { stroke: CYAN, width: 3 });
  shape(page, "M 110 888 h 22 v 20 h -22 Z M 110 894 h 22 M 115 884 v 7 M 127 884 v 7 M 115 900 h 2 M 121 900 h 2 M 127 900 h 2", { stroke: SOFT, width: 1.6 });
  shape(page, "M 108 929 h 26 v 19 h -26 Z M 113 944 c 0 -7 9 -7 9 0 M 115 936 a 2.5 2.5 0 1 0 5 0 a 2.5 2.5 0 1 0 -5 0 M 125 935 h 5 M 125 941 h 5", { stroke: SOFT, width: 1.6 });
  const labelled = (label: string, value: string, y: number) => {
    const l = { font: regular, size: 20 };
    write(page, label, 154, y, l);
    write(page, value, 154 + width(`${label} `, l), y, { font: bold, size: 20 });
  };
  labelled("Rilasciato il", date, 904);
  labelled("Attestato n.", certificateNumber(c.id), 945);

  // firma
  const sx = 1226;
  center(page, "Paolo Marzi", 887, { font: signature, size: 58 }, sx);
  shape(page, "M 1042 901 H 1410", { stroke: SOFT, width: 1.4 });
  center(page, "Paolo Marzi, IU4UCW", 930, { font: bold, size: 21 }, sx);
  center(page, "Responsabile del progetto A.R.G.H.", 956, { font: regular, size: 17.5, color: SOFT }, sx);

  center(page, "Attestato di partecipazione: non è un titolo di studio né una qualifica professionale.", 969, { font: italic, size: 16, color: SOFT });
  // codice di verifica
  const hash = certificateHash(c), mono = await doc.embedFont(StandardFonts.Courier);
  center(page, `Verifica su ${new URL(siteUrl).host}/verifica  ·  SHA-256 ${hash}`, 993, { font: mono, size: 14, color: SOFT });
  return doc.save();
}
