// Aggiorna solo le due pagine di Sentinel che rimandano al repository GitHub.
// Uso: npx tsx scripts/update-sentinel-github.ts           controlla e basta
//      npx tsx scripts/update-sentinel-github.ts --apply   scrive nel database
import { config } from "dotenv";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { clean } from "../src/lib/content";
import { sections } from "./sentinel-content";

config({ path: ".env.local" });
const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });
const apply = process.argv.includes("--apply");
const SLUGS = ["script-acquisizione", "installazione-script"];

async function main() {
  const source = sections.find((s) => s.slug === "sentinel-software")!;
  for (const slug of SLUGS) {
    const html = clean(source.pages.find((p) => p.slug === slug)!.html);
    const page = await prisma.page.findFirst({ where: { slug, section: { slug: "sentinel-software" } } });
    if (!page) { console.log(slug + ": pagina non trovata"); continue; }
    console.log(slug + ": ultima modifica " + page.updatedAt.toISOString() + (page.content === html ? ", già aggiornata" : ", da aggiornare"));
    if (apply && page.content !== html) {
      await prisma.page.update({ where: { id: page.id }, data: { content: html } });
      console.log(slug + ": aggiornata");
    }
  }
}
main().finally(() => prisma.$disconnect());
