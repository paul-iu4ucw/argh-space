"use server";
import { isAdmin } from "./auth";
import { prisma } from "./db";
import { courseState } from "./course";
import { levelName, SCHOOLS } from "./course-rules";
import { certificateNumber } from "./certificate-hash";

export type UserCourse = {
  chosen: { level: number; name: string; school: string } | null;
  levels: {
    level: number; name: string; done: number; total: number;
    topics: { title: string; status: "passed" | "open" | "locked"; best: string; attempts: number }[];
  }[];
  certificates: { id: number; number: string; level: string; name: string; topics: number; date: string }[];
};

/** Percorso e attestati di un utente, per la sua scheda in admin > Utenti. */
export async function adminUserCourse(userId: number): Promise<UserCourse | null> {
  if (!(await isAdmin()) || !Number.isInteger(userId)) return null;
  const [profile, attempts, certs] = await Promise.all([
    prisma.courseProfile.findUnique({ where: { userId } }),
    prisma.courseAttempt.findMany({ where: { userId, submittedAt: { not: null } }, select: { level: true, topicId: true } }),
    prisma.courseCertificate.findMany({ where: { userId }, orderBy: { level: "asc" } }),
  ]);
  // il livello scelto, più quelli in cui ha già fatto quiz
  const used = [...new Set([...(profile ? [profile.level] : []), ...attempts.map((a) => a.level), ...certs.map((c) => c.level)])].sort();
  const levels = await Promise.all(used.map(async (level) => {
    const ready = (await courseState(userId, level)).filter((t) => t.ready);
    return {
      level, name: levelName(level), done: ready.filter((t) => t.passed).length, total: ready.length,
      topics: ready.map((t) => ({
        title: t.title, status: t.passed ? "passed" as const : t.unlocked ? "open" as const : "locked" as const,
        // un quiz senza domande è uno sblocco fatto a mano
        best: !t.best ? "" : t.best.total ? `${t.best.score}/${t.best.total}` : "sbloccato a mano",
        attempts: attempts.filter((a) => a.level === level && a.topicId === t.id).length,
      })),
    };
  }));
  return {
    chosen: profile ? { level: profile.level, name: levelName(profile.level), school: SCHOOLS.find((s) => s[0] === profile.school)?.[1] ?? profile.school } : null,
    levels,
    certificates: certs.map((c) => ({
      id: c.id, number: certificateNumber(c.id), level: levelName(c.level), name: c.name, topics: c.topics.length,
      date: c.issuedAt.toLocaleDateString("it-IT", { dateStyle: "medium", timeZone: "Europe/Rome" }),
    })),
  };
}
