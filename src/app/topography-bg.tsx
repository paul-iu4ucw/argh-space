"use client";
import dynamic from "next/dynamic";
import { useEffect, useState, type ComponentType } from "react";

// Caricato solo nel browser: non rallenta il primo disegno della pagina. Colore: l'accento del tema (--acc, in esadecimale).
const Topography = dynamic(() => import("./topography"), { ssr: false }) as unknown as ComponentType<Record<string, unknown>>;

export function TopographyBg() {
  const [color, setColor] = useState<string>();
  useEffect(() => { setColor(getComputedStyle(document.documentElement).getPropertyValue("--acc").trim()); }, []);
  if (!color) return <div className="topo-bg" aria-hidden />;
  return (
    <div className="topo-bg" aria-hidden>
      <Topography color={color} lineCount={22} lineWidth={1.2} elevation={1} foreground={0.2} tilt={32} speed={0.25} direction="forward" glow={0.6} depthOfField={0.4} fog={0.35} hoverEffect="lift" clickEffect="pulse" opacity={0.85} dpr={1.5} />
    </div>
  );
}
