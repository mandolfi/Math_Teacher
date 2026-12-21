// Adapter: esercizi fase 1 (lib/math.ts) nel contratto unificato fase 2.
import { formatDE, generateExercise, type Exercise, type ExerciseType } from "../math.ts";
import type { L, Lang } from "../i18n.ts";
import { t } from "../types.ts";
import type { ExerciseDef, GenExercise } from "../exercise-types.ts";

const placeNames: Record<number, L> = {
  10: t("Zehner", "decine", "tens"),
  100: t("Hunderter", "centinaia", "hundreds"),
  1000: t("Tausender", "migliaia", "thousands"),
  10000: t("Zehntausender", "decine di migliaia", "ten-thousands"),
};
const posNames: L[] = [
  t("Einerstelle", "posizione delle unità", "ones place"),
  t("Zehnerstelle", "posizione delle decine", "tens place"),
  t("Hunderterstelle", "posizione delle centinaia", "hundreds place"),
  t("Tausenderstelle", "posizione delle migliaia", "thousands place"),
  t("Zehntausenderstelle", "posizione delle decine di migliaia", "ten-thousands place"),
  t("Hunderttausenderstelle", "posizione delle centinaia di migliaia", "hundred-thousands place"),
  t("Millionenstelle", "posizione dei milioni", "millions place"),
];

function prompt(ex: Exercise): L {
  const p = ex.params as Record<string, number>;
  switch (ex.type) {
    case "placeValue":
      return t(
        `Welchen Wert hat die Ziffer ${p.digit} in der Zahl ${formatDE(p.n)}? (Sie steht an der ${posNames[p.pos].de}.)`,
        `Che valore ha la cifra ${p.digit} nel numero ${formatDE(p.n)}? (Sta nella ${posNames[p.pos].it}.)`,
        `What is the value of the digit ${p.digit} in ${formatDE(p.n)}? (It is in the ${posNames[p.pos].en}.)`
      );
    case "rounding":
      return t(
        `Runde ${formatDE(p.n)} auf ${placeNames[p.place].de}.`,
        `Arrotonda ${formatDE(p.n)} alle ${placeNames[p.place].it}.`,
        `Round ${formatDE(p.n)} to the nearest ${placeNames[p.place].en}.`
      );
    case "compare":
      return t("Welche Zahl ist größer?", "Quale numero è più grande?", "Which number is bigger?");
    case "betrag":
      return p.inverse === 1
        ? t(
            `Eine negative Zahl hat den Betrag ${formatDE(p.n)}. Welche Zahl ist es?`,
            `Un numero negativo ha Betrag ${formatDE(p.n)}. Che numero è?`,
            `A negative number has Betrag ${formatDE(p.n)}. Which number is it?`
          )
        : t(
            `Wie groß ist der Betrag von ${formatDE(p.n)}? Schreibe |${formatDE(p.n)}| = ?`,
            `Quanto vale il Betrag di ${formatDE(p.n)}? Scrivi |${formatDE(p.n)}| = ?`,
            `What is the Betrag of ${formatDE(p.n)}? Write |${formatDE(p.n)}| = ?`
          );
    case "numberLine":
      return t(
        `Welche Zahl steht am markierten Punkt? (Jeder Strich ist ${formatDE(p.step)} wert.)`,
        `Che numero c'è nel punto segnato? (Ogni segno vale ${formatDE(p.step)}.)`,
        `Which number is at the marked point? (Each tick is worth ${formatDE(p.step)}.)`
      );
    case "order":
      return t(
        "Welche Reihe ist richtig geordnet — von der kleinsten zur größten Zahl?",
        "Quale serie è ordinata bene — dal numero più piccolo al più grande?",
        "Which row is ordered correctly — from smallest to biggest?"
      );
  }
}

function hint(ex: Exercise): L {
  const p = ex.params as Record<string, number>;
  switch (ex.type) {
    case "placeValue":
      return t(
        `Zähle die Stellen von rechts. Die ${p.digit} steht an der ${posNames[p.pos].de} — multipliziere sie mit dem Wert dieser Stelle.`,
        `Conta le posizioni da destra. Il ${p.digit} sta nella ${posNames[p.pos].it}: moltiplicalo per il valore di quella posizione.`,
        `Count places from the right. The ${p.digit} is in the ${posNames[p.pos].en} — multiply it by that place's value.`
      );
    case "rounding":
      return t(
        `Markiere die ${placeNames[p.place].de}stelle in ${formatDE(p.n)} und schau nur auf die Ziffer direkt rechts davon.`,
        `Segna la posizione delle ${placeNames[p.place].it} in ${formatDE(p.n)} e guarda solo la cifra subito a destra.`,
        `Mark the ${placeNames[p.place].en} place in ${formatDE(p.n)} and look only at the digit directly to its right.`
      );
    case "compare":
    case "order":
      return t(
        "Stell dir die Zahlen auf der Zahlengeraden vor: Weiter rechts heißt größer. Bei Negativen ist −2 größer als −9.",
        "Immagina i numeri sulla retta: più a destra significa più grande. Tra i negativi, −2 è più grande di −9.",
        "Picture the numbers on the number line: further right means bigger. Among negatives, −2 is bigger than −9."
      );
    case "betrag":
      return t(
        "Der Betrag ist der Abstand zur Null. Zähle die Schritte bis zur Null — das Vorzeichen fällt weg.",
        "Il Betrag è la distanza dallo zero. Conta i passi fino allo zero — il segno sparisce.",
        "The Betrag is the distance from zero. Count the steps to zero — the sign disappears."
      );
    case "numberLine":
      return t(
        `Starte beim linken Wert ${formatDE(p.min)} und gehe Strich für Strich: Jeder Strich addiert ${formatDE(p.step)}.`,
        `Parti dal valore a sinistra, ${formatDE(p.min)}, e avanza segno per segno: ogni segno aggiunge ${formatDE(p.step)}.`,
        `Start at the left-hand value ${formatDE(p.min)} and move tick by tick: each tick adds ${formatDE(p.step)}.`
      );
  }
}

function solution(ex: Exercise): L[] {
  const p = ex.params as Record<string, number>;
  const one = (s: string) => t(s, s, s);
  switch (ex.type) {
    case "placeValue":
      return [one(`${p.digit} · ${formatDE(10 ** p.pos)} = ${formatDE(ex.answer)}`)];
    case "rounding": {
      const right = Math.floor(p.n / (p.place / 10)) % 10;
      return [t(
        `Rechts von der Rundungsstelle steht ${right} → ${right >= 5 ? "aufrunden" : "abrunden"}: ${formatDE(p.n)} ≈ ${formatDE(ex.answer)}`,
        `A destra della posizione c'è ${right} → arrotonda ${right >= 5 ? "su" : "giù"}: ${formatDE(p.n)} ≈ ${formatDE(ex.answer)}`,
        `Right of the rounding place is ${right} → round ${right >= 5 ? "up" : "down"}: ${formatDE(p.n)} ≈ ${formatDE(ex.answer)}`
      )];
    }
    case "compare": {
      const opts = ex.options as number[];
      return [one(`${formatDE(Math.max(...opts))} > ${formatDE(Math.min(...opts))}`)];
    }
    case "betrag":
      return [one(p.inverse === 1 ? `|${formatDE(ex.answer)}| = ${formatDE(p.n)}` : `|${formatDE(p.n)}| = ${formatDE(ex.answer)}`)];
    case "numberLine":
      return [one(`${formatDE(p.min)} + ${p.k} · ${formatDE(p.step)} = ${formatDE(ex.answer)}`)];
    case "order":
      return [one(((ex.options as number[][])[ex.answer]).map(formatDE).join(" < "))];
  }
}

const defaultTags: Record<ExerciseType, GenExercise["defaultTag"]> = {
  placeValue: "place-value",
  rounding: "rounding-place",
  compare: "negative-order",
  betrag: "betrag-confusion",
  numberLine: "scale",
  order: "negative-order",
};

function adapt(ex: Exercise): GenExercise {
  const p = ex.params as Record<string, number>;
  return {
    type: ex.type,
    block: "5.1.1",
    level: ex.level,
    params: ex.params as Record<string, number | number[]>,
    prompt: prompt(ex),
    visual: ex.type === "numberLine"
      ? { kind: "line", min: p.min, max: p.max, step: p.step, markers: [{ v: ex.answer, tone: "b", label: "?" }] }
      : undefined,
    options: ex.options?.map((o) =>
      Array.isArray(o) ? o.map(formatDE).join("  <  ") : formatDE(o)
    ),
    answer: ex.answer,
    traps: ex.traps,
    defaultTag: defaultTags[ex.type],
    hint: hint(ex),
    solution: solution(ex),
  };
}

const names: Record<ExerciseType, L> = {
  placeValue: t("Stellenwert", "Valore posizionale", "Place value"),
  rounding: t("Runden", "Arrotondamento (Runden)", "Rounding (Runden)"),
  compare: t("Vergleichen", "Confrontare", "Comparing"),
  betrag: t("Betrag", "Betrag", "Betrag"),
  numberLine: t("Zahlengerade", "Retta numerica", "Number line"),
  order: t("Ordnen", "Ordinare", "Ordering"),
};

export const defs511: ExerciseDef[] = (Object.keys(names) as ExerciseType[]).map((type) => ({
  type,
  block: "5.1.1",
  name: names[type],
  generate: (level, rng) => adapt(generateExercise(type, level, rng)),
}));
