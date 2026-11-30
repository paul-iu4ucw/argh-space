// Inserisce nella wiki le pagine sul software HI (contenuti in hi-software-content.ts).
// Uso: npx tsx scripts/seed-hi-software.ts          crea come BOZZE le pagine che mancano (non tocca le esistenti)
//      npx tsx scripts/seed-hi-software.ts --check  controlla soltanto, senza scrivere
import { config } from "dotenv";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { clean } from "../src/lib/content";
import { pages, SECTION, type Lang } from "./hi-software-content";

config({ path: ".env.local", quiet: true });
const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });
const check = process.argv.includes("--check");

async function main() {
  for (const lang of ["it", "en"] as Lang[]) {
    const section = await prisma.section.findUnique({ where: { slug: SECTION[lang] }, include: { pages: true } });
    if (!section) { console.log(`sezione "${SECTION[lang]}" non trovata: salto`); continue; }
    let position = Math.max(0, ...section.pages.map((p) => p.position));
    for (const p of pages) {
      const content = clean(p.html[lang]);
      const found = section.pages.find((x) => x.slug === p.slug[lang]);
      console.log(`${lang} ${p.slug[lang]}: ${found ? "esiste già, non la tocco" : check ? "da creare" : "creata come bozza"} (${content.length} caratteri)`);
      if (!found && !check) {
        await prisma.page.create({ data: { sectionId: section.id, slug: p.slug[lang], title: p.title[lang], content, key: p.key, position: ++position, published: false, commentsEnabled: true } });
      }
    }
  }
}
main().finally(() => prisma.$disconnect());
