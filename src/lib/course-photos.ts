// Immagini a lato delle slide, da Wikimedia Commons (file in public/foto-percorso).
// La chiave è "argomento:livello:titolo della slide": se dall'admin si cambia il titolo, l'immagine non compare più.
export type Photo = { src: string; alt: string; caption: string; credit: string; page?: string; wide?: boolean };

const commons = (name: string) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(name.replaceAll(" ", "_"))}`;
const photo = (file: string, caption: string, credit: string, original: string, alt = caption): Photo =>
  ({ src: `/foto-percorso/${file}`, alt, caption, credit, page: commons(original) });

// immagini riusate in più slide degli altri argomenti
const LIB: Record<string, Photo> = {
  "allocazioni": { ...photo("allocazioni.png", "Come sono assegnate le frequenze negli Stati Uniti", "Dipartimento del Commercio USA, pubblico dominio", "United States Frequency Allocations Chart 2003 - The Radio Spectrum.png"), wide: true },
  "alma": photo("alma.jpg", "Le antenne dell'interferometro ALMA", "ESO/B. Tafreshi, CC BY 4.0", "ALMA antennas on Chajnantor.jpg"),
  "antenna-holmdel": photo("antenna-holmdel.jpg", "L'antenna a tromba di Holmdel", "NASA, pubblico dominio", "Horn Antenna-in Holmdel, New Jersey - restoration1.jpg"),
  "antenna-uhf": photo("antenna-uhf.jpg", "Un'antenna su un palo", "F1jmm, Public domain", "Antenna UHF 01.JPG"),
  "antenne": photo("antenne.jpg", "Antenne di forme diverse", "Michael Coghlan, CC BY-SA 2.0", "Antenna Shapes (5971977677).jpg"),
  "atmosfera": photo("atmosfera.jpg", "L'atmosfera terrestre vista dallo spazio, con la Luna", "NASA, pubblico dominio", "ISS-51 Moon, Earth's limb and the thin blue atmosphere.jpg"),
  "aurora": photo("aurora.jpg", "Un'aurora vista dalla Stazione Spaziale: avviene nella ionosfera", "NASA, pubblico dominio", "Aurora Australis From ISS.JPG"),
  "campionamento": { ...photo("campionamento.png", "Campionamento di un segnale (scritte in inglese)", "Jan Hcn, CC BY-SA 4.0", "Vz Signal sampling 2026.svg"), wide: true },
  "catena-ricezione": { ...photo("catena-ricezione.png", "Schema a blocchi di un ricevitore (scritte in inglese)", "Chetvorno, CC0", "Superheterodyne receiver block diagram 2.svg"), wide: true },
  "circuito": photo("circuito.jpg", "Un circuito elettronico di amplificazione", "Mister rf, CC BY-SA 4.0", "LH0021CK 1.0 Amp power operational amplifier mounted on a printed circuit board 02.jpg"),
  "coordinate-galattiche": photo("coordinate-galattiche.jpg", "Le coordinate galattiche l e b", "Brews ohare, CC BY-SA 3.0", "Galactic coordinates.JPG"),
  "curva-rotazione": photo("curva-rotazione.png", "Curve di rotazione (scritte in inglese)", "Brews ohare e altri, CC BY-SA 4.0", "Rotation curve (Milky Way).svg"),
  "cygnus-a": photo("cygnus-a.jpg", "La radiogalassia Cygnus A: in rosso l'emissione radio", "NASA e NRAO, pubblico dominio", "Cygnus A composite.jpg"),
  "doppler": { ...photo("doppler.png", "Effetto Doppler: onde compresse davanti, allungate dietro", "Tkarcher e Tatoute, CC BY-SA 3.0", "Doppler effect diagrammatic.svg"), wide: true },
  "feed-lnb": photo("feed-lnb.jpg", "Un illuminatore con il suo amplificatore", "Chetvorno, pubblico dominio", "Hughes Direcway LNB.jpg"),
  "finestre-atmosfera": { ...photo("finestre-atmosfera.png", "Quali onde attraversano l'atmosfera (scritte in inglese)", "NASA e Mysid, pubblico dominio", "Atmospheric electromagnetic opacity.svg"), wide: true },
  "fondo-cosmico": { ...photo("fondo-cosmico.jpg", "La mappa del fondo cosmico a microonde (Planck)", "ESA e Planck Collaboration, CC BY 4.0", "Cosmic Microwave Background (CMB).jpeg"), wide: true },
  "giove": photo("giove.jpg", "Il pianeta Giove", "NASA, pubblico dominio", "Full Disk of Jupiter.jpg"),
  "jansky": photo("jansky.jpg", "Ricostruzione dell'antenna girevole di Jansky, a Green Bank", "Jarek Tuszyński, CC BY-SA 3.0", "Green Banks - Jansky Antena.jpg"),
  "lobi": photo("lobi.jpg", "Lobo principale e lobi laterali (scritte in inglese)", "Mr. PIM, CC BY-SA 3.0", "Typical Antenna Pattern.jpg"),
  "microonde": photo("microonde.jpg", "Un forno a microonde", "Sonny doe, CC BY-SA 4.0", "Kitchen island embedded microwave.jpg"),
  "nebulosa-granchio": photo("nebulosa-granchio.jpg", "La nebulosa del Granchio, resto di una supernova", "NASA, ESA, J. Hester e A. Loll, pubblico dominio", "Crab Nebula.jpg"),
  "nebulosa-orione": photo("nebulosa-orione.jpg", "La nebulosa di Orione, una nube di gas", "NASA, ESA, M. Robberto, pubblico dominio", "Orion Nebula - Hubble 2006 mosaic.jpg"),
  "onda-sinusoide": photo("onda-sinusoide.png", "Ampiezza (A) e lunghezza d'onda (λ)", "Badseed e altri, CC BY-SA 3.0", "Sine wave amplitude wavelength.svg"),
  "parabola-fuoco": { src: "/foto-percorso/parabola-fuoco.svg", alt: "La parabola concentra le onde nel fuoco", caption: "La parabola concentra le onde nel fuoco", credit: "Disegno A.R.G.H.", wide: true },
  "pulsar": photo("pulsar.png", "Schema di una pulsar: asse di rotazione e fasci", "HeNRyKus, pubblico dominio", "Pulsar schematic transparent.svg"),
  "radio-tralicci": photo("antenna-radio.jpg", "Tralicci con antenne radio", "Hallettx, CC BY-SA 4.0", "Radio Antennas West Peak Hanging Hills CT.jpg"),
  "radiografia": photo("radiografia.jpg", "Una delle prime radiografie: una mano con un anello (Röntgen)", "Wilhelm Röntgen, pubblico dominio", "First medical X-ray by Wilhelm Röntgen of his wife Anna Bertha Ludwig's hand - 18951222.jpg"),
  "reber": photo("reber.gif", "La parabola di Grote Reber a Wheaton", "Grote Reber, pubblico dominio", "Grote Antenna Wheaton.gif"),
  "ripetitore": photo("ripetitore.jpg", "Un traliccio per la telefonia in un paese", "Kevin Kandlbinder, CC BY 4.0", "Cell Tower in Stykkishólmur.jpg"),
  "sardinia": photo("sardinia.jpg", "Il Sardinia Radio Telescope, 64 metri", "Mike Peel (www.mikepeel.net), CC BY-SA 4.0", "At Sardinia 2025 010 - Sardinia Radio Telescope.jpg"),
  "satellite-gps": photo("satellite-gps.jpg", "Un satellite GPS (disegno)", "NASA, pubblico dominio", "GPS Satellite NASA art-iif.jpg"),
  "sdr": photo("sdr.jpg", "Una chiavetta radio definita dal software (SDR)", "Dsimic, CC BY-SA 4.0", "DVB-T USB dongle with RTL2832U and R820T.jpg"),
  "sole": photo("sole.jpg", "Il Sole fotografato in luce ultravioletta", "NASA/SDO, CC BY 4.0", "Full disk of the Sun (eso1703e-comparisona).jpg"),
  "spettro": { ...photo("spettro.png", "Lo spettro elettromagnetico (scritte in inglese)", "Inductiveload e NASA, CC BY-SA 3.0", "EM Spectrum Properties edit.svg"), wide: true },
  "spettrogramma": photo("spettrogramma.png", "Segnali radio visti nel tempo e in frequenza", "Konung yaropolk, CC0", "SDRpp FM subcarriers.png"),
  "spin-flip": photo("spin-flip.png", "Il ribaltamento dello spin nell'atomo di idrogeno", "Tiltec, pubblico dominio", "Hydrogen-SpinFlip.svg"),
  "via-lattea-cielo": { ...photo("via-lattea-cielo.jpg", "La Via Lattea sopra l'osservatorio di Paranal", "ESO/H.H. Heyer, CC BY 4.0", "360-degree Panorama of the Southern Sky.jpg"), wide: true },
  "via-lattea-mappa": photo("via-lattea-mappa.jpg", "La Via Lattea vista dall'alto (ricostruzione artistica)", "NASA/JPL-Caltech/R. Hurt, pubblico dominio", "236084main MilkyWay-full-annotated.jpg"),
  "vla": photo("vla.jpg", "Le antenne del Very Large Array, negli Stati Uniti", "The Modern Polymath, CC BY-SA 4.0", "VLA Antennas.jpg"),
  "zona-silenzio": photo("zona-silenzio.jpg", "Zona protetta attorno ai radiotelescopi di Green Bank", "Z22, CC BY-SA 4.0", "Warning signs at NRAO zone 1 entrance.jpg"),
};

const PHOTOS: Record<string, Photo> = {
  "spettro-e-finestra-radio:1:La grande tastiera delle onde": LIB["spettro"],
  "spettro-e-finestra-radio:1:L'aria fa da scudo": LIB["atmosfera"],
  "spettro-e-finestra-radio:1:Due finestre sul cielo": LIB["finestre-atmosfera"],
  "spettro-e-finestra-radio:1:Giorno, notte, nuvole": LIB["sardinia"],
  "spettro-e-finestra-radio:1:Quello che resta fuori": LIB["radiografia"],
  "spettro-e-finestra-radio:2:Le regioni dello spettro": LIB["spettro"],
  "spettro-e-finestra-radio:2:L'atmosfera come filtro": LIB["atmosfera"],
  "spettro-e-finestra-radio:2:La finestra radio": LIB["finestre-atmosfera"],
  "spettro-e-finestra-radio:2:I due confini": LIB["aurora"],
  "spettro-e-finestra-radio:2:Perché guardare in più finestre": LIB["via-lattea-cielo"],
  "spettro-e-finestra-radio:3:Spettro e meccanismi": LIB["sole"],
  "spettro-e-finestra-radio:3:Trasparenza atmosferica": LIB["finestre-atmosfera"],
  "spettro-e-finestra-radio:3:La ionosfera": LIB["aurora"],
  "spettro-e-finestra-radio:3:Le bande radio": LIB["radio-tralicci"],
  "spettro-e-finestra-radio:3:Lo spettro è una risorsa regolata": LIB["allocazioni"],
  "spettro-e-finestra-radio:4:Opacità e trasferimento radiativo": LIB["atmosfera"],
  "spettro-e-finestra-radio:4:Tipping": LIB["sardinia"],
  "spettro-e-finestra-radio:4:Il fondo del cielo": LIB["fondo-cosmico"],
  "spettro-e-finestra-radio:4:Ionosfera e scintillazione": LIB["aurora"],
  "spettro-e-finestra-radio:4:Allocazioni": LIB["allocazioni"],
  "sorgenti-radio:1:Un cielo pieno di segnali": LIB["via-lattea-cielo"],
  "sorgenti-radio:1:Il Sole": LIB["sole"],
  "sorgenti-radio:1:Nubi e resti di stelle": LIB["nebulosa-granchio"],
  "sorgenti-radio:1:Le pulsar": LIB["pulsar"],
  "sorgenti-radio:1:Galassie lontane": LIB["cygnus-a"],
  "sorgenti-radio:2:La scoperta": LIB["jansky"],
  "sorgenti-radio:2:Sole e pianeti": LIB["giove"],
  "sorgenti-radio:2:Gas caldo e gas freddo": LIB["nebulosa-orione"],
  "sorgenti-radio:2:Resti di supernova e pulsar": LIB["nebulosa-granchio"],
  "sorgenti-radio:2:Radiogalassie e quasar": LIB["cygnus-a"],
  "sorgenti-radio:3:Emissione termica": LIB["nebulosa-orione"],
  "sorgenti-radio:3:Sincrotrone": LIB["nebulosa-granchio"],
  "sorgenti-radio:3:Righe spettrali": LIB["spin-flip"],
  "sorgenti-radio:3:Oggetti compatti": LIB["pulsar"],
  "sorgenti-radio:3:Il fondo cosmico": LIB["fondo-cosmico"],
  "sorgenti-radio:4:Free-free e profondità ottica": LIB["nebulosa-orione"],
  "sorgenti-radio:4:Spettro di sincrotrone": LIB["nebulosa-granchio"],
  "sorgenti-radio:4:Pulsar come orologi": LIB["pulsar"],
  "sorgenti-radio:4:Getti relativistici": LIB["cygnus-a"],
  "sorgenti-radio:4:Stimare i parametri": LIB["vla"],
  "idrogeno-21-cm:1:Il cielo parla anche al buio": LIB["via-lattea-cielo"],
  "idrogeno-21-cm:1:L'idrogeno, il mattone più comune": LIB["nebulosa-orione"],
  "idrogeno-21-cm:1:Un segnale lungo come una mano": LIB["spin-flip"],
  "idrogeno-21-cm:1:La grande orecchia: il radiotelescopio": LIB["sardinia"],
  "idrogeno-21-cm:1:La mappa della nostra galassia": LIB["via-lattea-mappa"],
  "idrogeno-21-cm:2:Onde radio e frequenza": LIB["onda-sinusoide"],
  "idrogeno-21-cm:2:L'atomo di idrogeno": LIB["spin-flip"],
  "idrogeno-21-cm:2:La riga dei 21 centimetri": LIB["spin-flip"],
  "idrogeno-21-cm:2:Avvicinarsi o allontanarsi: l'effetto Doppler": LIB["doppler"],
  "idrogeno-21-cm:2:Disegnare la Via Lattea": LIB["via-lattea-mappa"],
  "idrogeno-21-cm:3:Dalla struttura iperfine al fotone": LIB["spin-flip"],
  "idrogeno-21-cm:3:Una transizione rarissima che si vede benissimo": LIB["via-lattea-cielo"],
  "idrogeno-21-cm:3:Doppler e velocità": LIB["doppler"],
  "idrogeno-21-cm:3:Leggere uno spettro": LIB["spettrogramma"],
  "idrogeno-21-cm:3:La curva di rotazione": LIB["curva-rotazione"],
  "idrogeno-21-cm:4:La transizione iperfine": LIB["spin-flip"],
  "idrogeno-21-cm:4:Temperatura di spin e trasporto radiativo": LIB["nebulosa-orione"],
  "idrogeno-21-cm:4:Densità di colonna": LIB["via-lattea-cielo"],
  "idrogeno-21-cm:4:Cinematica galattica": LIB["coordinate-galattiche"],
  "idrogeno-21-cm:4:Misurare davvero": LIB["sardinia"],
  "antenne-e-parabole:1:Che cos'è un'antenna": LIB["antenne"],
  "antenne-e-parabole:1:La parabola": LIB["parabola-fuoco"],
  "antenne-e-parabole:1:Più grande è meglio": LIB["sardinia"],
  "antenne-e-parabole:1:Puntare il cielo": LIB["vla"],
  "antenne-e-parabole:1:La nostra parabola": LIB["reber"],
  "antenne-e-parabole:2:Dal dipolo alla parabola": LIB["antenna-uhf"],
  "antenne-e-parabole:2:Riflettore e feed": LIB["feed-lnb"],
  "antenne-e-parabole:2:Guadagno": LIB["parabola-fuoco"],
  "antenne-e-parabole:2:Il fascio": LIB["lobi"],
  "antenne-e-parabole:2:La montatura": LIB["sardinia"],
  "antenne-e-parabole:3:Area efficace": LIB["sardinia"],
  "antenne-e-parabole:3:Guadagno e risoluzione": LIB["lobi"],
  "antenne-e-parabole:3:Fuoco e rapporto f/D": LIB["parabola-fuoco"],
  "antenne-e-parabole:3:Illuminazione e spillover": LIB["feed-lnb"],
  "antenne-e-parabole:3:Lobi e adattamento": LIB["lobi"],
  "antenne-e-parabole:4:Teorema d'antenna": LIB["antenna-holmdel"],
  "antenne-e-parabole:4:Sensibilità": LIB["vla"],
  "antenne-e-parabole:4:Superficie: formula di Ruze": LIB["sardinia"],
  "antenne-e-parabole:4:Fourier e campionamento": LIB["campionamento"],
  "antenne-e-parabole:4:Interferometria": LIB["alma"],
  "ricevitore-e-sdr:1:Un sussurro dal cielo": LIB["sardinia"],
  "ricevitore-e-sdr:1:L'amplificatore": LIB["circuito"],
  "ricevitore-e-sdr:1:Il filtro": LIB["catena-ricezione"],
  "ricevitore-e-sdr:1:La radio nel computer": LIB["sdr"],
  "ricevitore-e-sdr:1:Tante misure insieme": LIB["spettrogramma"],
  "ricevitore-e-sdr:2:La catena di ricezione": LIB["catena-ricezione"],
  "ricevitore-e-sdr:2:LNA e bias-tee": LIB["feed-lnb"],
  "ricevitore-e-sdr:2:Filtri": LIB["circuito"],
  "ricevitore-e-sdr:2:Digitalizzare": LIB["sdr"],
  "ricevitore-e-sdr:2:Dallo scorrere del tempo alle frequenze": LIB["spettrogramma"],
  "ricevitore-e-sdr:3:Cifra di rumore": LIB["circuito"],
  "ricevitore-e-sdr:3:Chi comanda è il primo stadio": LIB["catena-ricezione"],
  "ricevitore-e-sdr:3:Campionamento IQ e Nyquist": LIB["campionamento"],
  "ricevitore-e-sdr:3:FFT e risoluzione": LIB["spettrogramma"],
  "ricevitore-e-sdr:3:Integrazione": LIB["spettrogramma"],
  "ricevitore-e-sdr:4:Equazione del radiometro": LIB["antenna-holmdel"],
  "ricevitore-e-sdr:4:Calibrazione con fattore Y": LIB["feed-lnb"],
  "ricevitore-e-sdr:4:Linearità": LIB["circuito"],
  "ricevitore-e-sdr:4:Conversione e quantizzazione": LIB["campionamento"],
  "ricevitore-e-sdr:4:Banchi di filtri": LIB["spettrogramma"],
  "interferenze:1:Che cos'è un'interferenza": LIB["spettrogramma"],
  "interferenze:1:Chi fa rumore": LIB["ripetitore"],
  "interferenze:1:Una zona protetta": LIB["zona-silenzio"],
  "interferenze:1:La sentinella": LIB["sardinia"],
  "interferenze:1:Cosa puoi fare tu": LIB["microonde"],
  "interferenze:2:RFI": LIB["spettrogramma"],
  "interferenze:2:Da dove arrivano": LIB["satellite-gps"],
  "interferenze:2:La banda protetta": LIB["zona-silenzio"],
  "interferenze:2:Sentinel 1420": LIB["sdr"],
  "interferenze:2:Come difendersi": LIB["ripetitore"],
  "interferenze:3:Perché sono così dannose": LIB["zona-silenzio"],
  "interferenze:3:Meccanismi": LIB["microonde"],
  "interferenze:3:I vicini di casa": LIB["ripetitore"],
  "interferenze:3:Come misura Sentinel": LIB["sdr"],
  "interferenze:3:Prove diagnostiche": LIB["spettrogramma"],
  "interferenze:4:Soglie di protezione": LIB["zona-silenzio"],
  "interferenze:4:Rilevamento robusto": LIB["spettrogramma"],
  "interferenze:4:Occupazione e statistica": LIB["radio-tralicci"],
  "interferenze:4:Limiti di una stazione amatoriale": LIB["antenne"],
  "interferenze:4:Mitigazione": LIB["satellite-gps"],
  "via-lattea:1:La nostra casa nello spazio": LIB["via-lattea-cielo"],
  "via-lattea:1:Una grande girandola": LIB["via-lattea-mappa"],
  "via-lattea:1:Dove siamo noi": LIB["via-lattea-mappa"],
  "via-lattea:1:Tutto gira": LIB["curva-rotazione"],
  "via-lattea:1:Cosa vedremo": LIB["sardinia"],
  "via-lattea:2:Com'è fatta": LIB["via-lattea-mappa"],
  "via-lattea:2:La nostra posizione": LIB["coordinate-galattiche"],
  "via-lattea:2:La mappa dell'idrogeno": LIB["spin-flip"],
  "via-lattea:2:Coordinate galattiche": LIB["coordinate-galattiche"],
  "via-lattea:2:Dall'Emilia-Romagna": LIB["sardinia"],
  "via-lattea:3:Struttura": LIB["via-lattea-mappa"],
  "via-lattea:3:Velocità radiali": LIB["doppler"],
  "via-lattea:3:I quadranti": LIB["coordinate-galattiche"],
  "via-lattea:3:La curva di rotazione": LIB["curva-rotazione"],
  "via-lattea:3:Programma per 2,4 metri": LIB["sardinia"],
  "via-lattea:4:Cinematica circolare": LIB["coordinate-galattiche"],
  "via-lattea:4:Costanti di Oort": LIB["curva-rotazione"],
  "via-lattea:4:Scostamenti": LIB["via-lattea-mappa"],
  "via-lattea:4:Estrarre la velocità terminale": LIB["spettrogramma"],
  "via-lattea:4:Confronto con le survey": LIB["via-lattea-cielo"],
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
