// Porta nel database il testo delle slide e delle domande scritto nei file del percorso (quelle mancanti: seed:course).
// Uso: npx tsx scripts/aggiorna-slide.ts             mostra quali slide cambierebbero, senza scrivere
//      npx tsx scripts/aggiorna-slide.ts --applica   salva una copia dei testi attuali in .media/ e li sostituisce
// Le slide si riconoscono da argomento, livello e titolo; le domande da argomento, livello e risposte.
// Dove cambiano, le modifiche fatte dall'admin vengono sostituite.
import { mkdirSync, writeFileSync } from "node:fs";
import { config } from "dotenv";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { clean } from "../src/lib/content";
import { topics } from "./course-content";

config({ path: ".env.local" });
const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });
const apply = process.argv.includes("--applica");

async function main() {
  const changes: { id: number; where: string; before: string; after: string }[] = [];
  for (const t of topics) {
    for (const level of [1, 2, 3, 4] as const) {
      for (const [title, html] of t.levels?.[level]?.slides ?? []) {
        const after = clean(html);
        for (const s of await prisma.courseSlide.findMany({ where: { level, title, topic: { slug: t.slug } } })) {
          if (s.body !== after) changes.push({ id: s.id, where: `${t.title} · livello ${level} · ${title}`, before: s.body, after });
        }
      }
    }
  }
  // domande: cambia solo il testo; si riconoscono dalle quattro risposte, se individuano una domanda sola
  const questions: { id: number; before: string; after: string }[] = [];
  for (const t of topics) {
    for (const level of [1, 2, 3, 4] as const) {
      const wanted = t.levels?.[level]?.questions ?? [];
      const stored = await prisma.courseQuestion.findMany({ where: { level, topic: { slug: t.slug } } });
      for (const [text, ...rest] of wanted) {
        const key = JSON.stringify(rest.slice(0, 4));
        const mine = stored.filter((q) => JSON.stringify(q.options) === key);
        if (mine.length === 1 && wanted.filter((q) => JSON.stringify(q.slice(1, 5)) === key).length === 1 && mine[0].text !== text) {
          questions.push({ id: mine[0].id, before: mine[0].text, after: text });
        }
      }
    }
  }
  for (const c of changes) console.log(c.where);
  for (const q of questions) console.log(`Domanda: ${q.before}\n      -> ${q.after}`);
  console.log(`\nDiverse dai file: ${changes.length} slide, ${questions.length} domande`);
  if (!changes.length && !questions.length) return;
  if (!apply) return console.log("Non ho scritto nulla. Per applicare: npx tsx scripts/aggiorna-slide.ts --applica");

  mkdirSync(".media", { recursive: true });
  const backup = `.media/slide-prima-${new Date().toISOString().replaceAll(":", "-")}.json`;
  writeFileSync(backup, JSON.stringify({ slides: changes, questions }, null, 1));
  await prisma.$transaction([
    ...changes.map((c) => prisma.courseSlide.update({ where: { id: c.id }, data: { body: c.after } })),
    ...questions.map((q) => prisma.courseQuestion.update({ where: { id: q.id }, data: { text: q.after } })),
  ]);
  console.log(`Aggiornate ${changes.length} slide e ${questions.length} domande. Copia dei testi precedenti: ${backup}`);
}
main().finally(() => prisma.$disconnect());
