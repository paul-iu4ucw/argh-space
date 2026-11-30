"use server";
import { requireCourse } from "./course-access";
import { randomInt } from "node:crypto";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { currentUser } from "./user-auth";
import { prisma } from "./db";
import { certificateEligible, certificateOn, courseState } from "./course";
import { CONSENT_AGE, draw, grade, isLevel, isSchool, levelFor, passMark, type Item } from "./course-rules";

async function me() { await requireCourse(); const u = await currentUser(); if (!u) redirect("/account/login?next=/percorso"); return u; }
const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const refresh = () => revalidatePath("/percorso", "layout");

export async function saveCourseProfile(f: FormData) {
  const u = await me();
  const age = Number(str(f, "age")), school = str(f, "school");
  if (!Number.isInteger(age) || age < 5 || age > 110 || !isSchool(school)) redirect("/percorso?err=dati");
  if (age < CONSENT_AGE && !f.get("consent")) redirect("/percorso?err=consenso");
  const level = levelFor(age, school);
  await prisma.courseProfile.upsert({ where: { userId: u.id }, create: { userId: u.id, level, school }, update: { level, school } });
  refresh(); redirect("/percorso");
}

export async function setCourseLevel(f: FormData) {
  const u = await me(), level = Number(str(f, "level"));
  if (isLevel(level)) await prisma.courseProfile.updateMany({ where: { userId: u.id }, data: { level } });
  refresh(); redirect("/percorso");
}

/** Apre un quiz. Se ce n'è già uno non consegnato si riprende quello: ricaricare non serve a pescare domande diverse. */
export async function startQuiz(f: FormData) {
  const u = await me(), topicId = Number(str(f, "topic"));
  const profile = await prisma.courseProfile.findUnique({ where: { userId: u.id } });
  if (!profile) redirect("/percorso");
  const topic = (await courseState(u.id, profile.level)).find((t) => t.id === topicId);
  if (!topic?.unlocked) redirect("/percorso");
  const open = await prisma.courseAttempt.findFirst({ where: { userId: u.id, topicId, level: profile.level, submittedAt: null } });
  if (!open) {
    const pool = await prisma.courseQuestion.findMany({ where: { topicId, level: profile.level, active: true }, select: { id: true, text: true, options: true, correct: true, explanation: true } });
    await prisma.courseAttempt.create({ data: { userId: u.id, topicId, level: profile.level, items: draw(pool, randomInt) } });
  }
  redirect(`/percorso/${topic.slug}/quiz`);
}

export async function submitQuiz(f: FormData) {
  const u = await me(), id = Number(str(f, "attempt"));
  const a = await prisma.courseAttempt.findFirst({ where: { id, userId: u.id }, include: { topic: { select: { slug: true } } } });
  if (!a) redirect("/percorso");
  if (!a.submittedAt) {
    const items = a.items as unknown as Item[];
    const answers = items.map((_, i) => { const v = f.get(`q${i}`); return v === null ? -1 : Number(v); });
    if (answers.some((v) => v < 0)) redirect(`/percorso/${a.topic.slug}/quiz?err=incompleto`);
    const score = grade(items, answers);
    // "submittedAt: null" nella condizione: una doppia consegna non può correggere due volte
    await prisma.courseAttempt.updateMany({ where: { id, submittedAt: null }, data: { answers, score, passed: score >= passMark(items.length), submittedAt: new Date() } });
  }
  refresh(); redirect(`/percorso/${a.topic.slug}/risultato/${a.id}`);
}

export async function issueCertificate(f: FormData) {
  const u = await me(), name = str(f, "name").replace(/\s+/g, " ");
  const profile = await prisma.courseProfile.findUnique({ where: { userId: u.id } });
  if (!profile) redirect("/percorso");
  const topics = await courseState(u.id, profile.level);
  if (!certificateEligible(await certificateOn(), topics)) redirect("/percorso");
  if (name.length < 3 || name.length > 60 || !/^[\p{L}\p{M} .'’-]+$/u.test(name)) redirect("/percorso/attestato?err=nome");
  await prisma.courseCertificate.upsert({
    where: { userId_level: { userId: u.id, level: profile.level } }, update: {}, // il nome si fissa al primo rilascio
    create: { userId: u.id, level: profile.level, name, topics: topics.filter((t) => t.passed).map((t) => t.title) },
  });
  refresh(); redirect("/percorso/attestato");
}
