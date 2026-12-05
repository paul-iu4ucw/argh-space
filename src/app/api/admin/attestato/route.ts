import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { certificatePdf } from "@/lib/certificate";

export const dynamic = "force-dynamic";

// Solo amministratore: l'attestato di un utente, da vedere nel browser o da scaricare (?scarica=1).
export async function GET(req: Request) {
  if (!(await isAdmin())) return new NextResponse("Unauthorized", { status: 401 });
  const q = new URL(req.url).searchParams, id = Number(q.get("id"));
  const c = Number.isInteger(id) && id > 0 ? await prisma.courseCertificate.findUnique({ where: { id } }) : null;
  if (!c) return new NextResponse("Not found", { status: 404 });
  const pdf = await certificatePdf(c);
  return new NextResponse(Buffer.from(pdf), { headers: {
    "Content-Type": "application/pdf", "Cache-Control": "private, no-store",
    "Content-Disposition": `${q.has("scarica") ? "attachment" : "inline"}; filename="attestato-argh-${c.id}.pdf"`,
  } });
}
