import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Info } from "lucide-react";
import { DashShell } from "../shell";
import Starfield from "../meteors/Starfield";
import "../meteors/meteors.css";
import "./radiotelescopio.css";
import { HiMap } from "./hi-map";
import { LiveCard } from "./live-card";
import { hiData } from "@/lib/hi-data";
import { liveSession, liveState } from "@/lib/hi-live";
import { getContent } from "@/lib/i18n";
import { skyObjects } from "@/lib/sky-objects";
import { canSeeDashboard, isDashboardPublic } from "@/lib/dash-access";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Radiotelescopio (1 m) · osservazioni HI",
    description: "Le registrazioni di A.R.G.H. della riga dell'idrogeno a 21 cm: dove ha guardato la parabola, gli spettri e la vista dall'alto della Via Lattea.",
    robots: { index: await isDashboardPublic(), follow: true },
  };
}

const T = {
  it: { title: "Radiotelescopio (1 m)", h1a: "Radiotelescopio", h1b: "(1 m)", intro: "Le prime registrazioni della Via Lattea con la riga dell'idrogeno a 21 cm, in drift scan: la parabola resta ferma e il cielo le passa davanti.", dishT: "Strumento usato.", dish: "Questi risultati sono stati ottenuti con una parabola offset da 1 metro di diametro, non con la parabola da 2,4 m prevista dal progetto. Il fascio è di circa 15°: le strutture più piccole di così si confondono." },
  en: { title: "Radio telescope (1 m)", h1a: "Radio telescope", h1b: "(1 m)", intro: "The first recordings of the Milky Way in the 21 cm hydrogen line, as a drift scan: the dish stays still and the sky passes in front of it.", dishT: "Instrument used.", dish: "These results were obtained with a 1 metre offset dish, not with the 2.4 m dish planned for the project. The beam is about 15°: structures smaller than that blend together." },
} as const;

export default async function Radiotelescopio({ searchParams }: { searchParams: Promise<{ cielo3d?: string; vista?: string }> }) {
  // stessa regola di accesso del resto della dashboard
  if (!(await canSeeDashboard())) redirect("/dashboard/interferenze"); // lì c'è la pagina «in costruzione»
  const { lang } = await getContent(), L = T[lang];
  const sp = await searchParams, open3d = sp.cielo3d === "1", tab = (["sky", "lv", "top", "ref"] as const).find((k) => k === sp.vista); // il pulsante della home apre subito il cielo 3D
  const [data, live] = await Promise.all([hiData(), liveState()]);
  // i profili provvisori si aggiungono solo con il puntamento già stimato, e non se la sessione è già stata validata
  if (live?.fase === "registrazione" && live.puntamento && !data.sessioni.some((x) => x.id === live.sessione)) {
    const prov = await liveSession(live.sessione);
    if (prov) data.sessioni = [...data.sessioni, { ...prov, provvisoria: true }].sort((a, b) => a.profili[0].ora.localeCompare(b.profili[0].ora));
  }
  return (
    <DashShell active="telescope">
      <div className="mt mt-page">
        <Starfield shooting={false} /><div className="nebula"><i /><i /><i /></div>
        <div className="m-wrap">
          <header className="top rise">
            <div className="m-brand">
              <div><div className="m-eyebrow">A.R.G.H. · Hydrogen line · 1420,405752 MHz</div>
                <h1>{L.h1a} <span className="grad">{L.h1b}</span></h1>
                <p className="m-sub">{L.intro}</p></div>
            </div>
            <div className="top-r">{live && <LiveCard live={live} lang={lang} />}</div>
          </header>
          <p className="hi-premise rise" role="note"><Info size={17} aria-hidden /><span><b>{L.dishT}</b> {L.dish}</span></p>
          <HiMap tab={tab} lang={lang} data={data} live={live} open3d={open3d} objects={await skyObjects()} />
        </div>
      </div>
    </DashShell>
  );
}
