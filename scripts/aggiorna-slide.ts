// Porta nel database il testo delle slide scritto nei file del percorso (domande e slide mancanti: seed:course).
// Uso: npx tsx scripts/aggiorna-slide.ts             mostra quali slide cambierebbero, senza scrivere
//      npx tsx scripts/aggiorna-slide.ts --applica   salva una copia dei testi attuali in .media/ e li sostituisce
// Le slide si riconoscono da argomento, livello e titolo. Dove cambiano, le modifiche fatte dall'admin vengono sostituite.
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
  for (const c of changes) console.log(c.where);
  console.log(`\nSlide diverse dai file: ${changes.length}`);
  if (!changes.length) return;
  if (!apply) return console.log("Non ho scritto nulla. Per applicare: npx tsx scripts/aggiorna-slide.ts --applica");

  mkdirSync(".media", { recursive: true });
  const backup = `.media/slide-prima-${new Date().toISOString().replaceAll(":", "-")}.json`;
  writeFileSync(backup, JSON.stringify(changes, null, 1));
  await prisma.$transaction(changes.map((c) => prisma.courseSlide.update({ where: { id: c.id }, data: { body: c.after } })));
  console.log(`Aggiornate ${changes.length} slide. Copia dei testi precedenti: ${backup}`);
}
main().finally(() => prisma.$disconnect());
