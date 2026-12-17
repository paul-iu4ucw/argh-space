// Oggetti di riferimento del cielo 3D (valori predefiniti, importabili nel database da Admin › Oggetti del cielo).
// I dati sono quelli dei cataloghi più comuni, arrotondati: servono per orientarsi e per spiegare, non come misure.
// Le posizioni partono da coordinate galattiche approssimate al decimo di grado.
import { galToEq } from "./sky-coords";

/** Tipi salvabili nel database; «solar» (Sole e Luna) è calcolato dall'orologio e non sta nel database. */
export type DbSkyKind = "star" | "galaxy" | "nebula" | "radio" | "region";
export type SkyKind = DbSkyKind | "solar";
/** none: nessuna emissione utile; continuum: emissione continua a banda larga; hi: riga dell'idrogeno a 1420,405 MHz; both: entrambe. */
export type SkyRadio = "none" | "continuum" | "hi" | "both";
export const SKY_KINDS: DbSkyKind[] = ["star", "galaxy", "nebula", "radio", "region"];
export const SKY_RADIO: SkyRadio[] = ["none", "continuum", "hi", "both"];

export type SkyObj = {
  id: string; kind: SkyKind; it: string; en: string; names: string[];
  l: number; b: number; ra: number; dec: number;
  mag: number | null; absMag: number | null; distLy: number | null; sizeDeg: number | null; spec: string | null;
  radio: SkyRadio; fluxJy: number | null; descIt: string; descEn: string;
};

type Extra = { mag?: number; absMag?: number; distLy?: number; spec?: string; radio?: SkyRadio; fluxJy?: number };
const def = (slug: string, kind: DbSkyKind, it: string, en: string, names: string[], l: number, b: number, x: Extra, descIt: string, descEn: string): SkyObj => {
  const [ra, dec] = galToEq(l, b);
  return { id: slug, kind, it, en, names, l, b, ra, dec, mag: x.mag ?? null, absMag: x.absMag ?? null, distLy: x.distLy ?? null, sizeDeg: null, spec: x.spec ?? null, radio: x.radio ?? "none", fluxJy: x.fluxJy ?? null, descIt, descEn };
};

const RAW: SkyObj[] = [
  // ───── stelle ─────
  def("sirio", "star", "Sirio", "Sirius", ["α Canis Majoris", "HD 48915", "HR 2491"], 227.23, -8.89, { mag: -1.46, absMag: 1.42, distLy: 8.6, spec: "A1V" },
    "La stella più brillante del cielo notturno. Non è eccezionale in sé (più di 20 volte il Sole): brilla tanto perché è vicinissima, a 8,6 anni luce. Ha una compagna, la nana bianca Sirio B.",
    "The brightest star in the night sky. It is not exceptional in itself (more than 20 times the Sun): it looks so bright because it is very close, 8.6 light years away. It has a white dwarf companion, Sirius B."),
  def("canopo", "star", "Canopo", "Canopus", ["α Carinae", "HD 45348"], 261.21, -25.29, { mag: -0.74, absMag: -5.7, distLy: 310, spec: "A9II" },
    "Seconda stella più brillante del cielo, una supergigante molto luminosa. Si vede solo dall'emisfero sud e dalle basse latitudini nord.",
    "Second brightest star in the sky, a very luminous supergiant. Visible only from the southern hemisphere and low northern latitudes."),
  def("alfa-centauri", "star", "Alfa Centauri", "Alpha Centauri", ["Rigil Kentaurus", "α Centauri A", "HD 128620"], 315.73, -0.68, { mag: -0.27, absMag: 4.38, distLy: 4.37, spec: "G2V" },
    "Il sistema stellare più vicino al Sole: due stelle brillanti simili al Sole (A e B) e la debole Proxima. La magnitudine indicata è quella dell'insieme; quella assoluta è della sola componente A.",
    "The star system closest to the Sun: two bright Sun-like stars (A and B) and faint Proxima. The magnitude given is for the pair; the absolute one is for component A alone."),
  def("arturo", "star", "Arturo", "Arcturus", ["α Boötis", "HD 124897"], 15.14, 69.11, { mag: -0.05, absMag: -0.3, distLy: 36.7, spec: "K1.5III" },
    "Gigante arancione, la stella più brillante dell'emisfero celeste nord. Ha una velocità propria insolitamente alta rispetto alle altre stelle vicine.",
    "Orange giant, the brightest star of the northern celestial hemisphere. It has an unusually high proper motion compared with other nearby stars."),
  def("vega", "star", "Vega", "Vega", ["α Lyrae", "HD 172167"], 67.45, 19.24, { mag: 0.03, absMag: 0.58, distLy: 25, spec: "A0Va" },
    "Per decenni è stata il riferimento della scala di magnitudine (per definizione, magnitudine circa 0). È circondata da un disco di polveri.",
    "For decades it was the reference of the magnitude scale (by definition, magnitude about 0). It is surrounded by a dust disc."),
  def("capella", "star", "Capella", "Capella", ["α Aurigae", "HD 34029"], 162.59, 4.57, { mag: 0.08, absMag: -0.48, distLy: 42.9, spec: "G8III + G0III" },
    "Sistema di due giganti gialle che orbitano molto vicine; appare come un'unica stella luminosa.",
    "A system of two yellow giants orbiting very close together; it looks like a single bright star."),
  def("rigel", "star", "Rigel", "Rigel", ["β Orionis", "HD 34085"], 209.24, -25.09, { mag: 0.13, absMag: -7.84, distLy: 860, spec: "B8Ia" },
    "Supergigante blu-bianca, ai piedi di Orione: è molto lontana ma così luminosa (oltre 100.000 volte il Sole) da apparire tra le più brillanti.",
    "Blue-white supergiant at Orion's foot: far away but so luminous (over 100,000 times the Sun) that it is among the brightest."),
  def("procione", "star", "Procione", "Procyon", ["α Canis Minoris", "HD 61421"], 213.7, 13.02, { mag: 0.34, absMag: 2.66, distLy: 11.5, spec: "F5IV-V" },
    "Stella vicina, circa 7 volte più luminosa del Sole, con una compagna nana bianca.",
    "A nearby star, about 7 times brighter than the Sun, with a white dwarf companion."),
  def("betelgeuse", "star", "Betelgeuse", "Betelgeuse", ["α Orionis", "HD 39801"], 199.79, -8.96, { mag: 0.42, absMag: -5.85, distLy: 550, spec: "M1-2Ia-Iab" },
    "Supergigante rossa variabile (la magnitudine oscilla tra circa 0,0 e 1,6), destinata a finire come supernova. Ha una debole emissione radio, non rilevabile con strumenti amatoriali.",
    "Variable red supergiant (magnitude swings between about 0.0 and 1.6), destined to end as a supernova. It has weak radio emission, not detectable with amateur equipment."),
  def("achernar", "star", "Achernar", "Achernar", ["α Eridani", "HD 10144"], 290.84, -58.79, { mag: 0.46, absMag: -2.77, distLy: 139, spec: "B6Vep" },
    "Stella blu molto schiacciata dalla rotazione velocissima. Visibile dall'emisfero sud.",
    "A blue star strongly flattened by very fast rotation. Visible from the southern hemisphere."),
  def("altair", "star", "Altair", "Altair", ["α Aquilae", "HD 187642"], 47.74, -8.91, { mag: 0.76, absMag: 2.2, distLy: 16.7, spec: "A7V" },
    "Stella vicina che ruota su sé stessa in meno di 10 ore, quindi è visibilmente schiacciata. Fa parte del Triangolo Estivo con Vega e Deneb.",
    "A nearby star spinning in under 10 hours, so visibly flattened. Part of the Summer Triangle with Vega and Deneb."),
  def("aldebaran", "star", "Aldebaran", "Aldebaran", ["α Tauri", "HD 29139"], 181.03, -20.24, { mag: 0.85, absMag: -0.63, distLy: 65, spec: "K5III" },
    "Gigante arancione, l'«occhio» del Toro. Appare vicina alle Iadi ma non ne fa parte: è molto più vicina a noi.",
    "Orange giant, the «eye» of Taurus. It appears near the Hyades but is not part of them: it is much closer to us."),
  def("spica", "star", "Spica", "Spica", ["α Virginis", "HD 116658"], 316.11, 50.84, { mag: 0.97, absMag: -3.55, distLy: 250, spec: "B1III-IV + B2V" },
    "Binaria stretta di stelle blu molto calde, deformate dalle reciproche maree.",
    "A close binary of very hot blue stars, distorted by mutual tides."),
  def("antares", "star", "Antares", "Antares", ["α Scorpii", "HD 148478"], 351.95, 15.06, { mag: 1.06, absMag: -5.28, distLy: 550, spec: "M1.5Iab-Ib" },
    "Supergigante rossa, il «cuore» dello Scorpione; il nome significa «rivale di Marte» per il colore. Il suo diametro è centinaia di volte quello del Sole.",
    "Red supergiant, the «heart» of Scorpius; its name means «rival of Mars» for its colour. Its diameter is hundreds of times the Sun's."),
  def("polluce", "star", "Polluce", "Pollux", ["β Geminorum", "HD 62509"], 192.18, 23.4, { mag: 1.14, absMag: 1.08, distLy: 33.8, spec: "K0III" },
    "Gigante arancione, la più brillante dei Gemelli. Ha un pianeta confermato.",
    "Orange giant, the brightest of Gemini. It has a confirmed planet."),
  def("fomalhaut", "star", "Fomalhaut", "Fomalhaut", ["α Piscis Austrini", "HD 216956"], 20.52, -64.9, { mag: 1.16, absMag: 1.74, distLy: 25.1, spec: "A3V" },
    "Stella isolata nel cielo autunnale, circondata da un grande disco di polveri.",
    "An isolated star of the autumn sky, surrounded by a large dust disc."),
  def("deneb", "star", "Deneb", "Deneb", ["α Cygni", "HD 197345"], 84.28, 1.99, { mag: 1.25, absMag: -8.4, distLy: 2600, spec: "A2Ia" },
    "Una delle stelle più luminose che si vedano a occhio nudo: oltre 100.000 volte il Sole, ma a migliaia di anni luce (la distanza è incerta). Si trova nel Cigno, sul piano della Via Lattea.",
    "One of the most luminous stars visible to the naked eye: over 100,000 times the Sun, but thousands of light years away (the distance is uncertain). It lies in Cygnus, on the Milky Way plane."),
  def("regolo", "star", "Regolo", "Regulus", ["α Leonis", "HD 87901"], 226.43, 48.92, { mag: 1.35, absMag: -0.52, distLy: 79, spec: "B8IVn" },
    "Stella blu che ruota rapidissima (circa 16 ore). Cuore del Leone; è molto vicina all'eclittica.",
    "A blue star spinning very fast (about 16 hours). Heart of Leo; it lies very close to the ecliptic."),
  def("dubhe", "star", "Dubhe", "Dubhe", ["α Ursae Majoris", "HD 95689"], 142.89, 51.02, { mag: 1.79, absMag: -1.08, distLy: 123, spec: "K0III" },
    "Una delle due «guardiane» del Gran Carro: la linea con Merak indica la Stella Polare.",
    "One of the two «pointers» of the Big Dipper: the line with Merak points to Polaris."),
  def("polare", "star", "Stella Polare", "Polaris", ["α Ursae Minoris", "HD 8890"], 123.28, 26.46, { mag: 1.98, absMag: -3.6, distLy: 430, spec: "F7Ib" },
    "A meno di 1° dal polo nord celeste: per questo sembra ferma mentre il cielo ruota. È una cefeide, quindi la sua luminosità varia di poco.",
    "Less than 1° from the north celestial pole: that is why it seems still while the sky turns. It is a Cepheid, so its brightness varies slightly."),

  // ───── galassie ─────
  def("m31", "galaxy", "Andromeda (M31)", "Andromeda (M31)", ["NGC 224", "M31", "UGC 454"], 121.17, -21.57, { mag: 3.44, distLy: 2537000, spec: "SA(s)b", radio: "both" },
    "La grande galassia spirale più vicina alla Via Lattea. Si avvicina a noi e tra alcuni miliardi di anni le due galassie si fonderanno. Contiene molto idrogeno neutro, quindi emette nella riga a 21 cm.",
    "The large spiral galaxy closest to the Milky Way. It is approaching us and in a few billion years the two galaxies will merge. It holds a lot of neutral hydrogen, so it emits in the 21 cm line."),
  def("m33", "galaxy", "Triangolo (M33)", "Triangulum (M33)", ["NGC 598", "M33"], 133.61, -31.33, { mag: 5.72, distLy: 2730000, spec: "SA(s)cd", radio: "both" },
    "Terza galassia per dimensioni del Gruppo Locale. Molto ricca di idrogeno neutro e di regioni di formazione stellare.",
    "Third largest galaxy of the Local Group. Very rich in neutral hydrogen and star-forming regions."),
  def("lmc", "galaxy", "Grande Nube di Magellano", "Large Magellanic Cloud", ["LMC", "ESO 56-115"], 280.47, -32.89, { mag: 0.9, distLy: 160000, spec: "SB(s)m", radio: "both" },
    "Galassia satellite della Via Lattea, visibile a occhio nudo dall'emisfero sud. Ha molto idrogeno neutro, mappato in dettaglio nella riga a 21 cm.",
    "A satellite galaxy of the Milky Way, visible to the naked eye from the southern hemisphere. It holds a lot of neutral hydrogen, mapped in detail in the 21 cm line."),
  def("smc", "galaxy", "Piccola Nube di Magellano", "Small Magellanic Cloud", ["SMC", "NGC 292"], 302.81, -44.33, { mag: 2.7, distLy: 200000, spec: "SB(s)m pec", radio: "both" },
    "Galassia nana satellite della Via Lattea, legata alla Grande Nube da un ponte di idrogeno.",
    "A dwarf satellite galaxy of the Milky Way, linked to the Large Cloud by a bridge of hydrogen."),
  def("m81", "galaxy", "M81", "M81", ["NGC 3031", "M81", "Galassia di Bode"], 142.09, 40.9, { mag: 6.9, distLy: 12000000, spec: "SA(ab)", radio: "both" },
    "Galassia spirale nell'Orsa Maggiore, in interazione con la vicina M82.",
    "Spiral galaxy in Ursa Major, interacting with its neighbour M82."),
  def("m51", "galaxy", "Vortice (M51)", "Whirlpool (M51)", ["NGC 5194", "M51"], 104.85, 68.56, { mag: 8.4, distLy: 28000000, spec: "SA(s)bc pec", radio: "both" },
    "Galassia spirale con una piccola compagna (NGC 5195); i bracci a spirale sono tra i più evidenti.",
    "Spiral galaxy with a small companion (NGC 5195); its spiral arms are among the most conspicuous."),
  def("m87", "galaxy", "M87 (Vergine A)", "M87 (Virgo A)", ["NGC 4486", "M87", "Virgo A", "3C 274"], 283.78, 74.49, { mag: 8.6, distLy: 53500000, spec: "E0-1", radio: "continuum", fluxJy: 200 },
    "Galassia ellittica gigante con un buco nero supermassiccio, la cui «ombra» è stata fotografata dall'Event Horizon Telescope. Un getto relativistico la rende una forte radiosorgente (circa 200 Jy a 1,4 GHz).",
    "Giant elliptical galaxy with a supermassive black hole whose «shadow» was imaged by the Event Horizon Telescope. A relativistic jet makes it a strong radio source (about 200 Jy at 1.4 GHz)."),
  def("cen-a", "galaxy", "Centaurus A", "Centaurus A", ["NGC 5128", "Cen A", "PKS 1322-427"], 309.52, 19.42, { mag: 6.8, distLy: 13000000, spec: "S0 pec", radio: "continuum", fluxJy: 1300 },
    "La radiogalassia attiva più vicina: una galassia ellittica attraversata da una banda di polveri, con enormi lobi radio. Tra le più brillanti nel cielo radio (circa 1300 Jy a 1,4 GHz).",
    "The nearest active radio galaxy: an elliptical galaxy crossed by a dust lane, with huge radio lobes. Among the brightest in the radio sky (about 1300 Jy at 1.4 GHz)."),
  def("cyg-a", "galaxy", "Cygnus A", "Cygnus A", ["3C 405", "Cyg A"], 76.19, 5.75, { mag: 15, distLy: 760000000, spec: "radiogalassia FR II", radio: "continuum", fluxJy: 1500 },
    "Individuata nel 1946 come intensa sorgente radio e identificata nel 1951 con una galassia lontanissima. È tra le radiosorgenti più forti del cielo (circa 1500 Jy a 1,4 GHz) nonostante la distanza, ed è quasi invisibile in ottico.",
    "Found in 1946 as an intense radio source and identified in 1951 with a very distant galaxy. It is among the strongest radio sources in the sky (about 1500 Jy at 1.4 GHz) despite its distance, and almost invisible in optical."),

  // ───── nebulose e ammassi ─────
  def("m42", "nebula", "Nebulosa di Orione (M42)", "Orion Nebula (M42)", ["NGC 1976", "M42"], 209.01, -19.38, { mag: 4, distLy: 1344, spec: "regione HII", radio: "continuum" },
    "Nube di gas dove nascono nuove stelle, visibile a occhio nudo nella «spada» di Orione. Emette radiazione continua termica (free-free), anche a 1420 MHz, ma non è la riga dell'idrogeno neutro.",
    "A gas cloud where new stars are born, visible to the naked eye in Orion's «sword». It emits thermal (free-free) continuum, including at 1420 MHz, but it is not the neutral hydrogen line."),
  def("m45", "nebula", "Pleiadi (M45)", "Pleiades (M45)", ["M45", "Sette Sorelle"], 166.57, -23.52, { mag: 1.6, distLy: 444, spec: "ammasso aperto" },
    "Ammasso aperto di giovani stelle blu, avvolte da una tenue nebulosa a riflessione. Non è una radiosorgente.",
    "Open cluster of young blue stars wrapped in a faint reflection nebula. It is not a radio source."),
  def("carina", "nebula", "Nebulosa Carena", "Carina Nebula", ["NGC 3372", "Eta Carinae Nebula"], 287.6, -0.63, { mag: 1, distLy: 7500, spec: "regione HII", radio: "continuum" },
    "Una delle più grandi nebulose emissione del cielo, con Eta Carinae, una stella massiccia instabile. Visibile dall'emisfero sud.",
    "One of the largest emission nebulae in the sky, containing Eta Carinae, an unstable massive star. Visible from the southern hemisphere."),
  def("m8", "nebula", "Laguna (M8)", "Lagoon (M8)", ["NGC 6523", "M8"], 5.9, -1.2, { mag: 6, distLy: 4100, spec: "regione HII", radio: "continuum" },
    "Nebulosa a emissione nel Sagittario, vicina alla direzione del centro galattico, con un ammasso di stelle giovani.",
    "Emission nebula in Sagittarius, close to the direction of the galactic centre, with a cluster of young stars."),
  def("ngc7000", "nebula", "Nord America", "North America", ["NGC 7000", "Caldwell 20"], 85.3, -0.5, { mag: 4, distLy: 2590, spec: "regione HII", radio: "continuum" },
    "Grande nebulosa a emissione nel Cigno, dalla forma che ricorda il continente. Si trova vicino a Deneb.",
    "Large emission nebula in Cygnus, shaped like the continent. It lies near Deneb."),
  def("velo", "nebula", "Velo", "Veil", ["Cygnus Loop", "NGC 6960", "NGC 6992"], 74, -8.5, { mag: 7, distLy: 2400, spec: "resto di supernova", radio: "continuum" },
    "Filamenti di un resto di supernova esplosa circa 10.000–20.000 anni fa. Emette in radio per processo sincrotrone (non termico).",
    "Filaments of a supernova remnant that exploded 10,000–20,000 years ago. It emits in radio through the synchrotron (non-thermal) process."),
  def("m13", "nebula", "M13", "M13", ["NGC 6205", "Grande Ammasso di Ercole"], 59, 40.9, { mag: 5.8, distLy: 22200, spec: "ammasso globulare" },
    "Ammasso globulare con centinaia di migliaia di stelle, il più bello del cielo boreale. Non è una radiosorgente.",
    "Globular cluster with hundreds of thousands of stars, the finest of the northern sky. It is not a radio source."),
  def("omega-cen", "nebula", "Omega Centauri", "Omega Centauri", ["NGC 5139", "ω Centauri"], 309.1, 14.97, { mag: 3.7, distLy: 17090, spec: "ammasso globulare" },
    "Il più grande ammasso globulare della Galassia, forse il nucleo di una galassia nana inglobata. Non è una radiosorgente.",
    "The largest globular cluster of the Galaxy, perhaps the core of an absorbed dwarf galaxy. It is not a radio source."),

  // ───── radiosorgenti ─────
  def("sgr-a", "radio", "Sgr A* (centro galattico)", "Sgr A* (galactic centre)", ["Sagittarius A*", "Sgr A*"], 359.94, -0.05, { distLy: 26700, spec: "buco nero supermassiccio", radio: "continuum" },
    "Il buco nero al centro della Via Lattea (circa 4 milioni di masse solari). È circondato da un complesso di emissione radio molto più esteso e intenso.",
    "The black hole at the centre of the Milky Way (about 4 million solar masses). It is surrounded by a much larger and more intense radio-emitting complex."),
  def("cas-a", "radio", "Cassiopea A", "Cassiopeia A", ["3C 461", "Cas A"], 111.74, -2.13, { distLy: 11000, spec: "resto di supernova", radio: "continuum", fluxJy: 2000 },
    "La radiosorgente più intensa del cielo, escluso il Sole: il resto di una supernova esplosa circa 350 anni fa. Il flusso è dell'ordine di 2000 Jy a 1,4 GHz e diminuisce lentamente, perciò è un riferimento classico per calibrare i radiotelescopi.",
    "The most intense radio source in the sky apart from the Sun: the remnant of a supernova that exploded about 350 years ago. Its flux is of order 2000 Jy at 1.4 GHz and slowly declining, which makes it a classic reference for calibrating radio telescopes."),
  def("crab", "radio", "Nebulosa del Granchio", "Crab Nebula", ["M1", "NGC 1952", "Taurus A", "3C 144"], 184.56, -5.78, { mag: 8.4, distLy: 6500, spec: "resto di supernova con pulsar", radio: "continuum", fluxJy: 850 },
    "Resto della supernova osservata nel 1054, con una pulsar al centro. È una delle radiosorgenti più brillanti del cielo (circa 850 Jy a 1,4 GHz) ed è usata come calibratore.",
    "Remnant of the supernova seen in 1054, with a pulsar at its centre. It is one of the brightest radio sources in the sky (about 850 Jy at 1.4 GHz) and is used as a calibrator."),
  def("cyg-x1", "radio", "Cygnus X-1", "Cygnus X-1", ["V1357 Cyg", "HDE 226868"], 71.33, 3.07, { mag: 8.9, distLy: 7200, spec: "binaria X con buco nero", radio: "continuum", fluxJy: 0.015 },
    "Una delle prime sorgenti di raggi X in cui si è riconosciuto un buco nero. In radio è debole e variabile (circa 15 mJy): troppo per un piccolo radiotelescopio.",
    "One of the first X-ray sources recognised as a black hole. In radio it is weak and variable (about 15 mJy): too faint for a small radio telescope."),
  def("vela", "radio", "Resto di supernova Vela", "Vela supernova remnant", ["Vela SNR", "Gum 16", "PSR B0833-45"], 263.55, -2.79, { distLy: 800, spec: "resto di supernova", radio: "continuum" },
    "Resto di una supernova esplosa circa 11.000 anni fa, molto vicino e perciò esteso nel cielo; contiene la pulsar Vela. Forte emissione radio non termica.",
    "Remnant of a supernova that exploded about 11,000 years ago, very close and therefore large on the sky; it contains the Vela pulsar. Strong non-thermal radio emission."),

  // ───── regioni di interesse per la riga HI a 1420 MHz ─────
  // Distanze: quelle già usate nelle mappe di riferimento della dashboard (1 kpc ≈ 3262 anni luce).
  def("cygnus-x", "region", "Cygnus X", "Cygnus X", ["Cigno X", "Cyg X"], 79.5, 0.8, { distLy: 4600, spec: "complesso di formazione stellare", radio: "both" },
    "Uno dei complessi di formazione stellare più estesi e luminosi della Galassia, nel Cigno, quasi sul piano. Forte continuo e molta idrogeno: lo spettro HI mostra più componenti perché la linea di vista attraversa più strutture.",
    "One of the largest and brightest star-forming complexes of the Galaxy, in Cygnus, almost on the plane. Strong continuum and plenty of hydrogen: the HI spectrum shows several components because the line of sight crosses several structures."),
  def("w3", "region", "W3", "W3", ["W3 complex", "IC 1795 region"], 133.9, 1.1, { distLy: 6500, spec: "regione di formazione stellare", radio: "both" },
    "Regione di formazione stellare in Cassiopea, nel braccio di Perseo, vicina alla direzione dell'anticentro. Utile per vedere il gas del braccio più lontano.",
    "Star-forming region in Cassiopeia, in the Perseus arm, close to the anticentre direction. Useful for seeing the gas of the farther arm."),
  def("w43", "region", "W43", "W43", ["W43 complex"], 30.8, 0, { distLy: 18000, spec: "regione di formazione stellare", radio: "both" },
    "Regione di formazione stellare molto attiva nell'Aquila, dove il braccio dello Scudo-Croce incontra la barra centrale. Lungo questa linea di vista il gas ha velocità molto alte.",
    "Very active star-forming region in Aquila, where the Scutum-Centaurus arm meets the central bar. Along this line of sight the gas moves at very high velocities."),
  def("w49", "region", "W49", "W49", ["W49A", "W49 complex"], 43.2, 0, { distLy: 36000, spec: "regione di formazione stellare", radio: "both" },
    "Una delle regioni di formazione stellare più luminose della Galassia, molto lontana (circa 11 kpc). Lo spettro HI mostra gas anche a velocità elevate, perché la linea di vista attraversa gran parte della Galassia.",
    "One of the brightest star-forming regions of the Galaxy, very far away (about 11 kpc). The HI spectrum shows gas at high velocities too, because the line of sight crosses a large part of the Galaxy."),
  def("w51", "region", "W51", "W51", ["W51 complex"], 49.5, -0.4, { distLy: 17600, spec: "regione di formazione stellare e resto di supernova", radio: "both" },
    "Grande complesso di formazione stellare, con un resto di supernova e forte continuo. Una delle radiosorgenti più intense del piano galattico.",
    "Large star-forming complex with a supernova remnant and strong continuum. One of the most intense radio sources of the galactic plane."),
  def("ss433", "region", "SS 433 / W50", "SS 433 / W50", ["SS 433", "W50"], 39.7, -2.2, { distLy: 18000, spec: "microquasar in un resto di supernova", radio: "both" },
    "Microquasar al centro del resto di supernova W50, con due getti che si vedono anche in radio. Si trova poco fuori dal piano, nell'Aquila.",
    "Microquasar at the centre of the W50 supernova remnant, with two jets visible in radio too. It lies slightly off the plane, in Aquila."),
  def("anticentro", "region", "Anticentro galattico", "Galactic anticentre", ["l = 180°"], 180, 0, { spec: "direzione opposta al centro galattico", radio: "hi" },
    "La direzione opposta al centro della Galassia. Il moto di rotazione è quasi perpendicolare alla linea di vista, quindi lo spettro HI ha velocità vicine a 0 km/s e una struttura semplice: un buon riferimento per capire come si legge uno spettro.",
    "The direction opposite the Galaxy's centre. The rotation motion is almost perpendicular to the line of sight, so the HI spectrum has velocities near 0 km/s and a simple structure: a good reference for learning to read a spectrum."),
  def("polo-nord-gal", "region", "Polo nord galattico", "North galactic pole", ["NGP"], 0, 90, { spec: "perpendicolare al disco", radio: "hi" },
    "La direzione perpendicolare al disco galattico: il gas lungo la linea di vista è pochissimo, quindi l'intensità HI è la minima del cielo. Utile per stimare il fondo e il rumore.",
    "The direction perpendicular to the galactic disc: very little gas along the line of sight, so the HI intensity is the lowest in the sky. Useful for estimating the background and the noise."),
  def("polo-sud-gal", "region", "Polo sud galattico", "South galactic pole", ["SGP"], 0, -90, { spec: "perpendicolare al disco", radio: "hi" },
    "Come il polo nord galattico, dalla parte opposta: poco gas e segnale HI debole.",
    "Like the north galactic pole, on the opposite side: little gas and a weak HI signal."),
  def("ponte-magellanico", "region", "Ponte Magellanico", "Magellanic Bridge", ["Magellanic Bridge"], 291.5, -38.6, { spec: "ponte di idrogeno neutro", radio: "hi" },
    "Filamento di idrogeno neutro tra la Grande e la Piccola Nube di Magellano, visibile quasi solo nella riga a 21 cm. Posizione approssimata.",
    "Filament of neutral hydrogen between the Large and Small Magellanic Clouds, seen almost only in the 21 cm line. Approximate position."),
  def("nps", "radio", "Sperone Nord Polare (Loop I)", "North Polar Spur (Loop I)", ["NPS", "Loop I"], 28, 35, { spec: "struttura radio gigante", radio: "continuum" },
    "Un grande arco di emissione radio non termica che sale dal piano galattico, tra i tratti più brillanti del cielo a 1420 MHz fuori dal piano. L'origine è ancora discussa. Posizione indicativa del tratto più brillante. Non compare nella mappa dell'idrogeno: quella mostra la riga HI, mentre lo Sperone è un continuo, che l'analisi toglie con la linea di base.",
    "A large arc of non-thermal radio emission rising from the galactic plane, among the brightest features of the sky at 1420 MHz off the plane. Its origin is still debated. Indicative position of the brightest stretch. It does not appear in the hydrogen map: that shows the HI line, while the Spur is continuum, which the analysis removes with the baseline."),
];

/** Dimensione angolare in gradi (stime da cataloghi, arrotondate; per le emissioni estese è quella dell'emissione radio/HI quando è nota). Assente: puntiforme o direzione. */
const SIZE: Record<string, number> = {
  m31: 3, m33: 1, lmc: 10, smc: 4, m81: 0.45, m51: 0.17, m87: 0.12, "cen-a": 8, "cyg-a": 0.03,
  m42: 1.1, m45: 1.8, carina: 2, m8: 1.5, ngc7000: 2, velo: 3, m13: 0.3, "omega-cen": 0.6,
  "sgr-a": 0.1, "cas-a": 0.07, crab: 0.1, vela: 8,
  "cygnus-x": 10, w3: 1, w43: 0.5, w49: 0.5, w51: 1, ss433: 2, "ponte-magellanico": 10, nps: 30,
};
export const DEFAULT_SKY_OBJECTS: SkyObj[] = RAW.map((o) => ({ ...o, sizeDeg: SIZE[o.id] ?? null }));
