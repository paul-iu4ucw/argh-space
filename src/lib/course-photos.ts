// Immagini a lato delle slide, da Wikimedia Commons (file in public/foto-percorso).
// La chiave è "argomento:livello:titolo della slide": se dall'admin si cambia il titolo, l'immagine non compare più.
export type Photo = { src: string; alt: string; caption: string; credit: string; page: string; wide?: boolean };

const commons = (name: string) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(name.replaceAll(" ", "_"))}`;
const photo = (file: string, caption: string, credit: string, original: string, alt = caption): Photo =>
  ({ src: `/foto-percorso/${file}`, alt, caption, credit, page: commons(original) });

const PHOTOS: Record<string, Photo> = {
  "introduzione-radioastronomia:1:Ascoltare il cielo":
    photo("vla.jpg", "Le antenne del Very Large Array, negli Stati Uniti", "The Modern Polymath, CC BY-SA 4.0", "VLA Antennas.jpg"),
  "introduzione-radioastronomia:1:Due modi di guardare":
    photo("sardinia.jpg", "Il Sardinia Radio Telescope, 64 metri", "Mike Peel (www.mikepeel.net), CC BY-SA 4.0", "At Sardinia 2025 010 - Sardinia Radio Telescope.jpg"),
  "introduzione-radioastronomia:1:Il primo che sentì la Via Lattea":
    photo("jansky.jpg", "Ricostruzione dell'antenna girevole di Jansky, a Green Bank", "Jarek Tuszyński, CC BY-SA 3.0", "Green Banks - Jansky Antena.jpg"),
  "introduzione-radioastronomia:1:Una scoperta di una studentessa":
    photo("bell-burnell.jpg", "Jocelyn Bell Burnell nel 1967", "Roger W Haworth, CC BY-SA 2.0", "Susan Jocelyn Bell (Burnell), 1967.jpg"),
  "introduzione-radioastronomia:1:La foto di un buco nero":
    photo("buco-nero-m87.jpg", "Il buco nero di M87 (immagine del 2019)", "Event Horizon Telescope, CC BY 4.0", "Black hole - Messier 87 crop max res.jpg"),
  "introduzione-radioastronomia:2:Che cos'è la radioastronomia":
    photo("vla.jpg", "Le antenne del Very Large Array, negli Stati Uniti", "The Modern Polymath, CC BY-SA 4.0", "VLA Antennas.jpg"),
  "introduzione-radioastronomia:2:Telescopio e radiotelescopio":
    photo("sardinia.jpg", "Il Sardinia Radio Telescope, 64 metri", "Mike Peel (www.mikepeel.net), CC BY-SA 4.0", "At Sardinia 2025 010 - Sardinia Radio Telescope.jpg"),
  "introduzione-radioastronomia:2:Le origini":
    photo("reber.gif", "La parabola di Grote Reber a Wheaton", "Grote Reber, pubblico dominio", "Grote Antenna Wheaton.gif"),
  "introduzione-radioastronomia:2:Le grandi scoperte":
    photo("antenna-holmdel.jpg", "L'antenna a tromba di Holmdel, usata da Penzias e Wilson", "NASA, pubblico dominio", "Horn Antenna-in Holmdel, New Jersey - restoration1.jpg"),
  "introduzione-radioastronomia:2:Scoperte recenti":
    photo("buco-nero-m87.jpg", "Il buco nero di M87 (immagine del 2019)", "Event Horizon Telescope, CC BY 4.0", "Black hole - Messier 87 crop max res.jpg"),
  "introduzione-radioastronomia:3:La finestra radio":
    photo("vla.jpg", "Le antenne del Very Large Array, negli Stati Uniti", "The Modern Polymath, CC BY-SA 4.0", "VLA Antennas.jpg"),
  "introduzione-radioastronomia:3:Ottico e radio a confronto":
    photo("sardinia.jpg", "Il Sardinia Radio Telescope, 64 metri", "Mike Peel (www.mikepeel.net), CC BY-SA 4.0", "At Sardinia 2025 010 - Sardinia Radio Telescope.jpg"),
  "introduzione-radioastronomia:3:Dalle origini agli anni Quaranta":
    photo("jansky.jpg", "Ricostruzione dell'antenna girevole di Jansky, a Green Bank", "Jarek Tuszyński, CC BY-SA 3.0", "Green Banks - Jansky Antena.jpg"),
  "introduzione-radioastronomia:3:L'età delle scoperte":
    photo("bell-burnell.jpg", "Jocelyn Bell Burnell nel 1967", "Roger W Haworth, CC BY-SA 2.0", "Susan Jocelyn Bell (Burnell), 1967.jpg"),
  "introduzione-radioastronomia:3:Frontiere attuali":
    photo("buco-nero-m87.jpg", "Il buco nero di M87 (immagine del 2019)", "Event Horizon Telescope, CC BY 4.0", "Black hole - Messier 87 crop max res.jpg"),
  "introduzione-radioastronomia:4:Che cosa si misura":
    photo("vla.jpg", "Le antenne del Very Large Array, negli Stati Uniti", "The Modern Polymath, CC BY-SA 4.0", "VLA Antennas.jpg"),
  "introduzione-radioastronomia:4:Ottico e radio a confronto":
    photo("sardinia.jpg", "Il Sardinia Radio Telescope, 64 metri", "Mike Peel (www.mikepeel.net), CC BY-SA 4.0", "At Sardinia 2025 010 - Sardinia Radio Telescope.jpg"),
  "introduzione-radioastronomia:4:Nascita della disciplina":
    photo("reber.gif", "La parabola di Grote Reber a Wheaton", "Grote Reber, pubblico dominio", "Grote Antenna Wheaton.gif"),
  "introduzione-radioastronomia:4:Risultati fondamentali":
    photo("antenna-holmdel.jpg", "L'antenna a tromba di Holmdel, usata da Penzias e Wilson", "NASA, pubblico dominio", "Horn Antenna-in Holmdel, New Jersey - restoration1.jpg"),
  "introduzione-radioastronomia:4:Frontiere attuali":
    photo("buco-nero-m87.jpg", "Il buco nero di M87 (immagine del 2019)", "Event Horizon Telescope, CC BY 4.0", "Black hole - Messier 87 crop max res.jpg"),
  "onde-elettromagnetiche:1:Che cos'è un'onda?":
    photo("stagno.jpg", "Cerchi che si allargano sull'acqua", "Amos777eligius, CC BY 4.0", "Water drop ripple.jpg"),
  "onde-elettromagnetiche:1:La luce è un'onda":
    photo("sole.jpg", "Il Sole fotografato in luce ultravioletta", "NASA/SDO, CC BY 4.0", "Full disk of the Sun (eso1703e-comparisona).jpg"),
  "onde-elettromagnetiche:1:Tante onde della stessa famiglia":
    photo("radiografia.jpg", "Una delle prime radiografie: una mano con un anello (Röntgen)", "Wilhelm Röntgen, pubblico dominio", "First medical X-ray by Wilhelm Röntgen of his wife Anna Bertha Ludwig's hand - 18951222.jpg"),
  "onde-elettromagnetiche:1:Lunghe o corte":
    photo("antenne.jpg", "Antenne di forme diverse", "Michael Coghlan, CC BY-SA 2.0", "Antenna Shapes (5971977677).jpg"),
  "onde-elettromagnetiche:1:Velocissime":
    photo("terra-dalla-luna.jpg", "La Terra vista dalla Luna (Apollo 8)", "NASA/Bill Anders, pubblico dominio", "NASA-Apollo8-Dec24-Earthrise.jpg"),
  "onde-elettromagnetiche:2:Oscillazioni che viaggiano":
    photo("onde-mare.jpg", "Onde del mare: hanno bisogno di un mezzo, l'acqua", "Radomianin, CC BY-SA 4.0", "Seal Rocks, Ocean Beach, San Francisco.jpg"),
  "onde-elettromagnetiche:2:Le parole per descriverla":
    photo("onda-sinusoide.png", "Ampiezza (A) e lunghezza d'onda (λ)", "Badseed e altri, CC BY-SA 3.0", "Sine wave amplitude wavelength.svg"),
  "onde-elettromagnetiche:2:La relazione da ricordare":
    photo("antenna-radio.jpg", "Tralicci con antenne radio", "Hallettx, CC BY-SA 4.0", "Radio Antennas West Peak Hanging Hills CT.jpg"),
  "onde-elettromagnetiche:2:Una sola famiglia":
    { ...photo("spettro.png", "Lo spettro elettromagnetico (scritte in inglese)", "Inductiveload e NASA, CC BY-SA 3.0", "EM Spectrum Properties edit.svg"), wide: true },
  "onde-elettromagnetiche:2:Come si producono e si ricevono":
    photo("hertz.jpg", "Heinrich Hertz (1857-1894), che produsse e rivelò le onde radio", "Robert Krewaldt, pubblico dominio", "HEINRICH HERTZ.JPG"),
  "onde-elettromagnetiche:3:Campi che si sostengono a vicenda":
    photo("maxwell.jpg", "James Clerk Maxwell (1831-1879)", "Pubblico dominio", "James-clerk-maxwell3.jpg"),
  "onde-elettromagnetiche:3:Frequenza, lunghezza d'onda, energia":
    photo("planck.jpg", "Max Planck (1858-1947), da cui la costante h", "Pubblico dominio", "Max Planck (1858-1947).jpg"),
  "onde-elettromagnetiche:3:Polarizzazione":
    photo("polarizzazione.png", "Polarizzazione circolare e le sue componenti", "Dave3457, pubblico dominio", "Circular.Polarization.Circularly.Polarized.Light With.Components Right.Handed.svg"),
  "onde-elettromagnetiche:3:Intensità e distanza":
    photo("inverso-quadrato.png", "Legge dell'inverso del quadrato", "Borb, CC BY-SA 3.0", "Inverse square law.svg"),
  "onde-elettromagnetiche:3:Decibel":
    photo("bell.jpg", "Alexander Graham Bell, da cui il nome del decibel", "Moffett Studio, pubblico dominio", "Alexander Graham Bell.jpg"),
  "onde-elettromagnetiche:4:Equazione d'onda":
    photo("maxwell.jpg", "James Clerk Maxwell (1831-1879)", "Pubblico dominio", "James-clerk-maxwell3.jpg"),
  "onde-elettromagnetiche:4:Energia e flusso":
    photo("poynting.jpg", "John Henry Poynting (1852-1914)", "Lafayette, pubblico dominio", "J.H. Poynting \"Professor of Physics in the Univ. of Birmingham\", bust portrait, facing left LCCN2006684402.jpg"),
  "onde-elettromagnetiche:4:Polarizzazione e Stokes":
    photo("stokes.jpg", "George Gabriel Stokes (1819-1903)", "Smithsonian Institution, nessuna restrizione nota", "Portrait of George Gabriel Stokes (1819-1903), Physicist and Mathematician (2551115803).jpg"),
  "onde-elettromagnetiche:4:Brillanza e Rayleigh-Jeans":
    photo("rayleigh.jpg", "John William Strutt, Lord Rayleigh (1842-1919)", "Wellcome Collection, CC BY 4.0", "John William Strutt, Lord Rayleigh. Photograph by Elliott & F Wellcome V0027060.jpg"),
  "onde-elettromagnetiche:4:Propagazione nel plasma":
    photo("faraday.jpg", "Michael Faraday (1791-1867)", "Thomas Phillips, pubblico dominio", "M Faraday Th Phillips oil 1842.jpg"),
};

export const slidePhoto = (topic: string, level: number, title: string): Photo | undefined => PHOTOS[`${topic}:${level}:${title.trim()}`];
