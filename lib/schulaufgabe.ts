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

/** Coppia Sachaufgabe Klasse 6 (ragionamento + calcolo), template originali. */
export function makeSachPairK6(block: string, rng: Rng): SachPair {
  const pair = makeSachPairK6Raw(block, rng);
  pair.numeric.traps = pair.numeric.traps.filter(
    (t) => Math.abs(t.value - pair.numeric.answer) > (pair.numeric.tolerance ?? 0)
  );
  return pair;
}

function makeSachPairK6Raw(block: string, rng: Rng): SachPair {
  const kind = ri2(rng, 0, 3);
  if (kind === 0) {
    // Rabatt
    const price = [40, 50, 60, 80, 120][ri2(rng, 0, 4)];
    const pct = [10, 20, 25, 30][ri2(rng, 0, 3)];
    const discount = (price * pct) / 100;
    const pay = price - discount;
    const prompt = t(
      `Ein Fahrradhelm kostet ${price} €. Im Sale gibt es ${pct} % Rabatt. Wie viel zahlst du?`,
      `Un casco da bici costa ${price} €. In saldo c'è il ${pct} % di sconto. Quanto paghi?`,
      `A bike helmet costs ${price} €. In the sale there is ${pct} % off. How much do you pay?`
    );
    return {
      reasoning: reasoningExercise(block, prompt,
        t(`Erst den Rabatt berechnen (${pct} % von ${price} €), dann vom Preis abziehen.`,
          `Prima calcola lo sconto (${pct} % di ${price} €), poi sottrailo dal prezzo.`,
          `First work out the discount (${pct} % of ${price} €), then subtract it from the price.`),
        [t(`Nur den Rabatt berechnen: ${pct} % von ${price} € ist schon der Endpreis.`,
            `Calcola solo lo sconto: il ${pct} % di ${price} € è già il prezzo finale.`,
            `Just work out the discount: ${pct} % of ${price} € is already the final price.`),
         t(`Vom Preis ${pct} € abziehen.`,
            `Sottrai ${pct} € dal prezzo.`,
            `Subtract ${pct} € from the price.`)],
        rng, "percent-rate-value"),
      numeric: {
        type: "sachNumeric", block, level: 3, params: { price, pct },
        prompt, unit: "€", answer: pay, tolerance: 0.001,
        traps: [
          { value: discount, tag: "percent-rate-value" },
          { value: price - pct, tag: "percent-base-confused" },
        ],
        defaultTag: "percent-rate-value",
        hint: t("Der Rabatt ist nicht der Endpreis: Endpreis = Preis − Rabatt.",
          "Lo sconto non è il prezzo finale: prezzo finale = prezzo − sconto.",
          "The discount is not the final price: final price = price − discount."),
        solution: [t(
          `Rabatt: ${pct} % von ${price} € = ${formatDecimalDE(discount)} €. Endpreis: ${price} € − ${formatDecimalDE(discount)} € = ${formatDecimalDE(pay)} €.`,
          `Sconto: ${pct} % di ${price} € = ${formatDecimalDE(discount)} €. Prezzo finale: ${price} € − ${formatDecimalDE(discount)} € = ${formatDecimalDE(pay)} €.`,
          `Discount: ${pct} % of ${price} € = ${formatDecimalDE(discount)} €. Final price: ${price} € − ${formatDecimalDE(discount)} € = ${formatDecimalDE(pay)} €.`)],
        sach: true,
      },
    };
  }
  if (kind === 1) {
    // Bruchteil einer Menge
    const den = [3, 4, 5, 6, 8][ri2(rng, 0, 4)];
    const num = ri2(rng, 1, den - 1);
    const per = ri2(rng, 3, 12);
    const total = den * per;
    const part = num * per;
    const prompt = t(
      `Von ${total} Schülerinnen und Schülern kommen ${num}/${den} mit dem Bus. Wie viele sind das?`,
      `Su ${total} alunni, ${num}/${den} vengono in autobus. Quanti sono?`,
      `Out of ${total} students, ${num}/${den} come by bus. How many is that?`
    );
    return {
      reasoning: reasoningExercise(block, prompt,
        t(`Durch den Nenner teilen, dann mit dem Zähler malnehmen: ${total} : ${den} · ${num}.`,
          `Dividi per il denominatore, poi moltiplica per il numeratore: ${total} : ${den} · ${num}.`,
          `Divide by the denominator, then multiply by the numerator: ${total} : ${den} · ${num}.`),
        [t(`Gesamtzahl durch Zähler und Nenner teilen: ${total} : ${num} : ${den}.`,
            `Dividi il totale per numeratore e denominatore: ${total} : ${num} : ${den}.`,
            `Divide the total by numerator and denominator: ${total} : ${num} : ${den}.`),
         t(`Zähler und Nenner addieren und abziehen: ${total} − ${num} − ${den}.`,
            `Somma numeratore e denominatore e sottrai: ${total} − ${num} − ${den}.`,
            `Add numerator and denominator and subtract: ${total} − ${num} − ${den}.`)],
        rng, "fraction-part-whole"),
      numeric: {
        type: "sachNumeric", block, level: 3, params: { total, num, den },
        prompt, answer: part,
        traps: [
          { value: total - num - den, tag: "fraction-part-whole" },
          { value: per, tag: "fraction-part-whole" },
        ],
        defaultTag: "fraction-part-whole",
        hint: t(`1/${den} von ${total} ist ${total} : ${den}. Davon nimmst du ${num} Teile.`,
          `1/${den} di ${total} è ${total} : ${den}. Di quelle parti ne prendi ${num}.`,
          `1/${den} of ${total} is ${total} : ${den}. You take ${num} of those parts.`),
        solution: [t(
          `${total} : ${den} = ${per} (ein Teil). ${num} Teile: ${num} · ${per} = ${part}.`,
          `${total} : ${den} = ${per} (una parte). ${num} parti: ${num} · ${per} = ${part}.`,
          `${total} : ${den} = ${per} (one part). ${num} parts: ${num} · ${per} = ${part}.`)],
        sach: true,
      },
    };
  }
  if (kind === 2) {
    // Aquarium Volumen -> Liter
    const a = ri2(rng, 4, 8) * 10, b = ri2(rng, 3, 5) * 10, c = ri2(rng, 3, 5) * 10;
    const cm3 = a * b * c;
    const liters = cm3 / 1000;
    const prompt = t(
      `Ein Aquarium ist ${a} cm lang, ${b} cm breit und ${c} cm hoch. Wie viele Liter Wasser passen hinein?`,
      `Un acquario è lungo ${a} cm, largo ${b} cm e alto ${c} cm. Quanti litri d'acqua contiene?`,
      `An aquarium is ${a} cm long, ${b} cm wide and ${c} cm high. How many litres of water fit in?`
    );
    return {
      reasoning: reasoningExercise(block, prompt,
        t(`Volumen in cm³ berechnen, dann durch 1.000 teilen (1 l = 1.000 cm³).`,
          `Calcola il volume in cm³, poi dividi per 1.000 (1 l = 1.000 cm³).`,
          `Work out the volume in cm³, then divide by 1,000 (1 l = 1,000 cm³).`),
        [t(`Volumen in cm³ berechnen, dann durch 100 teilen.`,
            `Calcola il volume in cm³, poi dividi per 100.`,
            `Work out the volume in cm³, then divide by 100.`),
         t(`Nur Länge mal Breite: das ist schon die Literzahl.`,
            `Solo lunghezza per larghezza: quello è già il numero di litri.`,
            `Just length times width: that is already the number of litres.`)],
        rng, "volume-unit-factor"),
      numeric: {
        type: "sachNumeric", block, level: 3, params: { a, b, c },
        prompt, unit: "l", answer: liters, tolerance: 0.001,
        traps: [
          { value: cm3 / 100, tag: "volume-unit-factor" },
          { value: a * b, tag: "volume-surface-mix" },
        ],
        defaultTag: "volume-unit-factor",
        hint: t("1 Liter ist 1 dm³ = 1.000 cm³. Erst Volumen, dann umrechnen.",
          "1 litro è 1 dm³ = 1.000 cm³. Prima il volume, poi la conversione.",
          "1 litre is 1 dm³ = 1,000 cm³. Volume first, then convert."),
        solution: [t(
          `V = ${a} · ${b} · ${c} cm³ = ${formatDE(cm3)} cm³. ${formatDE(cm3)} : 1.000 = ${formatDecimalDE(liters)} l.`,
          `V = ${a} · ${b} · ${c} cm³ = ${formatDE(cm3)} cm³. ${formatDE(cm3)} : 1.000 = ${formatDecimalDE(liters)} l.`,
          `V = ${a} · ${b} · ${c} cm³ = ${formatDE(cm3)} cm³. ${formatDE(cm3)} : 1,000 = ${formatDecimalDE(liters)} l.`)],
        sach: true,
      },
    };
  }
  // Dreieck/Trapez Fläche Sach
  const g = ri2(rng, 6, 14), h = ri2(rng, 4, 10);
  const area = (g * h) / 2;
  const prompt = t(
    `Ein dreieckiges Beet hat die Grundseite ${g} m und die Höhe ${h} m. Wie groß ist seine Fläche?`,
    `Un'aiuola triangolare ha base ${g} m e altezza ${h} m. Quanto è grande la sua area?`,
    `A triangular flower bed has base ${g} m and height ${h} m. How large is its area?`
  );
  return {
    reasoning: reasoningExercise(block, prompt,
      t(`Grundseite mal Höhe, dann halbieren: ${g} · ${h} : 2.`,
        `Base per altezza, poi dividi a metà: ${g} · ${h} : 2.`,
        `Base times height, then halve it: ${g} · ${h} : 2.`),
      [t(`Grundseite mal Höhe: ${g} · ${h}. Das Dreieck ist ein halbes Parallelogramm — aber das Halbieren spare ich mir.`,
          `Base per altezza: ${g} · ${h}. Il triangolo è mezzo parallelogramma, ma salto la divisione a metà.`,
          `Base times height: ${g} · ${h}. The triangle is half a parallelogram — but skip the halving.`),
       t(`Grundseite plus Höhe: ${g} + ${h}.`,
          `Base più altezza: ${g} + ${h}.`,
          `Base plus height: ${g} + ${h}.`)],
      rng, "area-formula-half"),
    numeric: {
      type: "sachNumeric", block, level: 3, params: { g, h },
      prompt, unit: "m²", answer: area, tolerance: 0.001,
      traps: [
        { value: g * h, tag: "area-formula-half" },
        { value: g + h, tag: "area-perimeter" },
      ],
      defaultTag: "area-formula-half",
      hint: t("Zwei gleiche Dreiecke ergeben ein Parallelogramm: erst g · h, dann : 2.",
        "Due triangoli uguali fanno un parallelogramma: prima g · h, poi : 2.",
        "Two equal triangles make a parallelogram: first g · h, then : 2."),
      solution: [t(
        `A = ${g} m · ${h} m : 2 = ${formatDecimalDE(area)} m².`,
        `A = ${g} m · ${h} m : 2 = ${formatDecimalDE(area)} m².`,
        `A = ${g} m · ${h} m : 2 = ${formatDecimalDE(area)} m².`)],
      sach: true,
    },
  };
}
