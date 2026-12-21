// Sachaufgaben per la simulazione Schulaufgabe: ragionamento guidato
// (scegli il Rechenweg) + calcolo. Template originali, valori verificati.
import { formatDE, formatDecimalDE, ri2, shuffleArr, type Rng } from "./math.ts";
import { t } from "./types.ts";
import type { ExerciseDef, ExerciseLevel, GenExercise } from "./exercise-types.ts";

interface SachPair { reasoning: GenExercise; numeric: GenExercise }

function reasoningExercise(
  block: string, prompt: GenExercise["prompt"], correct: GenExercise["prompt"],
  wrong: GenExercise["prompt"][], rng: Rng, tag: GenExercise["defaultTag"]
): GenExercise {
  const opts = shuffleArr([correct, ...wrong], rng);
  return {
    type: "sachReasoning", block, level: 2, params: {},
    prompt,
    optionsL: opts,
    answer: opts.indexOf(correct),
    traps: [], defaultTag: tag,
    hint: t("Überlege: Was ist gegeben, was ist gesucht?", "Pensa: cosa è dato, cosa si cerca?", "Think: what is given, what is asked?"),
    solution: [correct],
    sach: true,
  };
}

export function makeSachPair(block: string, rng: Rng): SachPair {
  const pair = makeSachPairRaw(block, rng);
  pair.numeric.traps = pair.numeric.traps.filter(
    (t) => Math.abs(t.value - pair.numeric.answer) > (pair.numeric.tolerance ?? 0)
  );
  return pair;
}

function makeSachPairRaw(block: string, rng: Rng): SachPair {
  const kind = ri2(rng, 0, 3);
  if (kind === 0) {
    // temperatura / conto con negativi
    const start = -ri2(rng, 3, 12);
    const rise = ri2(rng, 5, 18);
    const end = start + rise;
    const prompt = t(
      `Am Morgen sind es ${start} °C. Bis Mittag steigt die Temperatur um ${rise} Grad. Wie warm ist es mittags?`,
      `Al mattino ci sono ${start} °C. A mezzogiorno la temperatura sale di ${rise} gradi. Quanti gradi ci sono a mezzogiorno?`,
      `In the morning it is ${start} °C. By midday the temperature rises by ${rise} degrees. How warm is it at midday?`
    );
    return {
      reasoning: reasoningExercise(block, prompt,
        t(`Starttemperatur plus Anstieg: ${start} + ${rise}`, `Temperatura iniziale più aumento: ${start} + ${rise}`, `Start temperature plus rise: ${start} + ${rise}`),
        [t(`Anstieg minus Start: ${rise} − ${start}`, `Aumento meno iniziale: ${rise} − ${start}`, `Rise minus start: ${rise} − ${start}`),
         t(`Beide Beträge addieren und Minus davor: −(${Math.abs(start)} + ${rise})`, `Somma dei Betrag con meno davanti: −(${Math.abs(start)} + ${rise})`, `Add both Beträge with a minus in front: −(${Math.abs(start)} + ${rise})`)],
        rng, "sign-subtract-negative"),
      numeric: {
        type: "sachNumeric", block, level: 2, params: { start, rise },
        prompt, unit: "°C", answer: end,
        traps: [{ value: -(Math.abs(start) + rise), tag: "sign-subtract-negative" }, { value: rise - start, tag: "equation-inverse" }],
        defaultTag: "sign-subtract-negative",
        hint: t("Geh auf der Zahlengeraden von der Starttemperatur nach rechts.", "Sulla retta parti dalla temperatura iniziale e vai a destra.", "On the number line, start at the morning temperature and move right."),
        solution: [t(`${start} + ${rise} = ${end}. Es sind ${end} °C.`, `${start} + ${rise} = ${end}. Ci sono ${end} °C.`, `${start} + ${rise} = ${end}. It is ${end} °C.`)],
        sach: true,
      },
    };
  }
  if (kind === 1) {
    // Dreisatz spesa
    const perKg = [2, 2.5, 3, 4, 5][ri2(rng, 0, 4)];
    const kg = [2, 3, 4, 5][ri2(rng, 0, 3)];
    const total = perKg * kg;
    const prompt = t(
      `1 kg Äpfel kostet ${formatDecimalDE(perKg)} €. Wie viel kosten ${kg} kg?`,
      `1 kg di mele costa ${formatDecimalDE(perKg)} €. Quanto costano ${kg} kg?`,
      `1 kg of apples costs ${formatDecimalDE(perKg)} €. How much do ${kg} kg cost?`
    );
    return {
      reasoning: reasoningExercise(block, prompt,
        t(`Preis für 1 kg mal Anzahl der kg: ${formatDecimalDE(perKg)} · ${kg}`, `Prezzo di 1 kg per numero di kg: ${formatDecimalDE(perKg)} · ${kg}`, `Price for 1 kg times number of kg: ${formatDecimalDE(perKg)} · ${kg}`),
        [t(`Preis durch Anzahl teilen: ${formatDecimalDE(perKg)} : ${kg}`, `Dividi il prezzo per la quantità: ${formatDecimalDE(perKg)} : ${kg}`, `Divide price by amount: ${formatDecimalDE(perKg)} : ${kg}`),
         t(`Preis plus Anzahl: ${formatDecimalDE(perKg)} + ${kg}`, `Prezzo più quantità: ${formatDecimalDE(perKg)} + ${kg}`, `Price plus amount: ${formatDecimalDE(perKg)} + ${kg}`)],
        rng, "dreisatz-inverse"),
      numeric: {
        type: "sachNumeric", block, level: 2, params: { perKg, kg },
        prompt, unit: "€", answer: total, tolerance: 0.001,
        traps: [{ value: Math.round((perKg / kg) * 100) / 100, tag: "dreisatz-inverse" }, { value: perKg + kg, tag: "generic" }],
        defaultTag: "dreisatz-inverse",
        hint: t("Mehr kg kosten mehr: malnehmen, nicht teilen.", "Più kg costano di più: moltiplica, non dividere.", "More kg cost more: multiply, don't divide."),
        solution: [t(`${formatDecimalDE(perKg)} € · ${kg} = ${formatDecimalDE(total)} €`, `${formatDecimalDE(perKg)} € · ${kg} = ${formatDecimalDE(total)} €`, `${formatDecimalDE(perKg)} € · ${kg} = ${formatDecimalDE(total)} €`)],
        sach: true,
      },
    };
  }
  if (kind === 2) {
    // area stanza / piastrelle
    const w = ri2(rng, 3, 8), h = ri2(rng, 3, 7);
    const area = w * h;
    const prompt = t(
      `Ein Zimmer ist ${w} m lang und ${h} m breit. Wie groß ist die Bodenfläche?`,
      `Una stanza è lunga ${w} m e larga ${h} m. Quanto è grande la superficie del pavimento?`,
      `A room is ${w} m long and ${h} m wide. How large is the floor area?`
    );
    return {
      reasoning: reasoningExercise(block, prompt,
        t(`Länge mal Breite: ${w} · ${h}`, `Lunghezza per larghezza: ${w} · ${h}`, `Length times width: ${w} · ${h}`),
        [t(`Umfang: 2 · (${w} + ${h})`, `Perimetro: 2 · (${w} + ${h})`, `Perimeter: 2 · (${w} + ${h})`),
         t(`Länge plus Breite: ${w} + ${h}`, `Lunghezza più larghezza: ${w} + ${h}`, `Length plus width: ${w} + ${h}`)],
        rng, "area-perimeter"),
      numeric: {
        type: "sachNumeric", block, level: 2, params: { w, h },
        prompt, unit: "m²", answer: area,
        traps: [{ value: 2 * (w + h), tag: "area-perimeter" }, { value: w + h, tag: "area-perimeter" }],
        defaultTag: "area-perimeter",
        hint: t("Fläche = Boden darin, nicht Zaun drumherum.", "Area = pavimento dentro, non recinzione intorno.", "Area = floor inside, not fence around."),
        solution: [t(`A = ${w} m · ${h} m = ${area} m²`, `A = ${w} m · ${h} m = ${area} m²`, `A = ${w} m · ${h} m = ${area} m²`)],
        sach: true,
      },
    };
  }
  // gruppi / Zählprinzip o divisione equa
  const groups = ri2(rng, 3, 6);
  const per = ri2(rng, 4, 9);
  const total = groups * per;
  const prompt = t(
    `${total} Kinder werden gleichmäßig auf ${groups} Gruppen verteilt. Wie viele Kinder sind in jeder Gruppe?`,
    `${total} bambini vengono divisi in parti uguali in ${groups} gruppi. Quanti bambini ci sono in ogni gruppo?`,
    `${total} children are shared equally into ${groups} groups. How many children are in each group?`
  );
  return {
    reasoning: reasoningExercise(block, prompt,
      t(`Gesamtzahl durch Gruppen teilen: ${total} : ${groups}`, `Dividi il totale per i gruppi: ${total} : ${groups}`, `Divide the total by the groups: ${total} : ${groups}`),
      [t(`Gesamtzahl mal Gruppen: ${total} · ${groups}`, `Totale per gruppi: ${total} · ${groups}`, `Total times groups: ${total} · ${groups}`),
       t(`Gruppen durch Gesamtzahl: ${groups} : ${total}`, `Gruppi diviso totale: ${groups} : ${total}`, `Groups divided by total: ${groups} : ${total}`)],
      rng, "equation-division-inverse"),
    numeric: {
      type: "sachNumeric", block, level: 2, params: { total, groups },
      prompt, answer: per,
      traps: [{ value: total * groups, tag: "equation-division-inverse" }],
      defaultTag: "equation-division-inverse",
      hint: t("Verteilen heißt teilen.", "Distribuire significa dividere.", "Sharing means dividing."),
      solution: [t(`${total} : ${groups} = ${per} Kinder pro Gruppe.`, `${total} : ${groups} = ${per} bambini per gruppo.`, `${total} : ${groups} = ${per} children per group.`)],
      sach: true,
    },
  };
}

export { formatDE };

/**
 * Scelta def per i compiti di calcolo della Schulaufgabe (fase 4, pura):
 * - niente Boss (livello 4 non è da esame), niente tipi interni sach*
 *   del ragionamento (sachReasoning/sachNumeric sono la coppia dedicata);
 * - almeno una vera Sachaufgabe testuale (def.sach) tra i compiti calc,
 *   se il pool del blocco ne contiene una;
 * - tipi distinti finché il pool lo permette.
 * Il formato esame resta 5 calc + costruzione + ragionamento + sach.
 */
export function pickCalcDefs(pool: ExerciseDef<ExerciseLevel>[], rng: Rng, count = 5): ExerciseDef<ExerciseLevel>[] {
  const calcPool = pool.filter(
    (d) => !d.boss && d.type !== "sachReasoning" && d.type !== "sachNumeric"
  );
  const sachPool = calcPool.filter((d) => d.sach || d.type.startsWith("sach"));
  const chosen: ExerciseDef<ExerciseLevel>[] = [];
  const used = new Set<string>();
  const take = (from: ExerciseDef<ExerciseLevel>[]) => {
    const fresh = from.filter((d) => !used.has(d.type));
    const src = fresh.length > 0 ? fresh : from;
    if (src.length === 0) return;
    const def = src[Math.floor(rng() * src.length)];
    used.add(def.type);
    chosen.push(def);
  };
  // prima la Sachaufgabe garantita, poi il resto misto
  if (sachPool.length > 0 && count > 0) take(sachPool);
  let guard = 0;
  while (chosen.length < count && calcPool.length > 0 && guard++ < 200) take(calcPool);
  // mescola: la Sachaufgabe non deve essere sempre il primo compito
  return shuffleArr(chosen, rng);
}
