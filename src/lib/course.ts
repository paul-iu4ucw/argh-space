import { prisma } from "./db";

export const CERT_KEY = "course_certificate"; // impostazione: "on" = l'attestato si può rilasciare

export type TopicState = {
  id: number; slug: string; title: string; summary: string; number: number;
  /** ha slide e domande per questo livello */ ready: boolean;
  passed: boolean; unlocked: boolean; best: { score: number; total: number } | null;
};

/** Argomenti pubblicati con lo stato dell'utente al suo livello. Un argomento si apre quando i precedenti pronti sono superati. */
export async function courseState(userId: number, level: number): Promise<TopicState[]> {
  const [topics, attempts] = await Promise.all([
    prisma.courseTopic.findMany({
      where: { published: true }, orderBy: [{ position: "asc" }, { id: "asc" }],
      include: { _count: { select: { slides: { where: { level } }, questions: { where: { level, active: true } } } } },
    }),
    prisma.courseAttempt.findMany({ where: { userId, level, submittedAt: { not: null } }, select: { topicId: true, score: true, passed: true, items: true } }),
  ]);
  let open = true;
  return topics.map((t, i) => {
    const mine = attempts.filter((a) => a.topicId === t.id);
    const ready = t._count.slides > 0 && t._count.questions > 0, passed = mine.some((a) => a.passed);
    const best = mine.reduce<TopicState["best"]>((b, a) => (!b || (a.score ?? 0) > b.score ? { score: a.score ?? 0, total: (a.items as unknown[]).length } : b), null);
    const unlocked = ready && open;
    if (ready && !passed) open = false; // gli argomenti senza contenuto per il livello non bloccano il percorso
    return { id: t.id, slug: t.slug, title: t.title, summary: t.summary, number: i + 1, ready, passed, unlocked, best };
  });
}

export const certificateOn = async () => (await prisma.setting.findUnique({ where: { key: CERT_KEY } }))?.value === "on";

/** Si può chiedere l'attestato: attivato dall'admin e tutti gli argomenti pronti superati. */
export const certificateEligible = (on: boolean, topics: TopicState[]) => {
  const ready = topics.filter((t) => t.ready);
  return on && ready.length > 0 && ready.every((t) => t.passed);
};
