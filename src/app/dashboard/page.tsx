// La dashboard si apre sul radiotelescopio. I vecchi indirizzi con la stazione portano alle interferenze RF.
import { redirect } from "next/navigation";

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ station?: string; days?: string }> }) {
  const q = new URLSearchParams(Object.entries(await searchParams).filter(([k, v]) => (k === "station" || k === "days") && typeof v === "string") as [string, string][]).toString();
  redirect(q ? `/dashboard/interferenze?${q}` : "/dashboard/radiotelescopio");
}
