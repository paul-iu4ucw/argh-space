// Carica il percorso di radioastronomia da course-content.ts.
// Uso: npm run seed:course            crea gli argomenti mancanti e riempie i livelli ancora vuoti (non tocca il resto)
//      npm run seed:course -- --force   riscrive slide e domande degli argomenti con contenuti (perde le modifiche dell'admin)
import { config } from "dotenv";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { clean } from "../src/lib/content";
import { topics } from "./course-content";

config({ path: ".env.local" });
const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });
const force = process.argv.includes("--force");

async function main() {
  for (const [i, t] of topics.entries()) {
    // un argomento senza contenuti nasce in bozza: si pubblica dall'admin quando è pronto
    let topic = (await prisma.courseTopic.findUnique({ where: { slug: t.slug }, include: { _count: { select: { slides: true, questions: true } } } }))
      ?? (await prisma.courseTopic.create({ data: { slug: t.slug, title: t.title, summary: t.summary, position: t.position ?? i + 1, published: !!t.levels }, include: { _count: { select: { slides: true, questions: true } } } }));
    // una bozza ancora vuota che ora riceve i contenuti si pubblica; una bozza già compilata resta come l'ha lasciata l'admin
    if (t.levels && !topic.published && !topic._count.slides && !topic._count.questions) {
      topic = await prisma.courseTopic.update({ where: { id: topic.id }, data: { published: true }, include: { _count: { select: { slides: true, questions: true } } } });
    }
    let slides = 0, questions = 0;
    for (const level of [1, 2, 3, 4] as const) {
      const c = t.levels?.[level];
      if (!c) continue;
      const where = { topicId: topic.id, level };
      if (force) await prisma.$transaction([prisma.courseSlide.deleteMany({ where }), prisma.courseQuestion.deleteMany({ where })]);
      if (!(await prisma.courseSlide.count({ where }))) {
        slides += (await prisma.courseSlide.createMany({ data: c.slides.map(([title, html], n) => ({ ...where, title, body: clean(html), position: n + 1 })) })).count;
      }
      if (!(await prisma.courseQuestion.count({ where }))) {
        questions += (await prisma.courseQuestion.createMany({ data: c.questions.map(([text, right, a, b, c2, explanation]) => ({ ...where, text, options: [right, a, b, c2], correct: 0, explanation })) })).count;
      }
    }
    console.log(`${t.title}: ${slides} slide e ${questions} domande aggiunte`);
  }
}
main().finally(() => prisma.$disconnect());
