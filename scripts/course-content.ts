// Contenuti iniziali del percorso di radioastronomia. Dopo il primo caricamento si modificano da /admin/percorso.
// Domande: [testo, risposta giusta, sbagliata, sbagliata, sbagliata, spiegazione]. Le risposte vengono mescolate a ogni quiz.
import introduzione from "./course/introduzione";
import onde from "./course/onde";
import spettro from "./course/spettro";
import sorgenti from "./course/sorgenti";
import antenne from "./course/antenne";
import ricevitore from "./course/ricevitore";
import interferenze from "./course/interferenze";
import viaLattea from "./course/via-lattea";

import type { FigureId } from "../src/lib/course-rules";

export type Q = [string, string, string, string, string, string];
export type LevelContent = { slides: [string, string][]; questions: Q[] };
export type Levels = Record<1 | 2 | 3 | 4, LevelContent>;
export type TopicContent = { slug: string; title: string; summary: string; levels?: Levels; position?: number };

// ───────── livello 1: primaria ─────────
const L1: LevelContent = {
  slides: [
    ["Il cielo parla anche al buio", "<p>Quando guardi il cielo di notte vedi le stelle. Ma il cielo manda anche segnali che i nostri occhi <strong>non possono vedere</strong>.</p><p>Si chiamano <strong>onde radio</strong>. Sono parenti della luce, e per “ascoltarle” serve un'antenna.</p>"],
    ["L'idrogeno, il mattone più comune", "<p>Tutto è fatto di pezzetti piccolissimi chiamati <strong>atomi</strong>.</p><p>L'atomo più semplice e più comune nell'Universo è l'<strong>idrogeno</strong>. Tra le stelle ce n'è tantissimo, sparso come una nebbia molto leggera.</p>"],
    ["Un segnale lungo come una mano", "<p>Ogni tanto un atomo di idrogeno manda un piccolissimo segnale radio.</p><p>Quest'onda è lunga <strong>21 centimetri</strong>: più o meno come la tua mano aperta, o poco di più.</p><p>Un atomo lo fa molto raramente, ma gli atomi sono così tanti che il segnale si riesce a sentire!</p>"],
    ["La grande orecchia: il radiotelescopio", "<p>Per raccogliere questi segnali si usa un <strong>radiotelescopio</strong>: spesso ha la forma di un grande piatto, la <strong>parabola</strong>.</p><p>La parabola raccoglie le onde e le manda verso un punto, dove un'antenna le prende. Poi un computer le trasforma in disegni e numeri.</p><ul><li>Funziona anche di giorno.</li><li>Funziona anche con le nuvole.</li></ul>"],
    ["La mappa della nostra galassia", "<p>La nostra casa nello spazio è una galassia chiamata <strong>Via Lattea</strong>.</p><p>Ascoltando l'idrogeno gli scienziati hanno scoperto che la Via Lattea ha dei lunghi <strong>bracci a spirale</strong>, come una girandola.</p>"],
  ],
  questions: [
    ["Quale atomo è il più comune nell'Universo?", "L'idrogeno", "Il ferro", "L'oro", "L'ossigeno", "L'idrogeno è l'atomo più semplice e più abbondante."],
    ["Quanto è lunga l'onda radio dell'idrogeno?", "21 centimetri", "21 metri", "21 chilometri", "21 millimetri", "È lunga circa quanto una mano aperta."],
    ["Possiamo vedere le onde radio con gli occhi?", "No, servono antenne e strumenti", "Sì, di notte", "Sì, con gli occhiali da sole", "Sì, se ci concentriamo", "I nostri occhi vedono solo la luce visibile."],
    ["Come si chiama lo strumento che raccoglie le onde radio dal cielo?", "Radiotelescopio", "Microscopio", "Termometro", "Calamita", "Il radiotelescopio è come una grande orecchia per le onde radio."],
    ["Che forma ha spesso un radiotelescopio?", "Di un grande piatto (parabola)", "Di un cubo", "Di una scala", "Di una palla di vetro", "La parabola raccoglie le onde e le concentra in un punto."],
    ["Come si chiama la nostra galassia?", "Via Lattea", "Andromeda", "Orsa Maggiore", "Sistema Solare", "Il Sistema Solare si trova dentro la Via Lattea."],
    ["Un radiotelescopio può funzionare di giorno?", "Sì", "No, mai", "Solo con la luna piena", "Solo d'estate", "Le onde radio arrivano a ogni ora."],
    ["Le nuvole fermano le onde radio di 21 centimetri?", "No, passano quasi senza problemi", "Sì, le bloccano tutte", "Le trasformano in suoni", "Le trasformano in pioggia", "Con le nuvole si può osservare lo stesso."],
    ["Le onde radio sono parenti di…", "La luce", "Il vento", "L'acqua", "La sabbia", "Luce e onde radio sono tutte onde elettromagnetiche."],
    ["Dove si trova gran parte dell'idrogeno che ascoltiamo?", "Nello spazio tra le stelle", "Dentro il telefono", "Sul fondo del mare", "Solo sulla Luna", "Tra le stelle ci sono enormi nubi di idrogeno."],
    ["Un singolo atomo di idrogeno, nello spazio, emette il suo segnale radio…", "Molto raramente", "Ogni secondo", "Ogni minuto", "Solo quando piove", "Si sente perché gli atomi sono tantissimi."],
    ["Perché riusciamo a ricevere il segnale radio dell'idrogeno, se ogni atomo lo emette di rado?", "Perché gli atomi sono tantissimi", "Perché gli atomi gridano forte", "Perché lo spazio è piccolo", "Perché la Luna lo ripete", "Tanti piccoli segnali insieme diventano misurabili."],
    ["Che forma ha la Via Lattea, vista dall'alto?", "A spirale, come una girandola", "Quadrata", "A triangolo", "A forma di stella a cinque punte", "Ha lunghi bracci a spirale."],
    ["A cosa serve la parabola?", "A raccogliere le onde e concentrarle", "A fare ombra", "A riscaldare l'antenna", "A produrre stelle", "Più è grande, più onde raccoglie."],
    ["Chi trasforma i segnali raccolti in disegni e numeri?", "Un computer", "Un microscopio", "Una bussola", "Un righello", "Il computer elabora quello che l'antenna riceve."],
    ["Quale di questi è un atomo?", "L'idrogeno", "La nuvola", "La galassia", "La parabola", "Un atomo è un pezzetto piccolissimo di materia."],
    ["Il segnale dell'idrogeno è…", "Debolissimo", "Fortissimo", "Un rumore che si sente con le orecchie", "Una luce colorata", "Per questo servono antenne e computer."],
    ["Quale cosa può disturbare un radiotelescopio?", "I segnali radio creati dalle persone", "Il silenzio", "Il buio", "Le montagne lontanissime sulla Luna", "Telefoni, trasmettitori ed elettronica possono coprire il segnale."],
    ["Chi studia il cielo con le onde radio si occupa di…", "Radioastronomia", "Geografia", "Botanica", "Musica", "La radioastronomia studia il cielo attraverso le onde radio."],
    ["Quale oggetto è lungo più o meno 21 centimetri?", "Un righello piccolo", "Un autobus", "Un campo da calcio", "Un granello di sale", "Un righello scolastico corto è lungo circa 20 centimetri."],
  ],
};

// ───────── livello 2: medie ─────────
const L2: LevelContent = {
  slides: [
    ["Onde radio e frequenza", "<p>Le onde radio sono <strong>onde elettromagnetiche</strong>, come la luce, e nel vuoto viaggiano alla stessa velocità: circa <strong>300 000 km al secondo</strong>.</p><p>La <strong>lunghezza d'onda</strong> è la distanza tra due creste. La <strong>frequenza</strong> dice quante oscillazioni avvengono in un secondo e si misura in <strong>hertz (Hz)</strong>. Più l'onda è lunga, più la frequenza è bassa.</p>"],
    ["L'atomo di idrogeno", "<p>L'idrogeno ha un <strong>protone</strong> al centro e un <strong>elettrone</strong>. Entrambi hanno una proprietà chiamata <strong>spin</strong>, che possiamo immaginare come una piccola freccia.</p><p>Le due frecce possono essere nello stesso verso (un po' più di energia) o in versi opposti (un po' meno).</p>"],
    ["La riga dei 21 centimetri", "<p>Quando l'elettrone passa dalla situazione con le frecce parallele a quella opposta, l'atomo libera un po' di energia sotto forma di onda radio.</p><ul><li>Lunghezza d'onda: <strong>21 cm</strong></li><li>Frequenza: <strong>1420,4 MHz</strong></li></ul><p>A un singolo atomo succede in media una volta ogni circa 10 milioni di anni, ma gli atomi sono un numero enorme.</p>"],
    ["Avvicinarsi o allontanarsi: l'effetto Doppler", "<p>Hai presente la sirena di un'ambulanza che cambia suono mentre passa? È l'<strong>effetto Doppler</strong>.</p><p>Vale anche per le onde radio: se il gas si <strong>avvicina</strong> riceviamo una frequenza un po' più <strong>alta</strong>, se si <strong>allontana</strong> un po' più <strong>bassa</strong>. Così misuriamo la velocità delle nubi di idrogeno.</p>"],
    ["Disegnare la Via Lattea", "<p>Le onde radio attraversano le <strong>polveri</strong> che nascondono gran parte della galassia ai telescopi ottici.</p><p>Misurando intensità e frequenza dell'idrogeno in tante direzioni si ricostruiscono i <strong>bracci a spirale</strong> e il modo in cui la galassia ruota.</p><p>Per non coprire il segnale, la fascia attorno a 1420 MHz è <strong>protetta</strong>: lì non si dovrebbe trasmettere.</p>"],
  ],
  questions: [
    ["A quale frequenza si osserva la riga dell'idrogeno?", "Circa 1420 MHz", "Circa 100 MHz", "Circa 50 Hz", "Circa 5000 GHz", "La frequenza a riposo è 1420,4 MHz."],
    ["Quale lunghezza d'onda ha la riga radio dell'idrogeno neutro?", "21 cm", "2,1 m", "2,1 cm", "210 m", "21 cm e 1420 MHz sono la stessa onda descritta in due modi."],
    ["In quale unità si misura la frequenza?", "Hertz (Hz)", "Metri", "Watt", "Gradi", "1 Hz significa un'oscillazione al secondo."],
    ["A che velocità viaggiano le onde radio nel vuoto?", "Circa 300 000 km/s", "Circa 340 m/s", "Circa 1000 km/h", "Circa 30 km/s", "Sono onde elettromagnetiche e viaggiano alla velocità della luce."],
    ["Di cosa è fatto un atomo di idrogeno?", "Un protone e un elettrone", "Due protoni e due elettroni", "Solo neutroni", "Un fotone e un neutrone", "È l'atomo più semplice."],
    ["Se un'onda ha lunghezza maggiore, la sua frequenza è…", "Più bassa", "Più alta", "Uguale", "Nulla", "Velocità = lunghezza d'onda × frequenza, e la velocità non cambia."],
    ["Cosa provoca l'emissione a 21 cm?", "Il cambio di orientamento dello spin dell'elettrone", "La rottura del protone", "La combustione dell'idrogeno", "Un fulmine nello spazio", "È un piccolissimo salto di energia dentro l'atomo."],
    ["Quanto spesso emette, in media, un singolo atomo isolato?", "Circa una volta ogni 10 milioni di anni", "Ogni secondo", "Una volta al giorno", "Una volta all'anno", "L'evento è rarissimo, compensato dal numero enorme di atomi."],
    ["Se una nube di idrogeno si avvicina a noi, la frequenza ricevuta è…", "Un po' più alta di 1420,4 MHz", "Un po' più bassa", "Sempre identica", "Zero", "È l'effetto Doppler."],
    ["Se la nube si allontana, la frequenza ricevuta è…", "Un po' più bassa", "Un po' più alta", "Doppia", "Invariata", "Allontanandosi le onde risultano allungate."],
    ["Quale esempio quotidiano mostra l'effetto Doppler?", "La sirena di un'ambulanza che passa", "L'eco in montagna", "L'arcobaleno", "La calamita sul frigorifero", "Il suono cambia tono mentre la sirena si avvicina e si allontana."],
    ["Perché la riga a 21 cm è utile per studiare la galassia?", "Attraversa le polveri che bloccano la luce visibile", "È visibile a occhio nudo", "Arriva solo dal Sole", "Non si può misurare", "Si vede molto più lontano nel disco della galassia."],
    ["Che forma rivela la mappa dell'idrogeno nella Via Lattea?", "Bracci a spirale", "Un cubo", "Anelli quadrati", "Nessuna struttura", "Il gas si concentra lungo i bracci."],
    ["La fascia radio attorno a 1420 MHz è…", "Protetta per la radioastronomia", "Riservata ai forni a microonde", "Usata dalla radio FM", "Libera per qualsiasi trasmettitore", "È riservata all'ascolto: non si dovrebbe trasmettere."],
    ["1420 MHz significa circa…", "1,42 miliardi di oscillazioni al secondo", "1420 oscillazioni al secondo", "1,42 milioni di oscillazioni all'ora", "1420 chilometri", "M sta per mega, cioè milioni."],
    ["Cosa significa “spin”, in modo semplice?", "Una proprietà delle particelle, immaginabile come una freccetta", "La velocità con cui l'atomo cade", "Il colore dell'atomo", "La temperatura del protone", "Non è una vera rotazione, ma l'immagine aiuta."],
    ["Con quale strumento si misura la riga radio dell'idrogeno?", "Un radiotelescopio con un ricevitore radio", "Un microscopio ottico", "Un binocolo", "Un barometro", "Servono un'antenna adatta a 21 cm, un ricevitore e un computer."],
    ["Le nuvole di pioggia leggere a 1420 MHz…", "Disturbano pochissimo", "Bloccano tutto", "Raddoppiano il segnale", "Cambiano la frequenza a 500 MHz", "L'atmosfera è quasi trasparente a questa frequenza."],
    ["Dal confronto tra frequenza ricevuta e frequenza a riposo si ricava…", "La velocità della nube lungo la linea di vista", "Il peso dell'antenna", "L'età dell'osservatore", "Il colore delle stelle", "È la velocità di avvicinamento o allontanamento."],
    ["Quale di questi può essere un'interferenza?", "Un apparecchio elettronico che emette vicino a 1420 MHz", "Il silenzio radio", "Il buio della notte", "La forza di gravità", "Le interferenze possono essere molto più forti del segnale cosmico."],
  ],
};

// ───────── livello 3: superiori ─────────
const L3: LevelContent = {
  slides: [
    ["Dalla struttura iperfine al fotone", "<p>Nello stato fondamentale dell'idrogeno, l'interazione tra gli spin di protone ed elettrone separa il livello in due (<strong>struttura iperfine</strong>).</p><p>La transizione da spin paralleli ad antiparalleli emette un fotone con energia <code>E = h·f ≈ 5,9 µeV</code>, cioè <strong>f = 1420,406 MHz</strong> e <strong>λ = c/f ≈ 21,1 cm</strong>.</p><p><strong>Come si legge</strong></p><ul><li><strong>E</strong>: energia del fotone; <strong>h</strong>: costante di Planck; <strong>f</strong>: frequenza.</li><li><strong>λ = c/f</strong>: lunghezza d'onda uguale a velocità della luce divisa per la frequenza.</li><li><strong>µeV</strong>: milionesimi di elettronvolt.</li></ul><p><strong>Esempi</strong></p><ul><li>E = h·f: 6,626·10⁻³⁴ × 1420,406·10⁶ ≈ 9,41·10⁻²⁵ J, cioè 5,87 µeV.</li><li>λ = c/f: 299 792 458 / 1 420 406 000 ≈ 0,211 m.</li></ul>"],
    ["Una transizione rarissima che si vede benissimo", "<p>La probabilità di emissione spontanea è piccolissima: la vita media dello stato superiore è dell'ordine di <strong>10 milioni di anni</strong>.</p><p>Gli urti tra atomi nel gas interstellare ripopolano di continuo i livelli, e lungo la linea di vista ci sono quantità enormi di atomi: la riga risulta ben misurabile.</p><p>Fu prevista da <strong>van de Hulst</strong> nel 1944 e osservata per la prima volta nel <strong>1951</strong> da Ewen e Purcell.</p>"],
    ["Doppler e velocità", "<p>Per velocità molto più piccole di quella della luce:</p><p><code>v ≈ c · (f₀ − f) / f₀</code></p><p>dove <em>f₀</em> è la frequenza a riposo e <em>v</em> è positiva se il gas si allontana. A questa frequenza <strong>1 MHz</strong> di spostamento corrisponde a circa <strong>211 km/s</strong>.</p><p>Per confrontare osservazioni diverse si corregge il moto della Terra e del Sole, riferendosi al <strong>Local Standard of Rest (LSR)</strong>.</p><p><strong>Come si legge</strong></p><ul><li><strong>v</strong>: velocità del gas lungo la linea di vista; <strong>c</strong>: velocità della luce.</li><li><strong>f₀</strong>: frequenza della riga a riposo, 1420,406 MHz; <strong>f</strong>: frequenza osservata.</li><li>Se si riceve una frequenza più bassa di quella a riposo, il gas si allontana; se più alta, si avvicina.</li></ul><p><strong>Esempio</strong></p><ul><li>Se si riceve la riga a 1420,000 MHz: v ≈ 300 000 × 0,406 / 1420,406 ≈ 86 km/s, il gas si allontana.</li></ul>"],
    ["Leggere uno spettro", "<p>Uno spettro HI mostra l'intensità in funzione della frequenza (o della velocità).</p><ul><li>L'<strong>area</strong> sotto il profilo è legata a quanto idrogeno c'è lungo la linea di vista.</li><li>La <strong>posizione</strong> dei picchi indica le velocità.</li><li><strong>Più picchi</strong> indicano spesso gas in bracci diversi.</li><li>La <strong>larghezza</strong> dipende da moti termici e turbolenti.</li></ul>"],
    ["La curva di rotazione", "<p>Combinando velocità e direzioni si ricava quanto velocemente ruota la galassia a diverse distanze dal centro.</p><p>La velocità non diminuisce come ci si aspetterebbe dalla sola materia visibile, ma resta circa <strong>piatta</strong>: è uno degli indizi principali della <strong>materia oscura</strong>.</p>"],
  ],
  questions: [
    ["La riga a 21 cm nasce da una transizione…", "Iperfine dello stato fondamentale", "Tra i livelli n=3 e n=2", "Nucleare", "Di ionizzazione", "La riga tra n=3 e n=2 è l'H-alfa, nel visibile."],
    ["Qual è la frequenza a riposo della riga HI?", "1420,406 MHz", "1612,231 MHz", "1090,000 MHz", "2450,000 MHz", "È una delle frequenze meglio note dell'astrofisica."],
    ["Quale relazione lega lunghezza d'onda e frequenza?", "λ = c / f", "λ = c · f", "λ = f / c", "λ = f²/c", "Con f = 1420 MHz si ottiene circa 0,211 m."],
    ["La riga a 21 cm viene emessa quando gli spin di protone ed elettrone passano da…", "Paralleli ad antiparalleli", "Antiparalleli a paralleli", "Nulli a paralleli", "Dall'elettrone al neutrone", "Lo stato parallelo ha energia leggermente maggiore."],
    ["L'ordine di grandezza della vita media dello stato superiore è…", "10 milioni di anni", "10 nanosecondi", "10 secondi", "10 giorni", "È una transizione fortemente proibita."],
    ["Chi previde che la riga fosse osservabile?", "Hendrik van de Hulst", "Karl Jansky", "Edwin Hubble", "Marie Curie", "La previsione è del 1944."],
    ["In che anno fu osservata per la prima volta?", "1951", "1905", "1969", "1990", "Ewen e Purcell, poi confermata da gruppi olandesi e australiani."],
    ["Una riga ricevuta a 1420,0 MHz, cioè sotto la frequenza a riposo, indica gas che…", "Si allontana", "Si avvicina", "È fermo", "È ionizzato", "Frequenza più bassa significa spostamento verso il rosso."],
    ["A quale velocità corrisponde circa uno spostamento di 1 MHz?", "211 km/s", "2,11 km/s", "21 000 km/s", "1 km/s", "v ≈ c·Δf/f₀."],
    ["Con v ≈ c(f₀ − f)/f₀, un valore positivo di v significa…", "Allontanamento", "Avvicinamento", "Rotazione dell'antenna", "Assenza di segnale", "In questa convenzione le velocità positive sono di recessione."],
    ["Perché si usa il riferimento LSR?", "Per togliere l'effetto dei moti di Terra e Sole", "Per aumentare il guadagno dell'antenna", "Per eliminare le interferenze", "Per convertire Hz in secondi", "Senza correzione la stessa nube avrebbe velocità diverse in giorni diversi."],
    ["L'area sotto il profilo della riga è legata soprattutto a…", "La quantità di idrogeno lungo la linea di vista", "La temperatura della parabola", "La distanza esatta della nube", "L'età dell'Universo", "Nel caso otticamente sottile è proporzionale alla densità di colonna."],
    ["Un profilo con più picchi nella stessa direzione suggerisce…", "Gas a velocità diverse, per esempio in bracci diversi", "Un guasto certo del computer", "Più di una Terra", "Che la frequenza a riposo è cambiata", "Ogni componente ha la sua velocità radiale."],
    ["Quale effetto contribuisce alla larghezza della riga?", "I moti termici e turbolenti del gas", "Il colore dell'antenna", "La fase lunare", "La lunghezza del cavo USB", "Atomi con velocità diverse emettono a frequenze leggermente diverse."],
    ["La curva di rotazione piatta della Via Lattea suggerisce…", "La presenza di materia oscura", "Che la galassia non ruota", "Che l'idrogeno è finito", "Che il Sole è al centro", "La massa visibile non basta a spiegare le velocità."],
    ["Il fotone a 21 cm ha energia circa…", "5,9 milionesimi di elettronvolt", "13,6 eV", "1 MeV", "5,9 keV", "13,6 eV è l'energia di ionizzazione dell'idrogeno."],
    ["Perché la riga attraversa le nubi di polvere?", "La lunghezza d'onda è molto più grande dei grani di polvere", "La polvere è un metallo", "La polvere amplifica le onde radio", "Le onde radio sono particelle di materia", "I grani, molto più piccoli di 21 cm, interagiscono pochissimo."],
    ["La banda 1400–1427 MHz è…", "Riservata agli usi passivi, tra cui la radioastronomia", "La banda del Wi-Fi", "La banda della TV digitale", "Libera per i trasmettitori di potenza", "Le emissioni in questa banda sono vietate."],
    ["Quale idrogeno emette la riga a 21 cm?", "Quello atomico neutro (HI)", "Quello ionizzato (HII)", "Quello molecolare H₂", "Quello nei soli nuclei stellari", "Serve l'elettrone legato al protone."],
    ["Lo spostamento Doppler della riga di una nube di idrogeno misura…", "La componente di velocità lungo la linea di vista", "La velocità totale in tre dimensioni", "Solo la velocità di rotazione propria", "La distanza in anni luce", "Il moto perpendicolare non produce, a queste velocità, uno spostamento apprezzabile."],
  ],
};

// ───────── livello 4: università ed esperti ─────────
const L4: LevelContent = {
  slides: [
    ["La transizione iperfine", "<p>La riga è la transizione <code>F = 1 → F = 0</code> dello stato <code>1²S₁/₂</code>, di <strong>dipolo magnetico</strong>, con <code>A₁₀ ≈ 2,87·10⁻¹⁵ s⁻¹</code> (vita media ≈ 1,1·10⁷ anni).</p><p>La larghezza naturale è del tutto trascurabile: le larghezze osservate sono cinematiche e termiche.</p><p><strong>Come si legge</strong></p><ul><li><strong>F</strong>: numero quantico dello spin totale dell'atomo: 1 con spin paralleli, 0 con spin antiparalleli.</li><li><strong>1²S₁/₂</strong>: la notazione spettroscopica dello stato fondamentale.</li><li><strong>A₁₀</strong>: coefficiente di Einstein, la probabilità al secondo che un atomo passi spontaneamente dal livello 1 al livello 0; il suo inverso è la vita media.</li></ul><p><strong>Esempio</strong></p><ul><li>Vita media = 1/A₁₀ = 1 / 2,87·10⁻¹⁵ ≈ 3,5·10¹⁴ s, circa 11 milioni di anni.</li></ul>"],
    ["Temperatura di spin e trasporto radiativo", "<p>Il rapporto delle popolazioni definisce la <strong>temperatura di spin</strong> T<sub>s</sub>: <code>n₁/n₀ = 3·exp(−hν/kT<sub>s</sub>)</code>. Poiché hν/k ≈ 0,068 K, in condizioni tipiche n₁/n₀ ≈ 3.</p><p>Per una nube isoterma: <code>T<sub>B</sub> = T<sub>s</sub>(1 − e<sup>−τ</sup>)</code>, più il fondo attenuato.</p><p><strong>Come si legge</strong></p><ul><li><strong>n₁, n₀</strong>: numero di atomi nel livello superiore e inferiore; il 3 è il rapporto dei loro pesi statistici.</li><li><strong>h</strong>: costante di Planck; <strong>ν</strong>: frequenza della riga; <strong>k</strong>: costante di Boltzmann; <strong>T<sub>s</sub></strong>: temperatura di spin.</li><li><strong>T<sub>B</sub></strong>: temperatura di brillanza osservata; <strong>τ</strong>: profondità ottica della nube. Se τ è grande T<sub>B</sub> tende a T<sub>s</sub>, se è piccola vale circa τ T<sub>s</sub>.</li></ul><p><strong>Esempi</strong></p><ul><li>Con T<sub>s</sub> = 100 K: n₁/n₀ = 3·exp(−0,068/100) ≈ 2,998.</li><li>T<sub>B</sub> con T<sub>s</sub> = 100 K: se τ = 0,1 si ha circa 9,5 K; se τ = 3 circa 95 K.</li></ul>"],
    ["Densità di colonna", "<p>Nel limite <strong>otticamente sottile</strong>:</p><p><code>N(HI) [cm⁻²] ≈ 1,82·10¹⁸ ∫ T<sub>B</sub> dv</code> con T<sub>B</sub> in K e v in km/s.</p><p>Se τ non è trascurabile, questa stima è un <strong>limite inferiore</strong>. La larghezza termica a metà altezza è circa <code>0,21·√T</code> km/s.</p><p><strong>Come si legge</strong></p><ul><li><strong>N(HI)</strong>: densità di colonna, quanti atomi di idrogeno neutro ci sono in un cilindro con base di 1 cm² lungo la linea di vista.</li><li><strong>∫ T<sub>B</sub> dv</strong>: l'integrale, cioè l'area sotto la riga nel grafico temperatura di brillanza-velocità.</li><li><strong>0,21·√T</strong>: larghezza in km/s dovuta al moto termico, con T temperatura del gas in kelvin.</li></ul><p><strong>Esempi</strong></p><ul><li>Una riga alta 50 K e larga 20 km/s (approssimata a un rettangolo): 1,82·10¹⁸ × 1000 ≈ 1,8·10²¹ atomi per cm².</li><li>Gas a T = 100 K: larghezza termica 0,21 × √100 ≈ 2,1 km/s.</li></ul>"],
    ["Cinematica galattica", "<p>Per il quadrante interno, nell'ipotesi di rotazione circolare, la velocità radiale massima lungo la longitudine <em>l</em> si ha nel <strong>punto di tangenza</strong>:</p><p><code>R = R₀ sin l</code>, <code>V(R) = v<sub>max</sub> + V₀ sin l</code></p><p>Con R₀ ≈ 8,2 kpc e V₀ ≈ 230 km/s. Fuori dal cerchio solare la distanza non si ricava dalla sola velocità senza un modello di rotazione.</p><p><strong>Come si legge</strong></p><ul><li><strong>l</strong>: longitudine galattica, l'angolo misurato sul piano della Galassia a partire dal centro.</li><li><strong>R</strong>: distanza dal centro galattico del punto di tangenza; <strong>R₀</strong>: distanza del Sole dal centro.</li><li><strong>V(R)</strong>: velocità di rotazione a quella distanza; <strong>v<sub>max</sub></strong>: la massima velocità radiale osservata nello spettro; <strong>V₀</strong>: velocità di rotazione del Sole.</li><li><strong>kpc</strong>: kiloparsec, circa 3260 anni luce.</li></ul><p><strong>Esempi</strong></p><ul><li>Per l = 30°: R = 8,2 × sin 30° = 4,1 kpc.</li><li>Se v<sub>max</sub> = 105 km/s: V(R) = 105 + 230 × 0,5 = 220 km/s.</li></ul>"],
    ["Misurare davvero", "<p>La risoluzione angolare di una parabola è circa <code>θ ≈ 1,2·λ/D</code> (radianti): per D = 3 m circa <strong>5°</strong>.</p><p>Il rumore segue l'equazione del radiometro <code>σ<sub>T</sub> = T<sub>sys</sub>/√(Δν·t)</code>. La banda passante del ricevitore si rimuove con tecniche come il <strong>frequency switching</strong> o l'osservazione di una zona di riferimento.</p><p><strong>Come si legge</strong></p><ul><li><strong>θ</strong>: il più piccolo angolo distinguibile, in radianti; <strong>λ</strong>: lunghezza d'onda; <strong>D</strong>: diametro della parabola.</li><li><strong>σ<sub>T</sub></strong>: fluttuazione del rumore, in kelvin; <strong>T<sub>sys</sub></strong>: temperatura di sistema, il rumore totale; <strong>Δν</strong>: banda in hertz; <strong>t</strong>: tempo di integrazione in secondi. Più banda o più tempo, meno rumore.</li></ul><p><strong>Esempi</strong></p><ul><li>θ: con D = 3 m e λ = 0,211 m, 1,2 × 0,211 / 3 ≈ 0,084 radianti, circa 4,8°.</li><li>σ<sub>T</sub>: con T<sub>sys</sub> = 100 K, banda 1 MHz e 100 s, σ<sub>T</sub> = 100 / √10⁸ = 0,01 K.</li></ul>"],
  ],
  questions: [
    ["Quali numeri quantici identificano la transizione a 21 cm?", "F = 1 → F = 0 nello stato 1²S₁/₂", "n = 2 → n = 1", "J = 3/2 → J = 1/2 in 2P", "v = 1 → v = 0", "È la struttura iperfine dello stato fondamentale."],
    ["Che tipo di transizione è?", "Di dipolo magnetico", "Di dipolo elettrico permessa", "Di quadrupolo elettrico", "Nucleare gamma", "Il dipolo elettrico è proibito tra questi stati di uguale parità."],
    ["Il coefficiente di Einstein A₁₀ vale circa…", "2,9·10⁻¹⁵ s⁻¹", "6,3·10⁸ s⁻¹", "1,4·10⁹ s⁻¹", "2,9·10⁻⁵ s⁻¹", "Corrisponde a una vita media di circa 11 milioni di anni."],
    ["La temperatura di spin è definita da…", "Il rapporto delle popolazioni dei due livelli iperfini", "La temperatura del ricevitore", "La rotazione della parabola", "La temperatura di brillanza del Sole", "n₁/n₀ = (g₁/g₀) exp(−hν/kT_s)."],
    ["Il rapporto dei pesi statistici g₁/g₀ vale…", "3", "1", "1/3", "2", "g = 2F+1: 3 per F=1 e 1 per F=0."],
    ["In condizioni interstellari tipiche n₁/n₀ è circa…", "3", "0", "10⁶", "1/3", "hν/k ≈ 0,068 K è molto minore di T_s."],
    ["Per una nube isoterma senza fondo, la temperatura di brillanza è…", "T_s (1 − e^−τ)", "T_s · e^τ", "T_s / τ", "τ / T_s", "Per τ ≪ 1 si riduce a T_s·τ."],
    ["Nel limite otticamente sottile, N(HI) è proporzionale a…", "L'integrale di T_B in velocità", "Il quadrato di T_B", "La sola larghezza della riga", "L'inverso di T_B", "Il fattore è 1,82·10¹⁸ cm⁻² (K km/s)⁻¹."],
    ["Se la riga è parzialmente otticamente spessa, la formula sottile…", "Sottostima la densità di colonna", "La sovrastima sempre", "Resta esatta", "Fornisce la distanza", "L'autoassorbimento nasconde parte degli atomi."],
    ["La larghezza termica FWHM dell'HI a 100 K è circa…", "2,1 km/s", "0,02 km/s", "21 km/s", "210 km/s", "FWHM ≈ 0,215·√T km/s."],
    ["La larghezza naturale della riga è…", "Trascurabile rispetto agli effetti cinematici", "Il contributo dominante", "Di circa 10 km/s", "Uguale a 1 MHz", "Con una vita media così lunga è praticamente nulla."],
    ["Al punto di tangenza, per 0° < l < 90°, il raggio galattocentrico è…", "R₀ sin l", "R₀ cos l", "R₀ / sin l", "R₀ tan l", "La linea di vista è tangente al cerchio di quel raggio."],
    ["Il metodo del punto di tangenza vale…", "Per il gas interno al cerchio solare", "Solo per galassie esterne", "Per qualunque longitudine", "Solo per l = 180°", "Fuori dal cerchio solare non esiste un punto di tangenza."],
    ["La risoluzione di una parabola di 3 m a 21 cm è circa…", "5 gradi", "5 secondi d'arco", "0,05 gradi", "50 gradi", "θ ≈ 1,2·λ/D ≈ 0,084 rad."],
    ["Secondo l'equazione del radiometro, quadruplicando il tempo di integrazione il rumore…", "Si dimezza", "Si riduce a un quarto", "Raddoppia", "Non cambia", "σ è proporzionale a 1/√(Δν·t)."],
    ["A parità di condizioni, T_sys più alta significa…", "Rumore più alto", "Risoluzione migliore", "Frequenza più alta", "Segnale astronomico più forte", "σ_T è direttamente proporzionale a T_sys."],
    ["A cosa serve il frequency switching?", "A rimuovere la forma della banda passante e la linea di base", "A cambiare la frequenza a riposo dell'idrogeno", "Ad aumentare il diametro dell'antenna", "A trasmettere nella banda protetta", "Si confrontano due sintonie in cui la riga cade in posizioni diverse."],
    ["Una riga HI in assorbimento si osserva tipicamente quando…", "Dietro il gas c'è una sorgente di fondo più brillante della sua T_s", "Il gas è completamente ionizzato", "Non c'è alcun fondo", "La parabola è troppo grande", "Il gas freddo sottrae radiazione alla sorgente di fondo."],
    ["La curva di rotazione piatta implica, in un modello sferico, che la massa interna M(r)…", "Cresce circa linearmente con r", "Resta costante", "Decresce come 1/r", "Cresce come r³", "v² = GM(r)/r: se v è costante, M ∝ r."],
    ["Uno spostamento di +0,5 MHz rispetto a f₀ corrisponde a una velocità radiale di circa…", "−106 km/s (avvicinamento)", "+106 km/s (allontanamento)", "−0,5 km/s", "+211 km/s", "Frequenza più alta significa avvicinamento: 0,5 × 211 km/s."],
  ],
};

// In quale slide (0–4) compare ogni figura, per i livelli 1–4; -1 = non compare.
const figures: Record<string, Partial<Record<FigureId, [number, number, number, number]>>> = {
  "onde-elettromagnetiche": { onda: [3, 2, 1, 0] },
  "spettro-e-finestra-radio": { spettro: [2, 2, 1, 0] },
  "sorgenti-radio": { cielo: [0, 0, -1, -1], "spettri-sorgenti": [-1, -1, 1, 1] },
  "idrogeno-21-cm": { spin: [2, 2, 0, 0], doppler: [-1, 3, 2, 3], galassia: [4, -1, -1, -1] },
  "antenne-e-parabole": { parabola: [1, 1, 2, -1], fascio: [2, 3, 1, 1] },
  "ricevitore-e-sdr": { catena: [3, 0, 1, -1], integrazione: [4, 4, 4, 0] },
  interferenze: { banda: [2, 2, 2, 1] },
  "via-lattea": { galassia: [4, 2, 2, 0], rotazione: [-1, -1, 3, 3] },
};

const all: TopicContent[] = [
  // position 0: va in testa anche dove gli altri argomenti sono già caricati
  { slug: "introduzione-radioastronomia", title: "Che cos'è la radioastronomia", summary: "Storia, scoperte recenti, telescopi e radiotelescopi.", levels: introduzione, position: 0 },
  { slug: "onde-elettromagnetiche", title: "Cos'è un'onda elettromagnetica", summary: "Luce, onde radio, lunghezza d'onda e frequenza.", levels: onde },
  { slug: "spettro-e-finestra-radio", title: "Lo spettro e la finestra radio", summary: "Quali onde arrivano fino a terra e quali no.", levels: spettro },
  { slug: "sorgenti-radio", title: "Cosa emette onde radio nel cielo", summary: "Sole, nebulose, pulsar e galassie.", levels: sorgenti },
  { slug: "idrogeno-21-cm", title: "L'idrogeno e la riga dei 21 cm", summary: "Il segnale che ha disegnato la nostra galassia.", levels: { 1: L1, 2: L2, 3: L3, 4: L4 } },
  { slug: "antenne-e-parabole", title: "Antenne e parabole", summary: "Come si raccolgono segnali debolissimi.", levels: antenne },
  { slug: "ricevitore-e-sdr", title: "Dal segnale al computer", summary: "Amplificatori, filtri e radio definite dal software.", levels: ricevitore },
  { slug: "interferenze", title: "Le interferenze", summary: "I disturbi creati da noi e come li misura Sentinel 1420.", levels: interferenze },
  { slug: "via-lattea", title: "La Via Lattea", summary: "Cosa vedremo con il nostro radiotelescopio.", levels: viaLattea },
];

export const topics: TopicContent[] = all.map((t) => {
  if (!t.levels) return t;
  const levels = Object.fromEntries(([1, 2, 3, 4] as const).map((l) => {
    const c = t.levels![l];
    const slides = c.slides.map(([title, html], n): [string, string] => [title, html + Object.entries(figures[t.slug] ?? {})
      .filter(([, at]) => at![l - 1] === n).map(([id]) => `<p>[[figura:${id}]]</p>`).join("")]);
    return [l, { ...c, slides }];
  })) as Levels;
  return { ...t, levels };
});
