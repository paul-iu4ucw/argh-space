"use client";
// Cielo «da dentro»: si guarda la sfera celeste dal centro, in coordinate galattiche, con la mappa dell'idrogeno come sfondo.
// Proiezione stereografica (come Stellarium): trascina per girarti, Ctrl + rotella o +/− per lo zoom.
import { useEffect, useMemo, useRef, useState, type PointerEvent as RPointerEvent, type ReactNode } from "react";
import { ArrowLeft, Cloud, Crosshair, FastForward, Grid3x3, Home, Layers, MapPin, Minus, Navigation, Orbit, Pause, Play, Plus, Radio, RefreshCw, Rewind, Star, Target, Type, type LucideIcon } from "lucide-react";
import { rgb, RAD, type Grid, type MapProfile } from "./maps";

type Lang = "it" | "en";
type Kind = "star" | "galaxy" | "nebula" | "radio";
type Obj = { it: string; en: string; l: number; b: number; kind: Kind; mag?: number };

// l, b in gradi (coordinate galattiche, approssimate al decimo di grado: bastano per orientarsi)
const o = (it: string, en: string, l: number, b: number, kind: Kind, mag?: number): Obj => ({ it, en, l, b, kind, mag });
const OBJECTS: Obj[] = [
  o("Sirio", "Sirius", 227.23, -8.89, "star", -1.46), o("Canopo", "Canopus", 261.21, -25.29, "star", -0.74), o("Alfa Centauri", "Alpha Centauri", 315.73, -0.68, "star", -0.27),
  o("Arturo", "Arcturus", 15.14, 69.11, "star", -0.05), o("Vega", "Vega", 67.45, 19.24, "star", 0.03), o("Capella", "Capella", 162.59, 4.57, "star", 0.08),
  o("Rigel", "Rigel", 209.24, -25.09, "star", 0.13), o("Procione", "Procyon", 213.7, 13.02, "star", 0.34), o("Betelgeuse", "Betelgeuse", 199.79, -8.96, "star", 0.42),
  o("Achernar", "Achernar", 290.84, -58.79, "star", 0.46), o("Altair", "Altair", 47.74, -8.91, "star", 0.76), o("Aldebaran", "Aldebaran", 181.03, -20.24, "star", 0.85),
  o("Spica", "Spica", 316.11, 50.84, "star", 0.97), o("Antares", "Antares", 351.95, 15.06, "star", 1.06), o("Polluce", "Pollux", 192.18, 23.4, "star", 1.14),
  o("Fomalhaut", "Fomalhaut", 20.52, -64.9, "star", 1.16), o("Deneb", "Deneb", 84.28, 1.99, "star", 1.25), o("Regolo", "Regulus", 226.43, 48.92, "star", 1.35),
  o("Dubhe", "Dubhe", 142.89, 51.02, "star", 1.8), o("Polare", "Polaris", 123.28, 26.46, "star", 1.98),

  o("Andromeda (M31)", "Andromeda (M31)", 121.17, -21.57, "galaxy"), o("Triangolo (M33)", "Triangulum (M33)", 133.61, -31.33, "galaxy"),
  o("Grande Nube di Magellano", "Large Magellanic Cloud", 280.47, -32.89, "galaxy"), o("Piccola Nube di Magellano", "Small Magellanic Cloud", 302.81, -44.33, "galaxy"),
  o("M81", "M81", 142.09, 40.9, "galaxy"), o("Vortice (M51)", "Whirlpool (M51)", 104.85, 68.56, "galaxy"), o("M87 (Vergine A)", "M87 (Virgo A)", 283.78, 74.49, "galaxy"),
  o("Centaurus A", "Centaurus A", 309.52, 19.42, "galaxy"), o("Cygnus A", "Cygnus A", 76.19, 5.75, "galaxy"),

  o("Nebulosa di Orione (M42)", "Orion Nebula (M42)", 209.01, -19.38, "nebula"), o("Pleiadi (M45)", "Pleiades (M45)", 166.57, -23.52, "nebula"),
  o("Nebulosa Carena", "Carina Nebula", 287.6, -0.63, "nebula"), o("Laguna (M8)", "Lagoon (M8)", 5.9, -1.2, "nebula"), o("Nord America", "North America", 85.3, -0.5, "nebula"),
  o("Velo", "Veil", 74, -8.5, "nebula"), o("M13", "M13", 59.0, 40.9, "nebula"), o("Omega Centauri", "Omega Centauri", 309.1, 14.97, "nebula"),

  o("Sgr A* (centro galattico)", "Sgr A* (galactic centre)", 359.94, -0.05, "radio"), o("Cassiopea A", "Cassiopeia A", 111.74, -2.13, "radio"),
  o("Nebulosa del Granchio", "Crab Nebula", 184.56, -5.78, "radio"), o("Cygnus X-1", "Cygnus X-1", 71.33, 3.07, "radio"), o("Resto di supernova Vela", "Vela supernova remnant", 263.55, -2.79, "radio"),
];

const TXT = {
  it: {
    hint: "Trascina per girarti, + e − o Ctrl + rotella per lo zoom. Attiva «Profili» per scegliere i punti osservati.",
    back: "Torna alle mappe", hi: "Mappa dell'idrogeno", grid: "Griglia galattica", obs: "Profili cliccabili e spettro", names: "Nomi",
    star: "Stelle", galaxy: "Galassie", nebula: "Nebulose e ammassi", radio: "Radiosorgenti",
    zoomIn: "Ingrandisci", zoomOut: "Riduci", centre: "Centro galattico", spec: "Spettro", selected: "Profilo scelto", fov: "campo", alt: "Cielo in 3D visto da dentro, in coordinate galattiche",
    plane: "piano galattico", ncp: "polo nord celeste", scp: "polo sud celeste", ngp: "polo nord galattico", sgp: "polo sud galattico", unit: "K km/s", none: "non osservato",
    place: "Luogo e ora", local: "Cielo locale con orizzonte", when: "Data e ora (si può modificare)", play: "Avvia il tempo", pause: "Ferma il tempo", faster: "Più veloce", slower: "Più lento", sync: "Sincronizza con l'ora attuale", lat: "Latitudine (° N)", lon: "Longitudine (° E)", geo: "Usa la mia posizione", geoWait: "Richiesta della posizione…",
    geoNo: "Posizione non disponibile o negata: inserisci le coordinate a mano.", south: "Verso sud", zenith: "zenit", card: ["N", "E", "S", "O"], approx: "Posizioni approssimate (precisione circa mezzo grado).",
  },
  en: {
    hint: "Drag to look around, + and − or Ctrl + wheel to zoom. Turn on «Profiles» to pick the observed points.",
    back: "Back to the maps", hi: "Hydrogen map", grid: "Galactic grid", obs: "Clickable profiles and spectrum", names: "Names",
    star: "Stars", galaxy: "Galaxies", nebula: "Nebulae and clusters", radio: "Radio sources",
    zoomIn: "Zoom in", zoomOut: "Zoom out", centre: "Galactic centre", spec: "Spectrum", selected: "Selected profile", fov: "field", alt: "3D sky seen from inside, in galactic coordinates",
    plane: "galactic plane", ncp: "north celestial pole", scp: "south celestial pole", ngp: "north galactic pole", sgp: "south galactic pole", unit: "K km/s", none: "not observed",
    place: "Place and time", local: "Local sky with horizon", when: "Date and time (editable)", play: "Start time", pause: "Stop time", faster: "Faster", slower: "Slower", sync: "Sync with the current time", lat: "Latitude (° N)", lon: "Longitude (° E)", geo: "Use my location", geoWait: "Asking for your location…",
    geoNo: "Location unavailable or denied: enter the coordinates by hand.", south: "Look south", zenith: "zenith", card: ["N", "E", "S", "W"], approx: "Approximate positions (about half a degree).",
  },
} as const;

const KIND_COLOR: Record<Kind, string> = { star: "#fff6c8", galaxy: "#c9a6ff", nebula: "#ff8fb1", radio: "#5fe3ff" };
const POLES = [["ncp", 122.93, 27.13], ["scp", 303.93, -27.13], ["ngp", 0, 90], ["sgp", 0, -90]] as const;
const FOV_MIN = 8, FOV_MAX = 330;
const wrap360 = (d: number) => ((d % 360) + 360) % 360;
const wrap180 = (d: number) => ((d + 540) % 360) - 180;

type View = { l: number; b: number; fov: number };
type Place = { on: boolean; t: number; lat: number; lon: number };
type Mat = number[][];

// galattiche → equatoriali J2000 (trasposta della matrice standard equatoriali → galattiche)
const TG = [[-0.0548755604, -0.8734370902, -0.4838350155], [0.4941094279, -0.44482963, 0.7469822445], [-0.867666149, -0.1980763734, 0.4559837762]];
/** Matrice che porta un versore galattico nel sistema locale (nord, est, zenit) per un istante e un luogo. */
function horizonMatrix(ms: number, latDeg: number, lonDeg: number): Mat {
  const d = ms / 86400000 + 2440587.5 - 2451545.0;
  const th = (((280.46061837 + 360.98564736629 * d + lonDeg) % 360) + 360) % 360 * RAD, ph = latDeg * RAD;
  const c = Math.cos(th), s = Math.sin(th), sp = Math.sin(ph), cp = Math.cos(ph);
  const H = [[-sp * c, -sp * s, cp], [-s, c, 0], [cp * c, cp * s, sp]];
  const E = [0, 1, 2].map((i) => [0, 1, 2].map((j) => TG[j][i])); // eq = E · gal
  return H.map((row) => [0, 1, 2].map((j) => row[0] * E[0][j] + row[1] * E[1][j] + row[2] * E[2][j]));
}
// velocità del tempo: passi di 0,5 fino a ×8, poi di 8 in 8 fino a ×128 (e lo stesso all'indietro)
const SPEEDS = (() => { const up = [...Array.from({ length: 16 }, (_, i) => (i + 1) / 2), ...Array.from({ length: 15 }, (_, i) => 16 + i * 8)]; return [...up.map((x) => -x).reverse(), 0, ...up]; })();
const STORE = "argh-sky-place";
const loadPlace = (): { lat: number; lon: number } => {
  try { const v = JSON.parse(localStorage.getItem(STORE) ?? ""); if (Number.isFinite(v.lat) && Number.isFinite(v.lon)) return v; } catch { /* nessun luogo salvato */ }
  return { lat: 44.5, lon: 11.3 };
};
const localInput = (ms: number) => new Date(ms - new Date(ms).getTimezoneOffset() * 60000).toISOString().slice(0, 19);

export function Sky3D({ grid, profiles, selected, onSelect, lang, onClose, spectrum }: { grid: Grid; profiles: MapProfile[]; selected: MapProfile; onSelect: (k: string) => void; lang: Lang; onClose: () => void; spectrum?: ReactNode }) {
  const T = TXT[lang];
  const box = useRef<HTMLDivElement>(null), ref = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState({ w: 900, h: 600 });
  const { w: width, h: height } = size;
  const [views, setViews] = useState<{ gal: View; loc: View }>({ gal: { l: 0, b: 0, fov: 110 }, loc: { l: 180, b: 25, fov: 100 } });
  const [place, setPlace] = useState<Place>(() => ({ on: false, t: Date.now(), ...loadPlace() }));
  const [draft, setDraft] = useState(() => { const q = loadPlace(); return { lat: String(q.lat), lon: String(q.lon) }; });
  const [panel, setPanel] = useState(false), [geoMsg, setGeoMsg] = useState("");
  const mode = place.on ? "loc" : "gal", view = views[mode];
  const setView = (f: View | ((v: View) => View)) => setViews((vs) => ({ ...vs, [mode]: typeof f === "function" ? f(vs[mode]) : f }));
  const rot = useMemo(() => (place.on ? horizonMatrix(place.t, place.lat, place.lon) : null), [place.on, place.t, place.lat, place.lon]);
  // orologio del cielo: parte dall'ora attuale; velocità da −8 a +8 (passo 0,5), pausa, e «sync» per tornare al tempo reale
  const [clock, setClock] = useState({ speed: 1, playing: true });
  const anchor = useRef({ sim: Date.now(), real: Date.now() });
  const timeNow = () => anchor.current.sim + (Date.now() - anchor.current.real) * clock.speed;
  const reanchor = (sim: number) => { anchor.current = { sim, real: Date.now() }; };
  const changeClock = (patch: Partial<typeof clock>) => { const t = clock.playing ? timeNow() : place.t; reanchor(t); setPlace((q) => ({ ...q, t })); setClock((c) => ({ ...c, ...patch })); };
  const sync = () => { const t = Date.now(); reanchor(t); setPlace((q) => ({ ...q, t })); setClock({ speed: 1, playing: true }); };
  useEffect(() => {
    if (!place.on || !clock.playing) return;
    const step = () => setPlace((q) => ({ ...q, t: anchor.current.sim + (Date.now() - anchor.current.real) * clock.speed }));
    step();
    const id = setInterval(step, 1000);
    return () => clearInterval(id);
  }, [place.on, clock.playing, clock.speed]);
  const speedText = `×${String(clock.speed).replace(".", lang === "it" ? "," : ".")}`;
  const [info, setInfo] = useState("");
  const [on, setOn] = useState({ hi: true, grid: true, obs: false, names: true, star: true, galaxy: true, nebula: true, radio: true });
  const drag = useRef<{ x: number; y: number; view: View; moved: boolean } | null>(null);
  const pts = useRef(new Map<number, [number, number]>()), pinch = useRef<{ d: number; fov: number } | null>(null);

  useEffect(() => {
    const el = box.current; if (!el) return;
    const ro = new ResizeObserver(() => setSize({ w: Math.max(280, el.clientWidth), h: Math.max(240, el.clientHeight) }));
    ro.observe(el); return () => ro.disconnect();
  }, []);
  // pagina a tutto schermo: Esc chiude e la pagina sotto non scorre
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); else if (e.key === "+" || e.key === "=") wheel.current(1 / 1.2); else if (e.key === "-") wheel.current(1.2); };
    window.addEventListener("keydown", key);
    const prev = document.body.style.overflow; document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", key); document.body.style.overflow = prev; };
  }, [onClose]);

  // proiezione stereografica centrata su (l0, b0); verso destra la longitudine diminuisce, come guardando il cielo da dentro
  const geom = useMemo(() => {
    const k = width / 2 / (2 * Math.tan((view.fov * RAD) / 4)); // pixel per unità di r = 2·tan(c/2)
    return { k, sb0: Math.sin(view.b * RAD), cb0: Math.cos(view.b * RAD), l0: view.l * RAD };
  }, [view, width]);

  // coordinate nel sistema mostrato: galattiche, oppure locali (longitudine = 360° − azimut, così l'azimut cresce verso destra)
  const toFrame = (l: number, b: number): [number, number] => {
    if (!rot) return [l, b];
    const g = [Math.cos(b * RAD) * Math.cos(l * RAD), Math.cos(b * RAD) * Math.sin(l * RAD), Math.sin(b * RAD)];
    const d = (r: number[]) => r[0] * g[0] + r[1] * g[1] + r[2] * g[2];
    return [wrap360(-Math.atan2(d(rot[1]), d(rot[0])) / RAD), Math.asin(Math.max(-1, Math.min(1, d(rot[2])))) / RAD];
  };
  const fromFrame = (lon: number, lat: number): [number, number] => {
    if (!rot) return [lon, lat];
    const az = -lon * RAD, al = lat * RAD, h = [Math.cos(al) * Math.cos(az), Math.cos(al) * Math.sin(az), Math.sin(al)];
    const g = [0, 1, 2].map((j) => rot[0][j] * h[0] + rot[1][j] * h[1] + rot[2][j] * h[2]);
    return [wrap360(Math.atan2(g[1], g[0]) / RAD), Math.asin(Math.max(-1, Math.min(1, g[2]))) / RAD];
  };
  const project = (l: number, b: number) => { const [a, c] = toFrame(l, b); return projectF(a, c); };
  const unproject = (px: number, py: number) => { const [a, c] = unprojectF(px, py); return fromFrame(a, c); };

  const projectF = (l: number, b: number): [number, number] | null => {
    const { k, sb0, cb0, l0 } = geom;
    const dl = (l0 - l * RAD), sb = Math.sin(b * RAD), cb = Math.cos(b * RAD); // dl > 0: a destra
    const cosc = sb0 * sb + cb0 * cb * Math.cos(dl);
    if (cosc < -0.998) return null;
    const kk = 2 / (1 + cosc);
    return [width / 2 + k * kk * cb * Math.sin(dl), height / 2 - k * kk * (cb0 * sb - sb0 * cb * Math.cos(dl))];
  };
  const unprojectF = (px: number, py: number): [number, number] => {
    const { k, sb0, cb0, l0 } = geom;
    const x = (px - width / 2) / k, y = -(py - height / 2) / k, r = Math.hypot(x, y), c = 2 * Math.atan(r / 2);
    if (r < 1e-9) return [wrap360(l0 / RAD), view.b];
    const sc = Math.sin(c), cc = Math.cos(c);
    const b = Math.asin(Math.max(-1, Math.min(1, cc * sb0 + (y * sc * cb0) / r)));
    const dl = Math.atan2(x * sc, r * cb0 * cc - y * sb0 * sc);
    return [wrap360((l0 - dl) / RAD), b / RAD];
  };

  // valore della mappa (interpolazione bilineare; le celle senza dato non contano)
  const value = (l: number, b: number) => {
    const gx = (-wrap180(l) - grid.x0) / grid.dx - 0.5, gy = (b - grid.y0) / grid.dy - 0.5;
    const i0 = Math.floor(gx), j0 = Math.floor(gy), fx = gx - i0, fy = gy - j0;
    let s = 0, w = 0;
    for (let dj = 0; dj < 2; dj++) for (let di = 0; di < 2; di++) {
      const j = j0 + dj; if (j < 0 || j >= grid.ny) continue;
      const i = ((i0 + di) % grid.nx + grid.nx) % grid.nx;
      const v = grid.v[j * grid.nx + i]; if (Number.isNaN(v)) continue;
      const ww = (di ? fx : 1 - fx) * (dj ? fy : 1 - fy);
      s += v * ww; w += ww;
    }
    return w > 0 ? [s / w, Math.min(1, w * 1.6)] as const : null;
  };

  // texture della mappa (0,5° per cella, colori già calcolati): si prepara una volta sola quando cambia la griglia
  const TW = 720, TH = 360;
  const tex = useMemo(() => {
    const d = new Uint8ClampedArray(TW * TH * 4);
    const lut = Array.from({ length: 256 }, (_, i) => rgb(i / 255));
    for (let j = 0; j < TH; j++) for (let i = 0; i < TW; i++) {
      const sv = value(-(-180 + (i + 0.5) / 2), -90 + (j + 0.5) / 2); if (!sv) continue;
      const c = lut[Math.max(0, Math.min(255, Math.round((sv[0] / grid.max) * 255)))], k = (j * TW + i) * 4;
      d[k] = c[0]; d[k + 1] = c[1]; d[k + 2] = c[2]; d[k + 3] = sv[1] * 0.92 * 255;
    }
    return d;
  }, [grid]); // eslint-disable-line react-hooks/exhaustive-deps

  // sfondo + mappa: costoso, quindi si rifà solo se cambiano vista, istante, dimensioni o la mappa (non per un semplice passaggio del mouse)
  const bg = useRef<{ key: string; rot: Mat | null; tex: Uint8ClampedArray | null; cv: HTMLCanvasElement | null; w: number; h: number }>({ key: "", rot: null, tex: null, cv: null, w: 0, h: 0 });
  useEffect(() => {
    const cv = ref.current, ctx = cv?.getContext("2d"); if (!cv || !ctx) return;
    const dpr = window.devicePixelRatio || 1;
    cv.width = width * dpr; cv.height = height * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const q = width < 600 ? 4 : 3; // la mappa si calcola a bassa risoluzione e poi si ingrandisce (morbida): il trascinamento resta fluido
    const key = `${width}x${height}|${view.l}|${view.b}|${view.fov}|${on.hi}`;
    const c = bg.current;
    if (c.key !== key || c.rot !== rot || c.tex !== tex || !c.cv) {
      const sw = Math.ceil(width / q), sh = Math.ceil(height / q);
      const bf = c.cv ?? document.createElement("canvas"); bf.width = sw; bf.height = sh;
      const bctx = bf.getContext("2d")!, img = bctx.createImageData(sw, sh), px = img.data;
      for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) {
        const [fa, fb] = unprojectF(x * q + q / 2, y * q + q / 2), [l, b] = rot ? fromFrame(fa, fb) : [fa, fb], o4 = (y * sw + x) * 4;
        const glow = Math.max(0, 1 - Math.abs(b) / 25); // chiarore tenue lungo il piano
        let r = 8 + 10 * glow, g = 10 + 10 * glow, bl = 24 + 18 * glow;
        if (on.hi) {
          const k = (Math.min(TH - 1, Math.floor((b + 90) * 2)) * TW + Math.min(TW - 1, Math.floor((180 - wrap180(l)) * 2))) * 4, a = tex[k + 3] / 255;
          if (a > 0) { r += (tex[k] - r) * a; g += (tex[k + 1] - g) * a; bl += (tex[k + 2] - bl) * a; }
        }
        if (rot && fb < 0) { r = r * 0.2 + 16; g = g * 0.2 + 13; bl = bl * 0.2 + 10; } // sotto l'orizzonte
        px[o4] = r; px[o4 + 1] = g; px[o4 + 2] = bl; px[o4 + 3] = 255;
      }
      bctx.putImageData(img, 0, 0);
      bg.current = { key, rot, tex, cv: bf, w: sw * q, h: sh * q };
    }
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "medium";
    ctx.drawImage(bg.current.cv!, 0, 0, bg.current.w, bg.current.h);

    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, width, height); ctx.clip();
    const line = (pts: (readonly [number, number] | null)[]) => {
      ctx.beginPath(); let pen = false, prev: readonly [number, number] | null = null;
      for (const p of pts) {
        if (!p || (prev && Math.hypot(p[0] - prev[0], p[1] - prev[1]) > width)) { pen = false; prev = p; continue; }
        if (pen) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]);
        pen = true; prev = p;
      }
      ctx.stroke();
    };
    const label = (text: string, x: number, y: number, fill: string, align: CanvasTextAlign = "left") => {
      ctx.font = "11px system-ui"; ctx.textAlign = align; ctx.lineWidth = 3; ctx.strokeStyle = "rgba(0,0,0,.85)"; ctx.strokeText(text, x, y); ctx.fillStyle = fill; ctx.fillText(text, x, y);
    };
    const inside = (p: readonly [number, number] | null): p is readonly [number, number] => !!p && p[0] > -30 && p[0] < width + 30 && p[1] > -30 && p[1] < height + 30;

    if (on.grid) {
      ctx.lineWidth = 1;
      for (let l = 0; l < 360; l += 30) { ctx.strokeStyle = "rgba(255,255,255,.14)"; line(Array.from({ length: 181 }, (_, i) => project(l, -90 + i))); }
      for (let b = -60; b <= 60; b += 30) { ctx.strokeStyle = b === 0 ? "rgba(255,255,255,.55)" : "rgba(255,255,255,.14)"; ctx.setLineDash(b === 0 ? [3, 5] : []); line(Array.from({ length: 361 }, (_, i) => project(i, b))); ctx.setLineDash([]); }
      ctx.font = "10px system-ui";
      for (let l = 0; l < 360; l += 30) { const p = project(l, 0); if (inside(p)) label(`l ${l}°`, p[0] + 3, p[1] - 4, "rgba(255,255,255,.65)"); }
      const cl = fromFrame(view.l, view.b)[0];
      for (const [, l, b] of [[0, cl, 30], [0, cl, -30]] as const) { const p = project(l, b); if (inside(p)) label(`b ${b > 0 ? "+" : ""}${b}°`, p[0] + 3, p[1] - 4, "rgba(255,255,255,.65)"); }
      for (const [k, l, b] of POLES) { const p = project(l, b); if (inside(p)) { ctx.strokeStyle = "rgba(255,255,255,.7)"; ctx.beginPath(); ctx.moveTo(p[0] - 5, p[1]); ctx.lineTo(p[0] + 5, p[1]); ctx.moveTo(p[0], p[1] - 5); ctx.lineTo(p[0], p[1] + 5); ctx.stroke(); if (on.names) label(T[k], p[0] + 7, p[1] + 4, "rgba(255,255,255,.8)"); } }
    }

    if (on.obs) {
      for (const q of profiles) {
        const p = project(q.l, q.b); if (!inside(p)) continue;
        ctx.beginPath(); ctx.arc(p[0], p[1], 2.4, 0, 7);
        if (q.ok) { ctx.fillStyle = "#fff"; ctx.fill(); ctx.strokeStyle = "#000"; } else ctx.strokeStyle = "#fff";
        ctx.lineWidth = 1; ctx.stroke();
      }
      // impronta del fascio: cerchio sulla sfera, distorto dalla proiezione
      const rho = (selected.fascio / 2) * RAD, b0 = selected.b * RAD;
      ctx.strokeStyle = "#29e6ff"; ctx.lineWidth = 1.8; ctx.setLineDash([5, 4]);
      line(Array.from({ length: 121 }, (_, i) => {
        const th = (i / 120) * 2 * Math.PI;
        const sb = Math.max(-1, Math.min(1, Math.sin(b0) * Math.cos(rho) + Math.cos(b0) * Math.sin(rho) * Math.cos(th)));
        const dl = Math.atan2(Math.sin(th) * Math.sin(rho) * Math.cos(b0), Math.cos(rho) - Math.sin(b0) * sb) / RAD;
        return project(selected.l + dl, Math.asin(sb) / RAD);
      }));
      ctx.setLineDash([]);
      const c = project(selected.l, selected.b);
      if (inside(c)) { ctx.fillStyle = "#29e6ff"; ctx.beginPath(); ctx.arc(c[0], c[1], 4.5, 0, 7); ctx.fill(); }
    }

    for (const ob of OBJECTS) {
      if (!on[ob.kind]) continue;
      const p = project(ob.l, ob.b); if (!inside(p)) continue;
      const col = KIND_COLOR[ob.kind];
      ctx.globalAlpha = rot && toFrame(ob.l, ob.b)[1] < 0 ? 0.35 : 1;
      ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineWidth = 1.3;
      ctx.beginPath();
      if (ob.kind === "star") { ctx.arc(p[0], p[1], Math.max(1.6, 4.2 - (ob.mag ?? 1) * 1.1), 0, 7); ctx.fill(); }
      else if (ob.kind === "galaxy") { ctx.ellipse(p[0], p[1], 7, 3.4, -0.5, 0, 7); ctx.stroke(); }
      else if (ob.kind === "nebula") { ctx.setLineDash([2, 2]); ctx.arc(p[0], p[1], 5.5, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
      else { ctx.moveTo(p[0], p[1] - 6); ctx.lineTo(p[0] + 6, p[1]); ctx.lineTo(p[0], p[1] + 6); ctx.lineTo(p[0] - 6, p[1]); ctx.closePath(); ctx.stroke(); }
      if (on.names) label(ob[lang], p[0] + 9, p[1] + 4, col);
    }
    ctx.globalAlpha = 1;

    if (rot) {
      // orizzonte, punti cardinali e zenit
      ctx.strokeStyle = "rgba(255,196,120,.95)"; ctx.lineWidth = 2; line(Array.from({ length: 361 }, (_, i) => projectF(i, 0)));
      for (let az = 0; az < 360; az += 30) {
        const q = projectF(wrap360(360 - az), 0); if (!inside(q)) continue;
        if (az % 90 === 0) { ctx.font = "bold 15px system-ui"; label(T.card[az / 90], q[0], q[1] - 8, "#ffc478", "center"); ctx.font = "11px system-ui"; }
        else label(`${az}°`, q[0], q[1] + 14, "rgba(255,196,120,.8)", "center");
      }
      const z = projectF(0, 90);
      if (inside(z)) { ctx.strokeStyle = "rgba(255,196,120,.9)"; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.arc(z[0], z[1], 5, 0, 7); ctx.moveTo(z[0] - 9, z[1]); ctx.lineTo(z[0] + 9, z[1]); ctx.moveTo(z[0], z[1] - 9); ctx.lineTo(z[0], z[1] + 9); ctx.stroke(); label(T.zenith, z[0] + 10, z[1] - 6, "#ffc478"); }
    }
    ctx.restore();

    // bussola: dove guarda il centro
    label(`${rot ? `az ${wrap360(360 - view.l).toFixed(0)}° · alt ${view.b.toFixed(0)}°` : `l ${view.l.toFixed(0)}° · b ${view.b.toFixed(0)}°`} · ${T.fov} ${view.fov.toFixed(0)}°`, 8, height - 78, "rgba(255,255,255,.8)");
  }, [width, height, view, rot, on, selected, profiles, grid, lang, tex, place.on]); // eslint-disable-line react-hooks/exhaustive-deps

  const clamp = (v: View): View => ({ l: wrap360(v.l), b: Math.max(-90, Math.min(90, v.b)), fov: Math.max(FOV_MIN, Math.min(FOV_MAX, v.fov)) });
  const zoom = (f: number) => setView((v) => clamp({ ...v, fov: v.fov * f }));
  const wheel = useRef(zoom);
  useEffect(() => { wheel.current = zoom; });
  useEffect(() => {
    const cv = ref.current; if (!cv) return;
    const handler = (e: WheelEvent) => { e.preventDefault(); wheel.current(e.deltaY > 0 ? 1.12 : 1 / 1.12); };
    cv.addEventListener("wheel", handler, { passive: false });
    return () => cv.removeEventListener("wheel", handler);
  }, []);

  const local = (e: RPointerEvent) => { const r = e.currentTarget.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] as const; };
  const nearestObj = (l: number, b: number) => {
    let best: Obj | null = null, bd = 3 * (view.fov / 110) + 1.5;
    for (const ob of OBJECTS) { if (!on[ob.kind]) continue; const d = Math.acos(Math.max(-1, Math.min(1, Math.sin(b * RAD) * Math.sin(ob.b * RAD) + Math.cos(b * RAD) * Math.cos(ob.b * RAD) * Math.cos((l - ob.l) * RAD)))) / RAD; if (d < bd) { bd = d; best = ob; } }
    return best;
  };
  const move = (e: RPointerEvent<HTMLCanvasElement>) => {
    const [px, py] = local(e), d = drag.current;
    if (d) {
      const deg = 1 / geom.k / RAD; // gradi per pixel al centro della vista
      if (Math.abs(px - d.x) + Math.abs(py - d.y) > 4) d.moved = true;
      if (d.moved) setView(clamp({ ...d.view, l: d.view.l + (px - d.x) * deg, b: d.view.b + (py - d.y) * deg }));
    }
    const [fa, fb] = unprojectF(px, py), [l, b] = fromFrame(fa, fb), s = value(l, b), ob = nearestObj(l, b);
    setInfo(`${rot ? `az ${wrap360(360 - fa).toFixed(1)}° · alt ${fb.toFixed(1)}° · ` : ""}l ${l.toFixed(1)}° · b ${b.toFixed(1)}° · ${s ? `${s[0].toFixed(0)} ${T.unit}` : T.none}${ob ? ` · ${ob[lang]}` : ""}`);
  };
  const pick = (px: number, py: number) => {
    if (!on.obs) return;
    const [l, b] = unproject(px, py);
    let best: MapProfile | null = null, bd = Infinity;
    for (const p of profiles) { const dd = Math.acos(Math.max(-1, Math.min(1, Math.sin(b * RAD) * Math.sin(p.b * RAD) + Math.cos(b * RAD) * Math.cos(p.b * RAD) * Math.cos((l - p.l) * RAD)))) / RAD; if (dd < bd) { bd = dd; best = p; } }
    if (best && bd < 15) onSelect(best.key);
  };

  const savePlace = (lat: number, lon: number) => { try { localStorage.setItem(STORE, JSON.stringify({ lat, lon })); } catch { /* facoltativo */ } };
  const edit = (key: "lat" | "lon", text: string) => {
    setDraft((d) => ({ ...d, [key]: text }));
    const v = parseFloat(text.replace(",", "."));
    if (Number.isFinite(v) && Math.abs(v) <= (key === "lat" ? 90 : 180)) { setPlace((q) => ({ ...q, [key]: v })); savePlace(key === "lat" ? v : place.lat, key === "lon" ? v : place.lon); }
  };
  const locate = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) { setGeoMsg(T.geoNo); return; }
    setGeoMsg(T.geoWait);
    navigator.geolocation.getCurrentPosition((r) => {
      const lat = +r.coords.latitude.toFixed(4), lon = +r.coords.longitude.toFixed(4);
      setPlace((q) => ({ ...q, lat, lon, on: true })); setDraft({ lat: String(lat), lon: String(lon) }); savePlace(lat, lon); setGeoMsg("");
    }, () => setGeoMsg(T.geoNo), { timeout: 10000 });
  };
  // all'apertura chiede la posizione: se concessa, il cielo diventa quello locale; se negata, resta la vista galattica
  const asked = useRef(false);
  useEffect(() => { if (asked.current) return; asked.current = true; locate(); }); // eslint-disable-line react-hooks/exhaustive-deps
  const toggles: { k: keyof typeof on; icon: LucideIcon }[] = [
    { k: "hi", icon: Layers }, { k: "grid", icon: Grid3x3 }, { k: "obs", icon: Target }, { k: "star", icon: Star },
    { k: "galaxy", icon: Orbit }, { k: "nebula", icon: Cloud }, { k: "radio", icon: Radio }, { k: "names", icon: Type },
  ];
  return (
    <div className="sky3d-full" ref={box} role="dialog" aria-modal="true" aria-label={T.alt}>
      <canvas ref={ref} role="img" aria-label={T.alt} style={{ width, height, cursor: "grab" }}
        onPointerDown={(e) => {
          setPanel(false); // toccare o trascinare il cielo chiude i pannelli aperti (lo spettro resta)
          const [x, y] = local(e); pts.current.set(e.pointerId, [x, y]); e.currentTarget.setPointerCapture(e.pointerId);
          if (pts.current.size === 2) { const [a, b] = [...pts.current.values()]; pinch.current = { d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, fov: view.fov }; drag.current = null; }
          else drag.current = { x, y, view, moved: false };
        }}
        onPointerMove={(e) => {
          if (pts.current.has(e.pointerId)) pts.current.set(e.pointerId, [...local(e)]);
          if (pinch.current && pts.current.size >= 2) { const [a, b] = [...pts.current.values()]; const d = Math.hypot(a[0] - b[0], a[1] - b[1]); setView((v) => clamp({ ...v, fov: pinch.current!.fov * (pinch.current!.d / (d || 1)) })); return; }
          move(e);
        }}
        onPointerUp={(e) => { pts.current.delete(e.pointerId); if (pinch.current) { if (pts.current.size < 2) pinch.current = null; drag.current = null; return; } const d = drag.current; drag.current = null; if (d && !d.moved) pick(...local(e)); }}
        onPointerCancel={(e) => { pts.current.delete(e.pointerId); pinch.current = null; drag.current = null; }} />
      <div className="sky3d-top">
        <button type="button" className="sky3d-back" onClick={onClose} title={T.back} aria-label={T.back}><ArrowLeft size={20} /></button>
        <p aria-live="polite">{info || T.hint}</p>
      </div>
      {on.obs && spectrum && (
        <figure className="sky3d-spec">
          <figcaption>{T.spec} · l {selected.l.toFixed(0)}° b {selected.b.toFixed(0)}°{selected.ok ? "" : " ⚠"}</figcaption>
          {spectrum}
        </figure>
      )}
      {panel && (
        <div className="sky3d-place" role="group" aria-label={T.place}>
          <label className="chk"><input type="checkbox" checked={place.on} onChange={(e) => setPlace((q) => ({ ...q, on: e.target.checked }))} /> {T.local}</label>
          <div className="row">
            <label>{T.lat}<input inputMode="decimal" value={draft.lat} onChange={(e) => edit("lat", e.target.value)} /></label>
            <label>{T.lon}<input inputMode="decimal" value={draft.lon} onChange={(e) => edit("lon", e.target.value)} /></label>
          </div>
          <button type="button" className="btn small" onClick={locate}><Navigation size={14} aria-hidden /> {T.geo}</button>
          {geoMsg && <p role="status">{geoMsg}</p>}
          <small>{T.approx}</small>
        </div>
      )}
      {place.on && (
        <div className="sky3d-time" role="group" aria-label={T.when}>
          <input type="datetime-local" step="1" aria-label={T.when} title={T.when} value={localInput(place.t)}
            onFocus={() => { if (clock.playing) changeClock({ playing: false }); }}
            onChange={(e) => { const d = new Date(e.target.value); if (!Number.isNaN(+d)) { reanchor(+d); setPlace((q) => ({ ...q, t: +d })); } }} />
          <button type="button" title={T.slower} aria-label={T.slower} disabled={SPEEDS.indexOf(clock.speed) <= 0} onClick={() => changeClock({ speed: SPEEDS[Math.max(0, SPEEDS.indexOf(clock.speed) - 1)] })}><Rewind size={17} /></button>
          <button type="button" title={clock.playing ? T.pause : T.play} aria-label={clock.playing ? T.pause : T.play} onClick={() => changeClock({ playing: !clock.playing })}>{clock.playing ? <Pause size={17} /> : <Play size={17} />}</button>
          <button type="button" title={T.faster} aria-label={T.faster} disabled={SPEEDS.indexOf(clock.speed) >= SPEEDS.length - 1} onClick={() => changeClock({ speed: SPEEDS[Math.min(SPEEDS.length - 1, SPEEDS.indexOf(clock.speed) + 1)] })}><FastForward size={17} /></button>
          <b aria-live="polite">{clock.playing ? speedText : "⏸"}</b>
          <button type="button" title={T.sync} aria-label={T.sync} onClick={sync}><RefreshCw size={16} /></button>
        </div>
      )}
      <nav className="sky3d-bar" aria-label={T.alt}>
        {toggles.map(({ k, icon: Icon }) => (
          <button key={k} type="button" aria-pressed={on[k]} className={on[k] ? "on" : ""} title={T[k]} aria-label={T[k]} onClick={() => setOn({ ...on, [k]: !on[k] })}>
            <Icon size={19} style={k in KIND_COLOR ? { color: KIND_COLOR[k as Kind] } : undefined} /><span>{T[k]}</span>
          </button>
        ))}
        <button type="button" aria-pressed={place.on} aria-expanded={panel} className={place.on ? "on" : ""} title={T.place} aria-label={T.place} onClick={() => setPanel(!panel)}><MapPin size={19} /><span>{T.place}</span></button>
        <i />
        <button type="button" title={place.on ? T.south : T.centre} aria-label={place.on ? T.south : T.centre} onClick={() => setView(place.on ? { l: 180, b: 25, fov: 100 } : { l: 0, b: 0, fov: 110 })}><Home size={19} /><span>{place.on ? T.south : T.centre}</span></button>
        <button type="button" title={T.selected} aria-label={T.selected} onClick={() => setView((v) => { const [a, c] = toFrame(selected.l, selected.b); return { ...v, l: a, b: c }; })}><Crosshair size={19} /><span>{T.selected}</span></button>
        <button type="button" title={T.zoomIn} aria-label={T.zoomIn} onClick={() => zoom(1 / 1.35)}><Plus size={19} /></button>
        <button type="button" title={T.zoomOut} aria-label={T.zoomOut} onClick={() => zoom(1.35)}><Minus size={19} /></button>
      </nav>
    </div>
  );
}
