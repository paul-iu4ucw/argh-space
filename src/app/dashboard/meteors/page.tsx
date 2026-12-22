import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { DashShell } from "../shell";
import Dashboard from "./Dashboard";
import "./meteors.css";
import { canSeeDashboard, isDashboardPublic } from "@/lib/dash-access";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Meteors · radar meteorico",
    description: "Le meteore rilevate in tempo reale dalla stazione A.R.G.H. con il radar passivo GRAVES a 143,050 MHz: frequenza oraria, colorgramma, statistiche ed eventi.",
    robots: { index: await isDashboardPublic(), follow: true },
  };
}

export default async function Meteors() {
  // stessa regola di accesso del resto della dashboard
  if (!(await canSeeDashboard())) redirect("/dashboard/interferenze");
  return (
    <DashShell active="meteors">
      <Dashboard />
    </DashShell>
  );
}
