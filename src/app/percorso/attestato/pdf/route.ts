import { NextResponse } from "next/server";
import { currentUser } from "@/lib/user-auth";
import { prisma } from "@/lib/db";
import { certificatePdf } from "@/lib/certificate";

export const dynamic = "force-dynamic";

// Ognuno scarica solo il proprio attestato.
export async function GET(req: Request) {
  const user = await currentUser();
  if (!user) return new NextResponse("Unauthorized", { status: 401 });
  const level = Number(new URL(req.url).searchParams.get("level"));
  const c = Number.isInteger(level) ? await prisma.courseCertificate.findUnique({ where: { userId_level: { userId: user.id, level } } }) : null;
  if (!c) return new NextResponse("Not found", { status: 404 });
  const pdf = await certificatePdf(c);
  return new NextResponse(Buffer.from(pdf), { headers: {
    "Content-Type": "application/pdf", "Content-Disposition": `attachment; filename="attestato-argh-${c.id}.pdf"`, "Cache-Control": "private, no-store",
  } });
}
