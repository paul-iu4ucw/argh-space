// Argomento di apertura: che cos'è la radioastronomia, storia, scoperte, telescopi e radiotelescopi.
import type { Levels } from "../course-content";

const content: Levels = {
  1: {
    slides: [
      ["Ascoltare il cielo", "<p>Le stelle e le galassie non mandano solo luce. Mandano anche <strong>onde radio</strong>, che i nostri occhi non vedono.</p><p>La <strong>radioastronomia</strong> è la scienza che studia il cielo raccogliendo queste onde.</p>"],
      ["Due modi di guardare", "<p>Il <strong>telescopio</strong> raccoglie la luce con lenti o specchi.</p><p>Il <strong>radiotelescopio</strong> raccoglie le onde radio, spesso con una grande <strong>parabola</strong> di metallo. Può lavorare anche di giorno e, per molte onde, anche con le nuvole.</p>"],
      ["Il primo che sentì la Via Lattea", "<p>Circa 90 anni fa <strong>Karl Jansky</strong> cercava i disturbi che rovinavano le telefonate via radio.</p><p>Con una grande antenna che girava scoprì un fruscio che arrivava dal centro della nostra galassia, la <strong>Via Lattea</strong>.</p>"],
      ["Una scoperta di una studentessa", "<p>Nel 1967 una giovane ricercatrice, <strong>Jocelyn Bell Burnell</strong>, notò un segnale che si ripeteva come un battito regolare.</p><p>Era una <strong>pulsar</strong>: una stella piccolissima e pesantissima che gira e “lampeggia” nelle onde radio.</p>"],
      ["La foto di un buco nero", "<p>Nel 2019 tanti radiotelescopi in diverse parti del mondo hanno lavorato insieme e hanno mostrato la prima immagine di un <strong>buco nero</strong>.</p><p>Si vede un anello luminoso con un'ombra scura al centro.</p>"],
    ],
    questions: [
      ["Che cosa studia la radioastronomia?", "Il cielo attraverso le onde radio", "Le canzoni trasmesse alla radio", "Solo il tempo che farà", "I pesci del mare", "Raccoglie le onde radio che arrivano dallo spazio."],
      ["I nostri occhi vedono le onde radio?", "No", "Sì, sempre", "Sì, ma solo di notte", "Sì, con gli occhiali", "Per questo servono strumenti adatti."],
      ["Che cosa raccoglie un radiotelescopio?", "Onde radio", "Acqua piovana", "Sassi lunari", "Solo luce colorata", "Le onde radio arrivano da stelle, nubi di gas e galassie."],
      ["Che forma ha spesso un radiotelescopio?", "Una grande parabola", "Un cubo di vetro", "Una torre di libri", "Una ruota di bicicletta", "La parabola concentra le onde in un punto."],
      ["Un radiotelescopio può lavorare di giorno?", "Sì", "No, mai", "Solo a mezzanotte", "Solo d'estate", "Le onde radio arrivano anche mentre c'è il Sole."],
      ["Che cosa usa un telescopio normale per raccogliere la luce?", "Lenti o specchi", "Microfoni", "Calamite", "Secchi", "La luce viene concentrata da lenti o specchi."],
      ["Chi scoprì le onde radio provenienti dalla Via Lattea?", "Karl Jansky", "Cristoforo Colombo", "Leonardo da Vinci", "Neil Armstrong", "Se ne accorse cercando i disturbi alle comunicazioni."],
      ["Da dove arrivava il fruscio scoperto da Jansky?", "Dal centro della Via Lattea", "Dal fondo del mare", "Da un forno", "Da un vulcano", "Il centro della galassia emette forti onde radio."],
      ["Chi notò per prima il segnale di una pulsar?", "Jocelyn Bell Burnell", "Marie Curie", "Rita Levi-Montalcini", "Ada Lovelace", "Era il 1967 e studiava per diventare ricercatrice."],
      ["Com'è il segnale di una pulsar?", "Si ripete in modo regolare", "È una canzone", "Si sente una volta sola", "È silenzioso", "La stella gira e il segnale torna a ogni giro."],
      ["Che cosa mostrava la storica immagine presentata dagli astronomi nel 2019?", "Un buco nero", "Un nuovo continente", "Una cometa di ghiaccio", "Un arcobaleno", "Un anello luminoso con al centro un'ombra."],
      ["Come fu realizzata la storica immagine presentata dagli astronomi nel 2019?", "Con tanti radiotelescopi insieme", "Con una macchina fotografica a mano", "Con un microscopio", "Con un solo binocolo", "Collegandoli si ottiene uno strumento grandissimo."],
    ],
  },
  2: {
    slides: [
      ["Che cos'è la radioastronomia", "<p>La <strong>radioastronomia</strong> studia l'universo raccogliendo le <strong>onde radio</strong> emesse da oggetti celesti: il Sole, i pianeti, le nubi di gas, i resti di stelle esplose, le galassie.</p><p>Non è “ascoltare” suoni: nello spazio il suono non viaggia. Si misurano onde elettromagnetiche e si trasformano in numeri, grafici e immagini.</p>"],
      ["Telescopio e radiotelescopio", "<ul><li><strong>Che cosa raccolgono:</strong> il telescopio ottico la luce visibile, il radiotelescopio le onde radio.</li><li><strong>Come:</strong> con lenti o specchi il primo; con antenne e parabole il secondo.</li><li><strong>Quando:</strong> l'ottico lavora di notte e col cielo sereno; il radio anche di giorno e, per molte frequenze, con le nuvole.</li><li><strong>Dimensioni:</strong> le onde radio sono lunghe, quindi per vedere i dettagli servono parabole molto grandi.</li></ul>"],
      ["Le origini", "<p>Nel 1933 <strong>Karl Jansky</strong> annunciò di aver ricevuto onde radio dal centro della <strong>Via Lattea</strong>: stava studiando i disturbi alle comunicazioni.</p><p>Nel 1937 <strong>Grote Reber</strong>, un radioamatore, costruì nel giardino di casa una parabola di circa 9 metri e realizzò le prime mappe radio del cielo.</p>"],
      ["Le grandi scoperte", "<ul><li>1951: si riceve la riga a <strong>21 cm</strong> dell'idrogeno.</li><li>1963: si capisce che i <strong>quasar</strong> sono oggetti lontanissimi.</li><li>1965: si annuncia la <strong>radiazione di fondo</strong>, l'eco del Big Bang.</li><li>1967: <strong>Jocelyn Bell Burnell</strong> scopre le <strong>pulsar</strong>.</li></ul>"],
      ["Scoperte recenti", "<ul><li><strong>Buchi neri:</strong> la rete Event Horizon Telescope ha mostrato l'immagine di quello nella galassia M87 (2019) e di quello al centro della Via Lattea (2022).</li><li><strong>Lampi radio veloci:</strong> segnali di pochi millesimi di secondo, scoperti nel 2007 e ancora in parte misteriosi.</li><li><strong>Onde gravitazionali:</strong> nel 2023 l'osservazione di molte pulsar ha dato indizi di un “brusio” di onde gravitazionali.</li></ul>"],
    ],
    questions: [
      ["Che cosa misura un radiotelescopio?", "Onde elettromagnetiche nella banda radio", "Suoni che attraversano lo spazio", "La temperatura dell'aria", "Il peso delle stelle con una bilancia", "Nello spazio il suono non si propaga."],
      ["Quale differenza è corretta?", "Il telescopio ottico raccoglie luce visibile, il radiotelescopio onde radio", "Il radiotelescopio usa lenti di vetro", "Il telescopio ottico capta solo suoni", "Non c'è alcuna differenza", "Cambia la parte dello spettro osservata."],
      ["Perché i radiotelescopi sono spesso molto grandi?", "Perché le onde radio sono lunghe", "Perché le stelle sono grandi", "Per resistere meglio alla pioggia", "Perché devono contenere persone", "Più l'onda è lunga, più serve diametro per vedere i dettagli."],
      ["Quale strumento può osservare più facilmente di giorno?", "Il radiotelescopio", "Il telescopio ottico", "Nessuno dei due", "Il binocolo", "Il cielo diurno non copre i segnali radio come fa con la luce delle stelle."],
      ["Chi ricevette per primo onde radio dalla Via Lattea?", "Karl Jansky", "Galileo Galilei", "Albert Einstein", "Isaac Newton", "Lo annunciò nel 1933."],
      ["Chi era Grote Reber?", "Un radioamatore che costruì una parabola in giardino", "Un astronauta", "L'inventore del telescopio ottico", "Il primo uomo sulla Luna", "Nel 1937 costruì un'antenna di circa 9 metri."],
      ["La riga dei 21 cm è prodotta da…", "L'idrogeno", "L'ossigeno", "Il ferro", "L'acqua del mare", "È fondamentale per mappare il gas della galassia."],
      ["La radiazione di fondo è…", "Un residuo del Big Bang", "Il rumore del traffico", "La luce della Luna", "Un segnale di un satellite", "Fu annunciata nel 1965 da Penzias e Wilson insieme ad altri studiosi."],
      ["Chi scoprì le pulsar nel 1967?", "Jocelyn Bell Burnell", "Marie Curie", "Samantha Cristoforetti", "Margherita Hack", "Notò un segnale regolare nei dati."],
      ["Di quale oggetto fu mostrata l'immagine nel 2019?", "Il buco nero nella galassia M87", "Un pianeta abitato", "Il nucleo della Terra", "Una pulsar vista da vicino", "Fu realizzata dall'Event Horizon Telescope."],
      ["Che cosa sono i lampi radio veloci?", "Brevissimi impulsi radio dallo spazio", "Fulmini durante i temporali", "Segnali delle stazioni FM", "Meteoriti luminosi", "Durano pochi millesimi di secondo."],
      ["Per il possibile “brusio” di onde gravitazionali del 2023 si sono osservate…", "Molte pulsar", "Le fasi della Luna", "Le macchie solari", "Le nuvole di Giove", "Le pulsar fanno da orologi molto precisi."],
    ],
  },
  3: {
    slides: [
      ["La finestra radio", "<p>La <strong>radioastronomia</strong> studia l'emissione celeste nella banda radio. L'atmosfera è trasparente circa tra <strong>10 MHz</strong> e alcune centinaia di GHz (con assorbimenti alle frequenze più alte).</p><p>Rivela fenomeni poco visibili in ottico: gas freddo, elettroni in campi magnetici (<strong>sincrotrone</strong>), pulsar. Le onde radio attraversano inoltre le polveri che nascondono il centro galattico.</p>"],
      ["Ottico e radio a confronto", "<p>Il più piccolo dettaglio che uno strumento distingue è dato circa da <code>θ ≈ 1,22 λ / D</code>, dove:</p><ul><li><strong>θ</strong>: l'angolo minimo, in radianti, tra due punti che si vedono ancora separati (più è piccolo, più dettagli);</li><li><strong>λ</strong>: la lunghezza d'onda osservata;</li><li><strong>D</strong>: il diametro dello strumento, nella stessa unità di λ.</li></ul><p>Esempio: a 21 cm una parabola di 64 m arriva a circa 0,23°, quasi mezza Luna piena. A parità di diametro, un'onda più lunga dà meno dettaglio.</p><ul><li>Ottico: specchi e sensori che registrano immagini a molti pixel.</li><li>Radio: la parabola concentra l'onda su un ricevitore che misura il segnale di <strong>una direzione</strong> alla volta; l'immagine si costruisce scansionando.</li><li><strong>Interferometria:</strong> più antenne combinate raggiungono la risoluzione di uno strumento grande quanto la loro distanza.</li></ul>"],
      ["Dalle origini agli anni Quaranta", "<ul><li>1932-33: <strong>Jansky</strong>, ai Bell Labs, identifica a 20,5 MHz un'emissione dal centro della Via Lattea.</li><li>1937-44: <strong>Reber</strong> costruisce una parabola di 9,4 m e mappa il cielo.</li><li>1942: <strong>J. S. Hey</strong> riconosce emissione radio dal Sole.</li><li>1944: <strong>van de Hulst</strong> prevede la riga a 21 cm.</li></ul>"],
      ["L'età delle scoperte", "<ul><li>1951: <strong>Ewen e Purcell</strong> rivelano la riga a 21 cm.</li><li>1963: Maarten Schmidt misura il redshift del quasar <strong>3C 273</strong>.</li><li>1965: <strong>Penzias e Wilson</strong> annunciano il fondo cosmico a microonde.</li><li>1967: <strong>Bell Burnell</strong> e Hewish scoprono le pulsar.</li></ul><p>In Italia nel 1964 entra in funzione a Medicina la <strong>Croce del Nord</strong>; dal 2013 c'è il <strong>Sardinia Radio Telescope</strong> da 64 m.</p>"],
      ["Frontiere attuali", "<ul><li><strong>Event Horizon Telescope</strong>: immagini di M87* (2019) e Sgr A* (2022).</li><li><strong>Lampi radio veloci</strong>: nel 2020 uno è stato associato a una magnetar della nostra galassia.</li><li><strong>Pulsar timing array</strong> (2023): evidenze di un fondo di onde gravitazionali a frequenze di nanohertz.</li><li><strong>SKA</strong>, in costruzione in Sudafrica e Australia.</li></ul>"],
    ],
    questions: [
      ["L'atmosfera è trasparente alle onde radio circa…", "Da 10 MHz ad alcune centinaia di GHz", "Solo sopra 10 THz", "A nessuna frequenza", "Solo tra 1 e 100 Hz", "Sotto circa 10 MHz la ionosfera riflette."],
      ["La radiazione di sincrotrone è emessa da…", "Elettroni veloci in un campo magnetico", "Atomi fermi", "Neutroni isolati", "Granelli di sabbia", "È tipica di resti di supernova e radiogalassie."],
      ["Il potere risolutivo di un telescopio è circa…", "1,22 λ / D", "D / λ²", "λ × D", "1,22 D / λ", "Un angolo più piccolo significa più dettaglio."],
      ["A parità di diametro, aumentando λ il dettaglio…", "Peggiora", "Migliora", "Non cambia", "Diventa infinito", "L'angolo minimo risolvibile cresce con λ."],
      ["L'interferometria serve soprattutto a…", "Migliorare la risoluzione angolare", "Cambiare la frequenza delle sorgenti", "Eliminare l'atmosfera", "Produrre onde radio", "Conta la distanza tra le antenne."],
      ["Una singola parabola con un solo ricevitore costruisce un'immagine…", "Scansionando il cielo", "Con un solo scatto da milioni di pixel", "Ascoltando i suoni", "Con una pellicola", "Misura una direzione alla volta."],
      ["A quale frequenza lavorava l'antenna di Jansky?", "20,5 MHz", "1420 MHz", "100 GHz", "50 Hz", "Corrisponde a circa 15 metri di lunghezza d'onda."],
      ["Chi previde la riga a 21 cm?", "Hendrik van de Hulst", "Karl Jansky", "Edwin Hubble", "Arno Penzias", "La previsione è del 1944."],
      ["Penzias e Wilson annunciarono…", "Il fondo cosmico a microonde", "Le pulsar", "I buchi neri stellari", "La riga a 21 cm", "Ricevettero il Nobel nel 1978."],
      ["Il Sardinia Radio Telescope ha un diametro di…", "64 m", "6 m", "500 m", "32 m", "È stato inaugurato nel 2013."],
      ["Sgr A* è…", "Il buco nero al centro della Via Lattea", "Una pulsar nella nebulosa del Granchio", "Un quasar lontano", "Un radiotelescopio", "La sua immagine è stata presentata nel 2022."],
      ["I pulsar timing array hanno trovato evidenze di…", "Un fondo di onde gravitazionali", "Vita extraterrestre", "Un nuovo pianeta nano", "Materia oscura osservata direttamente", "Si misurano ritardi correlati tra molte pulsar."],
    ],
  },
  4: {
    slides: [
      ["Che cosa si misura", "<p>La grandezza tipica è la <strong>densità di flusso</strong> S<sub>ν</sub>: la potenza che arriva per ogni metro quadrato e per ogni hertz di banda. Si misura in jansky, <code>1 Jy = 10⁻²⁶ W m⁻² Hz⁻¹</code>.</p><p>I ricevitori coerenti conservano ampiezza e fase del campo; la potenza raccolta si esprime come <strong>temperatura d'antenna</strong>, cioè la temperatura di un resistore che darebbe la stessa potenza di rumore.</p><p>La più piccola variazione misurabile segue l'equazione del radiometro, <code>ΔT ≈ T<sub>sys</sub> / √(B τ)</code>:</p><ul><li><strong>ΔT</strong>: le fluttuazioni residue del rumore, in kelvin;</li><li><strong>T<sub>sys</sub></strong>: la temperatura di sistema, il rumore totale di ricevitore, antenna e cielo;</li><li><strong>B</strong>: la larghezza di banda, in hertz;</li><li><strong>τ</strong>: il tempo di integrazione, in secondi.</li></ul><p>Per dimezzare il rumore serve quindi quadruplicare banda o tempo.</p><p><strong>Esempi</strong></p><ul><li>Una sorgente di 1 Jy, raccolta su 100 m² e 1 MHz di banda, porta 10⁻²⁶ × 100 × 10⁶ = 10⁻¹⁸ W.</li><li>Radiometro: con T<sub>sys</sub> = 100 K, B = 1 MHz e τ = 1 s, ΔT = 100 / √10⁶ = 0,1 K.</li></ul>"],
      ["Ottico e radio a confronto", "<ul><li>Fotoni radio: <code>hν ≪ kT</code>. L'energia di un fotone (h, costante di Planck; ν, frequenza) è molto minore dell'energia termica tipica (k, costante di Boltzmann; T, temperatura): si lavora nel limite di Rayleigh-Jeans, dove l'intensità è proporzionale a T.</li><li>Rivelazione <strong>coerente</strong> (eterodina) in radio, prevalentemente a conteggio di fotoni in ottico.</li><li>Tolleranza della superficie: gli errori di forma devono restare dell'ordine di <code>λ/20</code>, un ventesimo della lunghezza d'onda osservata (a 21 cm circa 1 cm). Per questo in radio si costruiscono aperture enormi.</li><li>La fase conservata permette la <strong>sintesi d'apertura</strong> e il VLBI.</li></ul><p><strong>Esempi</strong></p><ul><li>hν ≪ kT: a 1,42 GHz e 100 K il rapporto hν/kT è circa 0,0007.</li><li>λ/20: a 3 mm di lunghezza d'onda la superficie deve essere precisa a circa 0,15 mm.</li></ul>"],
      ["Nascita della disciplina", "<p><strong>Jansky</strong> (1933) e <strong>Reber</strong> mostrano un'emissione galattica non termica, poi interpretata come sincrotrone. Dopo la guerra le tecniche radar alimentano i gruppi di Cambridge, Manchester e Sydney.</p><p><strong>Martin Ryle</strong> sviluppa la sintesi d'apertura, che gli vale il Nobel nel 1974, condiviso con Antony Hewish per le pulsar.</p>"],
      ["Risultati fondamentali", "<ul><li>Riga HI (1951) e struttura a spirale della Via Lattea.</li><li>Quasar (1963) e nuclei galattici attivi.</li><li>Fondo cosmico a microonde (1965).</li><li>Pulsar (1967); la binaria <strong>PSR B1913+16</strong> (1974) fornisce la prova indiretta delle onde gravitazionali.</li><li>Curve di rotazione in HI, a sostegno della <strong>materia oscura</strong>.</li></ul>"],
      ["Frontiere attuali", "<ul><li><strong>EHT</strong>: VLBI a 1,3 mm, ombre di M87* e Sgr A*.</li><li><strong>FRB</strong>: la dispersione misura la materia ionizzata lungo la linea di vista.</li><li><strong>PTA</strong> (2023): evidenze della correlazione di Hellings-Downs a nHz.</li><li><strong>ALMA</strong>: dischi protoplanetari; <strong>FAST</strong> (500 m); <strong>SKA</strong> in costruzione.</li></ul>"],
    ],
    questions: [
      ["1 jansky vale…", "10⁻²⁶ W m⁻² Hz⁻¹", "10⁻⁶ W m⁻²", "1 W Hz⁻¹", "10²⁶ W m⁻² Hz⁻¹", "È l'unità di densità di flusso spettrale."],
      ["Nell'equazione del radiometro il rumore diminuisce come…", "1/√(Bτ)", "1/(Bτ)²", "Bτ", "√(Bτ)", "Più banda e più integrazione riducono le fluttuazioni."],
      ["La rivelazione eterodina conserva…", "Ampiezza e fase", "Solo il numero di fotoni", "Solo la polarizzazione circolare", "Nessuna informazione sul campo", "È la base dell'interferometria radio."],
      ["La tolleranza tipica della superficie di un riflettore è dell'ordine di…", "λ/20", "10 λ", "λ", "λ²", "Errori maggiori riducono l'efficienza (formula di Ruze)."],
      ["Chi sviluppò la sintesi d'apertura premiata col Nobel?", "Martin Ryle", "Grote Reber", "Karl Jansky", "Maarten Schmidt", "Nobel per la fisica 1974."],
      ["L'emissione galattica a bassa frequenza è in gran parte…", "Di sincrotrone", "Di corpo nero stellare", "Riga di ricombinazione ottica", "Raggi X riflessi", "È un processo non termico."],
      ["La binaria PSR B1913+16 è importante perché…", "Il decadimento orbitale conferma l'emissione di onde gravitazionali", "È il primo quasar", "Ha prodotto il fondo cosmico", "È la sorgente della riga HI", "Scoperta da Hulse e Taylor nel 1974."],
      ["Le curve di rotazione in HI suggeriscono…", "La presenza di materia oscura", "Che le galassie non ruotano", "Che l'universo è statico", "L'assenza di gas oltre le stelle", "La velocità non cala come previsto dalla materia visibile."],
      ["L'EHT osserva a una lunghezza d'onda di circa…", "1,3 mm", "21 cm", "15 m", "500 nm", "È un VLBI a scala terrestre."],
      ["La dispersione di un FRB informa su…", "La colonna di elettroni liberi attraversata", "La massa del telescopio", "La temperatura del ricevitore", "L'età della sorgente in anni", "È la misura di dispersione (DM)."],
      ["La correlazione di Hellings-Downs è la firma attesa di…", "Un fondo di onde gravitazionali", "Un disturbo ionosferico", "Un errore dell'orologio comune", "La materia oscura calda", "Dipende dall'angolo tra coppie di pulsar."],
      ["FAST è…", "Un radiotelescopio da 500 m in Cina", "Un satellite per raggi X", "Un interferometro ottico", "Un'antenna da 9 m", "È la più grande parabola singola."],
    ],
  },
};

export default content;
