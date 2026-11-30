import { readFile } from "node:fs/promises";
import path from "node:path";
import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import { levelName } from "./course-rules";

export type CertData = { id: number; name: string; level: number; topics: string[]; issuedAt: Date };

const INK = rgb(0.07, 0.09, 0.17), MUTE = rgb(0.36, 0.4, 0.52), CYAN = rgb(0.07, 0.6, 0.85), VIOLET = rgb(0.45, 0.33, 0.9);

/** I font standard del PDF coprono l'alfabeto latino occidentale: le altre lettere perdono l'accento invece di far fallire il file. */
const safe = (font: PDFFont, s: string) => [...s.normalize("NFC")].map((ch) => {
  for (const c of [ch, ch.normalize("NFD").replace(/\p{M}/gu, "")]) { try { font.encodeText(c); return c; } catch { /* prova la successiva */ } }
  return "?";
}).join("");

function center(page: PDFPage, text: string, y: number, font: PDFFont, size: number, color = INK) {
  const t = safe(font, text);
  page.drawText(t, { x: (page.getWidth() - font.widthOfTextAtSize(t, size)) / 2, y, size, font, color });
}
const fit = (font: PDFFont, text: string, size: number, max: number) => Math.min(size, (size * max) / font.widthOfTextAtSize(safe(font, text), size));

/** Attestato A4 orizzontale. */
export async function certificatePdf(c: CertData): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  doc.setTitle(`Attestato A.R.G.H. - ${c.name}`); doc.setAuthor("A.R.G.H. - Astronomical Radio Ground Hub");
  const page = doc.addPage([841.89, 595.28]), W = page.getWidth(), H = page.getHeight();
  const [regular, bold, italic, signature] = await Promise.all([StandardFonts.Helvetica, StandardFonts.HelveticaBold, StandardFonts.HelveticaOblique, StandardFonts.TimesRomanItalic].map((f) => doc.embedFont(f)));

  page.drawRectangle({ x: 22, y: 22, width: W - 44, height: H - 44, borderColor: CYAN, borderWidth: 2.5 });
  page.drawRectangle({ x: 31, y: 31, width: W - 62, height: H - 62, borderColor: VIOLET, borderWidth: 0.8 });

  const logo = await doc.embedPng(await readFile(path.join(process.cwd(), "public", "logo.png")));
  page.drawImage(logo, { x: (W - 104) / 2, y: H - 154, width: 104, height: 104 });
  center(page, "A.R.G.H. - ASTRONOMICAL RADIO GROUND HUB", H - 176, bold, 10, MUTE);
  center(page, "ATTESTATO DI COMPLETAMENTO", H - 214, bold, 27, CYAN);
  center(page, "Si attesta che", H - 244, regular, 13, MUTE);
  center(page, c.name, H - 288, bold, fit(bold, c.name, 36, W - 180));
  page.drawLine({ start: { x: W / 2 - 170, y: H - 300 }, end: { x: W / 2 + 170, y: H - 300 }, thickness: 1, color: VIOLET });
  center(page, "ha completato il percorso di introduzione alla radioastronomia", H - 324, regular, 14);
  center(page, `livello: ${levelName(c.level)}`, H - 343, bold, 13, VIOLET);

  // argomenti superati: una riga ciascuno, su due colonne se sono tanti
  const two = c.topics.length > 4, rows = two ? Math.ceil(c.topics.length / 2) : c.topics.length;
  c.topics.slice(0, 12).forEach((t, i) => {
    const col = two ? Math.floor(i / rows) : 0, line = `• ${t}`, size = fit(regular, line, 10.5, two ? 300 : 560);
    const y = H - 368 - (two ? i % rows : i) * 15;
    if (two) page.drawText(safe(regular, line), { x: col === 0 ? 105 : W / 2 + 20, y, size, font: regular, color: MUTE });
    else center(page, line, y, regular, size, MUTE);
  });

  const date = c.issuedAt.toLocaleDateString("it-IT", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Rome" });
  page.drawText(safe(regular, `Rilasciato il ${date}`), { x: 80, y: 92, size: 12, font: regular, color: INK });
  page.drawText(`Attestato n. ARGH-${String(c.id).padStart(5, "0")}`, { x: 80, y: 74, size: 10, font: regular, color: MUTE });

  const sx = W - 300, sw = 220, mid = (t: string, font: PDFFont, size: number) => sx + (sw - font.widthOfTextAtSize(t, size)) / 2;
  page.drawText("Paolo Marzi", { x: mid("Paolo Marzi", signature, 30), y: 108, size: 30, font: signature, color: INK });
  page.drawLine({ start: { x: sx, y: 100 }, end: { x: sx + sw, y: 100 }, thickness: 0.8, color: MUTE });
  page.drawText("Paolo Marzi, IU4UCW", { x: mid("Paolo Marzi, IU4UCW", bold, 11), y: 85, size: 11, font: bold, color: INK });
  page.drawText("Responsabile del progetto A.R.G.H.", { x: mid("Responsabile del progetto A.R.G.H.", regular, 9.5), y: 72, size: 9.5, font: regular, color: MUTE });

  center(page, "Attestato di partecipazione: non è un titolo di studio né una qualifica professionale.", 44, italic, 8.5, MUTE);
  return doc.save();
}
