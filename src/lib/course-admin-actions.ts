"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { isAdmin } from "./auth";
import { prisma, slugify } from "./db";
import { clean, toHtml } from "./content";
import { CERT_KEY } from "./course";
import { isLevel } from "./course-rules";

async function guard() { if (!(await isAdmin())) redirect("/admin/login"); }
const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const num = (f: FormData, k: string) => Number(f.get(k)) || 0;
const refresh = () => { revalidatePath("/admin/percorso", "layout"); revalidatePath("/percorso", "layout"); };
const back = (topicId: number, level: number, extra = "") => `/admin/percorso/${topicId}?level=${level}${extra}`;

async function uniqueSlug(title: string, ignoreId = 0) {
  let base = slugify(title); if (base === "attestato") base += "-1"; // /percorso/attestato è già occupato
  for (let s = base, n = 2; ; s = `${base}-${n++}`) {
    const x = await prisma.courseTopic.findUnique({ where: { slug: s }, select: { id: true } });
    if (!x || x.id === ignoreId) return s;
  }
}
/** Sposta di un posto un elemento in un elenco ordinato e riscrive le posizioni 1, 2, 3… */
function moved(ids: number[], id: number, dir: number) {
  const i = ids.indexOf(id), j = i + dir;
  if (i < 0 || j < 0 || j >= ids.length) return null;
  const r = [...ids]; [r[i], r[j]] = [r[j], r[i]]; return r;
}

export async function createTopic(f: FormData) {
  await guard();
  const title = str(f, "title").slice(0, 120); if (!title) return;
  const max = await prisma.courseTopic.aggregate({ _max: { position: true } });
  const t = await prisma.courseTopic.create({ data: { title, slug: await uniqueSlug(title), position: (max._max.position ?? 0) + 1 } });
  refresh(); redirect(`/admin/percorso/${t.id}`);
}
export async function saveTopic(f: FormData) {
  await guard();
  const id = num(f, "id"), title = str(f, "title").slice(0, 120); if (!title) return;
  await prisma.courseTopic.update({ where: { id }, data: { title, summary: str(f, "summary").slice(0, 300), published: !!f.get("published"), slug: await uniqueSlug(str(f, "slug") || title, id) } });
  refresh(); redirect(back(id, num(f, "level") || 1, "&saved=1"));
}
export async function moveTopic(f: FormData) {
  await guard();
  const all = await prisma.courseTopic.findMany({ orderBy: [{ position: "asc" }, { id: "asc" }], select: { id: true } });
  const order = moved(all.map((t) => t.id), num(f, "id"), num(f, "dir"));
  if (order) await prisma.$transaction(order.map((id, i) => prisma.courseTopic.update({ where: { id }, data: { position: i + 1 } })));
  refresh();
}
export async function deleteTopic(f: FormData) {
  await guard();
  await prisma.courseTopic.delete({ where: { id: num(f, "id") } }).catch(() => {});
  refresh(); redirect("/admin/percorso");
}

export async function createSlide(f: FormData) {
  await guard();
  const topicId = num(f, "topic"), level = num(f, "level"), title = str(f, "title").slice(0, 150);
  if (!title || !isLevel(level)) return;
  const max = await prisma.courseSlide.aggregate({ where: { topicId, level }, _max: { position: true } });
  const s = await prisma.courseSlide.create({ data: { topicId, level, title, position: (max._max.position ?? 0) + 1 } });
  refresh(); redirect(`/admin/percorso/slide/${s.id}`);
}
export async function saveSlide(f: FormData) {
  await guard();
  const id = num(f, "id"), title = str(f, "title").slice(0, 150); if (!title) return;
  await prisma.courseSlide.update({ where: { id }, data: { title, body: clean(toHtml(String(f.get("content") ?? ""))) } });
  refresh(); redirect(`/admin/percorso/slide/${id}?saved=1`);
}
export async function moveSlide(f: FormData) {
  await guard();
  const s = await prisma.courseSlide.findUnique({ where: { id: num(f, "id") } }); if (!s) return;
  const all = await prisma.courseSlide.findMany({ where: { topicId: s.topicId, level: s.level }, orderBy: [{ position: "asc" }, { id: "asc" }], select: { id: true } });
  const order = moved(all.map((x) => x.id), s.id, num(f, "dir"));
  if (order) await prisma.$transaction(order.map((id, i) => prisma.courseSlide.update({ where: { id }, data: { position: i + 1 } })));
  refresh();
}
export async function deleteSlide(f: FormData) {
  await guard();
  const s = await prisma.courseSlide.delete({ where: { id: num(f, "id") } }).catch(() => null);
  refresh(); if (s) redirect(back(s.topicId, s.level));
}

/** Crea (senza id) o modifica una domanda. Le risposte vuote si scartano; la giusta è quella con il pallino. */
export async function saveQuestion(f: FormData) {
  await guard();
  const id = num(f, "id"), topicId = num(f, "topic"), level = num(f, "level");
  const text = str(f, "text").slice(0, 500), right = Number(f.get("correct"));
  const filled = [0, 1, 2, 3].map((i) => ({ i, v: str(f, `o${i}`).slice(0, 250) })).filter((o) => o.v);
  const correct = filled.findIndex((o) => o.i === right);
  if (!text || filled.length < 2 || correct < 0 || !isLevel(level)) redirect(back(topicId, level, "&err=domanda"));
  const data = { text, options: filled.map((o) => o.v), correct, explanation: str(f, "explanation").slice(0, 600), active: !!f.get("active") };
  if (id) await prisma.courseQuestion.updateMany({ where: { id, topicId }, data });
  else await prisma.courseQuestion.create({ data: { ...data, topicId, level } });
  refresh(); redirect(back(topicId, level, `&saved=1#${id ? `q${id}` : "nuova"}`));
}
export async function deleteQuestion(f: FormData) {
  await guard();
  await prisma.courseQuestion.delete({ where: { id: num(f, "id") } }).catch(() => {});
  refresh();
}

export async function toggleCertificate() {
  await guard();
  const on = (await prisma.setting.findUnique({ where: { key: CERT_KEY } }))?.value === "on";
  await prisma.setting.upsert({ where: { key: CERT_KEY }, create: { key: CERT_KEY, value: "on" }, update: { value: on ? "off" : "on" } });
  refresh();
}
