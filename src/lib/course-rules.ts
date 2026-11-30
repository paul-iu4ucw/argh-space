// Regole del percorso: livelli, estrazione delle domande, soglia. Senza database: usate da server, browser e seed.

export const LEVELS = [
  { n: 1, name: "Primaria", short: "Primaria" },
  { n: 2, name: "Secondaria di primo grado", short: "Medie" },
  { n: 3, name: "Secondaria di secondo grado", short: "Superiori" },
  { n: 4, name: "Università ed esperti", short: "Esperti" },
] as const;
export const isLevel = (n: number) => LEVELS.some((l) => l.n === n);
export const levelName = (n: number) => LEVELS.find((l) => l.n === n)?.name ?? "—";

export const SCHOOLS = [
  ["primaria", "Scuola primaria (elementari)"],
  ["medie", "Secondaria di primo grado (medie)"],
  ["superiori", "Secondaria di secondo grado (superiori)"],
  ["universita", "Università"],
  ["nessuna", "Non sto studiando"],
] as const;
export type School = (typeof SCHOOLS)[number][0];
export const isSchool = (v: string): v is School => SCHOOLS.some((s) => s[0] === v);

/** Livello proposto: conta la scuola; per chi non studia conta l'età. */
export function levelFor(age: number, school: School): number {
  if (school === "primaria") return 1;
  if (school === "medie") return 2;
  if (school === "superiori") return 3;
  if (school === "universita") return 4;
  return age < 11 ? 1 : age < 14 ? 2 : 3;
}
/** Sotto questa età si chiede la conferma di un genitore o di un insegnante. */
export const CONSENT_AGE = 14;

/** Figure disegnate dal sito: in una slide basta una riga con [[figura:codice]]. */
export const FIGURES = [
  ["onda", "Onda con frequenza regolabile"],
  ["spettro", "Spettro e atmosfera"],
  ["cielo", "Le sorgenti radio del cielo"],
  ["spettri-sorgenti", "Grafico: emissione termica e di sincrotrone"],
  ["spin", "L'inversione di spin dell'idrogeno"],
  ["doppler", "Effetto Doppler sulla riga a 21 cm"],
  ["parabola", "Come la parabola concentra le onde"],
  ["fascio", "Diametro, fascio e guadagno"],
  ["catena", "La catena di ricezione"],
  ["integrazione", "Il segnale che emerge dal rumore"],
  ["banda", "La banda protetta e i suoi vicini"],
  ["galassia", "La Via Lattea e lo spettro in una direzione"],
  ["rotazione", "Grafico: la curva di rotazione"],
] as const;
export type FigureId = (typeof FIGURES)[number][0];

export const QUIZ_SIZE = 10;
export const POOL_ADVISED = 20;
/** 7 su 10; con meno domande disponibili resta il 70%. */
export const passMark = (total: number) => Math.ceil((total * 7) / 10);

export type Item = { id: number; text: string; options: string[]; correct: number; explanation: string };

/** Estrae fino a QUIZ_SIZE domande in ordine casuale, con le risposte mescolate. `rnd(n)` restituisce un intero 0…n-1. */
export function draw(pool: Item[], rnd: (n: number) => number): Item[] {
  const shuffle = <T,>(a: T[]) => { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = rnd(i + 1); [r[i], r[j]] = [r[j], r[i]]; } return r; };
  return shuffle(pool).slice(0, QUIZ_SIZE).map((q) => {
    const order = shuffle(q.options.map((_, i) => i));
    return { ...q, options: order.map((i) => q.options[i]), correct: order.indexOf(q.correct) };
  });
}
export const grade = (items: Item[], answers: number[]) => items.reduce((n, q, i) => n + (answers[i] === q.correct ? 1 : 0), 0);
