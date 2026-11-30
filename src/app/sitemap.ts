import { courseEnabled } from "@/lib/course-access";
import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { sectionsWithPages } from "@/lib/db";
import { prisma } from "@/lib/db";
import { siteUrl, wikiOrigin } from "@/lib/seo";
import { tools, TOOL_LANGS } from "@/lib/tools";
import { toolsSlug } from "@/lib/i18n/tools";

// Una sitemap per host: argh.space elenca il sito, wiki.argh.space le pagine della wiki.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const host = (await headers()).get("host") ?? "";
  if (host.startsWith("wiki.")) {
    const sections = await sectionsWithPages();
    const last = (d: Date) => d;
    return [
      { url: wikiOrigin, changeFrequency: "weekly", priority: 1 },
      { url: `${wikiOrigin}/radiotelescopio`, changeFrequency: "weekly", priority: 0.8 },
      { url: `${wikiOrigin}/sentinel`, changeFrequency: "weekly", priority: 0.8 },
      ...TOOL_LANGS.flatMap((l) => [
        { url: `${wikiOrigin}/${toolsSlug[l]}`, changeFrequency: "monthly" as const, priority: 0.6 },
        ...tools.map((t) => ({ url: `${wikiOrigin}/${toolsSlug[l]}/${t.slug[l]}`, changeFrequency: "monthly" as const, priority: 0.7 })),
      ]),
      ...sections.filter((s) => s.pages.length).flatMap((s) => [
        { url: `${wikiOrigin}/${s.slug}`, changeFrequency: "weekly" as const, priority: 0.7 },
        ...s.pages.map((p) => ({ url: `${wikiOrigin}/${s.slug}/${p.slug}`, lastModified: last(p.updatedAt), changeFrequency: "monthly" as const, priority: 0.6 })),
      ]),
    ];
  }
  const posts = await prisma.post.findMany({ where: { published: true }, select: { slug: true, updatedAt: true } });
  return [
    { url: `${siteUrl}/novita`, changeFrequency: "weekly", priority: 0.7 },
    ...posts.map((p) => ({ url: `${siteUrl}/novita/${p.slug}`, lastModified: p.updatedAt, changeFrequency: "monthly" as const, priority: 0.6 })),
    { url: siteUrl, lastModified: new Date(), changeFrequency: "monthly", priority: 1 },
    ...((await courseEnabled()) ? [{ url: `${siteUrl}/percorso`, changeFrequency: "monthly" as const, priority: 0.8 }] : []),
    { url: `${siteUrl}/privacy`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${siteUrl}/cookie`, changeFrequency: "yearly", priority: 0.2 },
  ];
}
