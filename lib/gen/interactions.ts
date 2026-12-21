// Nuovi tipi di interazione fase 4 (tap-to-order, Zahlengerade, matching,
// tabella) applicati a più blocchi. answer = score pieno (order/match/
// table) oppure valore target (line); valutazione pura in lib/game.ts,
// rendering in components/inputs/*. Exam mode: stesso rendering, un tentativo.
import { formatDE, formatDecimalDE, ri2, shuffleArr, type Rng } from "../math.ts";
import { t } from "../types.ts";
import type { ExerciseDef, ExerciseLevel, GenExercise, TapItem } from "../exercise-types.ts";
import { cleanTraps } from "./phase4-shared.ts";

const numItem = (v: number): TapItem => ({
  id: `n${v}`,
  label: t(formatDE(v), formatDE(v), formatDE(v)),
});

// 5.1.1 tap-to-order: negative Zahlen der Größe nach antippen
function genOrderTap(level: ExerciseLevel, rng: Rng): GenExercise {
  const count = level === 1 ? 4 : level === 2 ? 5 : 6;
  const range = level === 1 ? 12 : level === 2 ? 40 : level === 3 ? 90 : 250;
  const set = new Set<number>();
  while (set.size < count) {
    const v = ri2(rng, -range, range);
    if (v !== 0) set.add(v);
  }
  const nums = [...set];
  const sorted = [...nums].sort((a, b) => a - b);
  const items = shuffleArr(nums.map(numItem), rng);
  return {
    type: "orderTap", block: "5.1.1", level,
    params: { nums },
    prompt: t(
      "Tippe die Zahlen der Reihe nach an: von der kleinsten zur größten. Weiter links auf der Zahlengeraden heißt kleiner — auch bei Minus!",
      "Tocca i numeri in ordine: dal più piccolo al più grande. Più a sinistra sulla retta significa più piccolo, anche con il meno!",
      "Tap the numbers in order: from smallest to biggest. Further left on the number line means smaller — also with minus signs!"
    ),
    interaction: { kind: "order", items, correctOrder: sorted.map((v) => `n${v}`) },
    answer: count,
    traps: [],
    defaultTag: "negative-order",
    hint: t(
      "Bei negativen Zahlen ist der größere Betrag die kleinere Zahl: −9 < −2.",
      "Tra i numeri negativi, il Betrag più grande è il numero più piccolo: −9 < −2.",
      "Among negative numbers, the bigger Betrag is the smaller number: −9 < −2."
    ),
    solution: [
      t(`Richtig geordnet: ${sorted.map(formatDE).join(" < ")}.`,
        `Ordine giusto: ${sorted.map(formatDE).join(" < ")}.`,
        `Correct order: ${sorted.map(formatDE).join(" < ")}.`),
    ],
  };
}

// 5.1.2 Zahlengerade: Temperatur positionieren (tippen/Schieberegler)
function genLineTap(level: ExerciseLevel, rng: Rng): GenExercise {
  const cfg = level === 1 ? { min: -10, max: 10, step: 1 }
    : level === 2 ? { min: -20, max: 20, step: 2 }
    : level === 3 ? { min: -30, max: 30, step: 5 }
    : { min: -50, max: 50, step: 5 };
  const ticks = Math.round((cfg.max - cfg.min) / cfg.step);
  const k = ri2(rng, 1, ticks - 1);
  const target = cfg.min + k * cfg.step;
  return {
    type: "lineTap", block: "5.1.2", level,
    params: { min: cfg.min, max: cfg.max, step: cfg.step, target },
    prompt: t(
      `Stelle die Temperatur ${formatDE(target)} °C auf der Zahlengeraden ein. Tippe auf die Gerade oder benutze den Schieberegler. Jeder Strich ist ${cfg.step} Grad wert.`,
      `Posiziona la temperatura ${formatDE(target)} °C sulla retta numerica. Tocca la retta o usa il cursore. Ogni segno vale ${cfg.step} gradi.`,
      `Place the temperature ${formatDE(target)} °C on the number line. Tap the line or use the slider. Each tick is worth ${cfg.step} degrees.`
    ),
    interaction: { kind: "line", min: cfg.min, max: cfg.max, step: cfg.step, target, unit: "°C" },
    answer: target,
    unit: "°C",
    traps: cleanTraps(target, [
      { value: target + cfg.step, tag: "scale" },
      { value: target - cfg.step, tag: "scale" },
      { value: -target, tag: "negative-order" },
    ]),
    defaultTag: "scale",
    hint: t(
      "Suche erst die Null, dann zähle die Striche in die richtige Richtung: Minus ist links von der Null.",
      "Cerca prima lo zero, poi conta i segni nella direzione giusta: il meno è a sinistra dello zero.",
      "Find zero first, then count ticks in the right direction: minus is left of zero."
    ),
    solution: [
      t(`${formatDE(target)} °C liegt ${Math.abs(target / cfg.step)} Striche ${target < 0 ? "links" : "rechts"} von der Null (jeder Strich ${cfg.step} Grad).`,
        `${formatDE(target)} °C sta ${Math.abs(target / cfg.step)} segni a ${target < 0 ? "sinistra" : "destra"} dello zero (ogni segno ${cfg.step} gradi).`,
        `${formatDE(target)} °C is ${Math.abs(target / cfg.step)} ticks to the ${target < 0 ? "left" : "right"} of zero (each tick ${cfg.step} degrees).`),
    ],
  };
}

// 5.2 matching: Winkelname <-> Gradzahl-Bereich
function genMatchAngles(level: ExerciseLevel, rng: Rng): GenExercise {
  const all: { id: string; name: ReturnType<typeof t>; range: string }[] = [
    { id: "spitz", name: t("spitzer Winkel", "angolo acuto", "acute angle"), range: "0°–90°" },
    { id: "recht", name: t("rechter Winkel", "angolo retto", "right angle"), range: "90°" },
    { id: "stumpf", name: t("stumpfer Winkel", "angolo ottuso", "obtuse angle"), range: "90°–180°" },
    { id: "gestreckt", name: t("gestreckter Winkel", "angolo piatto", "straight angle"), range: "180°" },
    { id: "ueberstumpf", name: t("überstumpfer Winkel", "angolo concavo", "reflex angle"), range: "180°–360°" },
  ];
  const count = level === 1 ? 3 : level === 2 ? 4 : 5;
  const chosen = shuffleArr(all, rng).slice(0, count);
  const left = shuffleArr(chosen.map((c) => ({ id: c.id, label: c.name })), rng);
  const right = shuffleArr(
    chosen.map((c) => ({ id: `r-${c.id}`, label: t(c.range, c.range, c.range) })), rng
  );
  const pairs = Object.fromEntries(chosen.map((c) => [c.id, `r-${c.id}`]));
  return {
    type: "matchAngles", block: "5.2", level,
    params: { ids: chosen.map((c) => c.id).join(",") },
    prompt: t(
      "Verbinde jeden Winkelnamen mit der passenden Gradzahl. Tippe erst links, dann rechts.",
      "Collega ogni nome di angolo con i gradi giusti. Tocca prima a sinistra, poi a destra.",
      "Match each angle name with the right number of degrees. Tap left first, then right."
    ),
    interaction: { kind: "match", left, right, pairs },
    answer: count,
    traps: [],
    defaultTag: "angle-scale",
    hint: t(
      "Merke dir die Anker: rechter Winkel 90°, gestreckter Winkel 180°. Alles andere liegt dazwischen oder darüber.",
      "Ricorda gli ancoraggi: angolo retto 90°, angolo piatto 180°. Il resto sta in mezzo o sopra.",
      "Remember the anchors: right angle 90°, straight angle 180°. Everything else is between or above."
    ),
    solution: chosen.map((c) => t(
      `${c.name.de}: ${c.range}`, `${c.name.it}: ${c.range}`, `${c.name.en}: ${c.range}`
    )),
  };
}

// 5.3.2 matching: Term <-> Ergebnis (Punkt vor Strich)
function genMatchTerms(level: ExerciseLevel, rng: Rng): GenExercise {
  const count = level === 1 ? 3 : 4;
  const seen = new Set<number>();
  const rows: { id: string; expr: string; value: number }[] = [];
  let guard = 0;
  while (rows.length < count && guard++ < 100) {
    const a = ri2(rng, 2, level >= 3 ? 15 : 9);
    const b = ri2(rng, 2, 9);
    const c = ri2(rng, 1, 20);
    const kind = ri2(rng, 0, 2);
    const expr = kind === 0 ? `${c} + ${a} · ${b}` : kind === 1 ? `${a} · ${b} − ${c}` : `(${c} + ${a}) · ${b}`;
    const value = kind === 0 ? c + a * b : kind === 1 ? a * b - c : (c + a) * b;
    if (seen.has(value)) continue;
    seen.add(value);
    rows.push({ id: `t${rows.length}`, expr, value });
  }
  const left = shuffleArr(rows.map((r) => ({ id: r.id, label: t(r.expr, r.expr, r.expr) })), rng);
  const right = shuffleArr(
    rows.map((r) => ({ id: `v-${r.id}`, label: t(formatDE(r.value), formatDE(r.value), formatDE(r.value)) })), rng
  );
  return {
    type: "matchTerms", block: "5.3.2", level,
    params: { values: rows.map((r) => r.value) },
    prompt: t(
      "Verbinde jeden Term mit seinem Ergebnis. Punkt vor Strich, Klammer zuerst!",
      "Collega ogni termine con il suo risultato. Moltiplicazioni prima, parentesi prima di tutto!",
      "Match each term with its result. Multiplication first, brackets before everything!"
    ),
    interaction: {
      kind: "match", left, right,
      pairs: Object.fromEntries(rows.map((r) => [r.id, `v-${r.id}`])),
    },
    answer: rows.length,
    traps: [],
    defaultTag: "precedence-left-right",
    hint: t(
      "Rechne jeden Term einzeln: erst Klammer, dann · und :, dann + und −.",
      "Calcola ogni termine da solo: prima parentesi, poi · e :, poi + e −.",
      "Work out each term on its own: brackets first, then · and :, then + and −."
    ),
    solution: rows.map((r) => t(`${r.expr} = ${r.value}`, `${r.expr} = ${r.value}`, `${r.expr} = ${r.value}`)),
  };
}

// 5.4.1 Tabelle: Dreisatz-Tabelle vervollständigen
function genTableDreisatz(level: ExerciseLevel, rng: Rng): GenExercise {
  const per = [0.5, 1.5, 2, 2.5, 3, 4][ri2(rng, 0, 5)]; // € pro Stück
  const givenN = ri2(rng, 2, 5);
  const askN = [givenN + ri2(rng, 1, 4), givenN * 2, ri2(rng, 6, level === 4 ? 16 : 12)];
  const uniqueAsk = [...new Set(askN)].filter((n) => n !== givenN && n !== 1);
  const rows: (string | null)[][] = [
    ["1", null],
    [String(givenN), formatDecimalDE(per * givenN)],
    ...uniqueAsk.map((n) => [String(n), null] as (string | null)[]),
  ];
  const blanks = [
    { row: 0, col: 1, answer: per, tolerance: 0.001 },
    ...uniqueAsk.map((n, i) => ({ row: i + 2, col: 1, answer: per * n, tolerance: 0.001 })),
  ];
  return {
    type: "tableDreisatz", block: "5.4.1", level, sach: true,
    params: { per, givenN, ask: uniqueAsk },
    prompt: t(
      `Vervollständige die Dreisatz-Tabelle: ${givenN} Stück kosten ${formatDecimalDE(per * givenN)} €. Fülle alle leeren Zellen aus (Preis in €, Komma erlaubt).`,
      `Completa la tabella del Dreisatz: ${givenN} pezzi costano ${formatDecimalDE(per * givenN)} €. Riempi tutte le caselle vuote (prezzo in €, virgola ammessa).`,
      `Complete the Dreisatz table: ${givenN} items cost ${formatDecimalDE(per * givenN)} €. Fill in every empty cell (price in €, comma allowed).`
    ),
    interaction: {
      kind: "table",
      columns: [
        t("Stück", "Pezzi", "Items"),
        t("Preis (€)", "Prezzo (€)", "Price (€)"),
      ],
      rows, blanks,
    },
    answer: blanks.length,
    traps: [],
    defaultTag: "dreisatz-inverse",
    hint: t(
      "Erst auf 1 Stück herunterrechnen (teilen), dann auf die gesuchte Anzahl hoch (malnehmen).",
      "Prima scendi a 1 pezzo (dividi), poi sali alla quantità cercata (moltiplica).",
      "First scale down to 1 item (divide), then up to the amount you need (multiply)."
    ),
    solution: [
      t(`1 Stück: ${formatDecimalDE(per * givenN)} € : ${givenN} = ${formatDecimalDE(per)} €.`,
        `1 pezzo: ${formatDecimalDE(per * givenN)} € : ${givenN} = ${formatDecimalDE(per)} €.`,
        `1 item: ${formatDecimalDE(per * givenN)} € : ${givenN} = ${formatDecimalDE(per)} €.`),
      ...uniqueAsk.map((n) => t(
        `${n} Stück: ${n} · ${formatDecimalDE(per)} € = ${formatDecimalDE(per * n)} €.`,
        `${n} pezzi: ${n} · ${formatDecimalDE(per)} € = ${formatDecimalDE(per * n)} €.`,
        `${n} items: ${n} · ${formatDecimalDE(per)} € = ${formatDecimalDE(per * n)} €.`
      )),
    ],
  };
}

// 5.4.2 Tabelle: Rechtecke — Fläche und Umfang vervollständigen
function genTableRect(level: ExerciseLevel, rng: Rng): GenExercise {
  const rects = [0, 1, 2].map(() => ({
    w: ri2(rng, 3, level === 4 ? 18 : 12),
    h: ri2(rng, 2, level === 4 ? 14 : 10),
  }));
  // Zeile 0: Fläche gesucht; Zeile 1: Umfang gesucht; Zeile 2: beides
  const rows: (string | null)[][] = rects.map((r, i) => [
    `${r.w} cm`, `${r.h} cm`,
    i === 1 ? `${r.w * r.h} cm²` : null,
    i === 0 ? `${2 * (r.w + r.h)} cm` : null,
  ]);
  const blanks = [
    { row: 0, col: 2, answer: rects[0].w * rects[0].h },
    { row: 1, col: 3, answer: 2 * (rects[1].w + rects[1].h) },
    { row: 2, col: 2, answer: rects[2].w * rects[2].h },
    { row: 2, col: 3, answer: 2 * (rects[2].w + rects[2].h) },
  ];
  return {
    type: "tableRect", block: "5.4.2", level,
    params: { ws: rects.map((r) => r.w), hs: rects.map((r) => r.h) },
    prompt: t(
      "Vervollständige die Tabelle zu den Rechtecken: Flächeninhalt A und Umfang U. Nur die Zahl eintragen, ohne Einheit.",
      "Completa la tabella dei rettangoli: area A e perimetro U. Scrivi solo il numero, senza unità.",
      "Complete the rectangle table: area A and perimeter U. Enter just the number, without the unit."
    ),
    interaction: {
      kind: "table",
      columns: [
        t("Länge", "Lunghezza", "Length"),
        t("Breite", "Larghezza", "Width"),
        t("A (cm²)", "A (cm²)", "A (cm²)"),
        t("U (cm)", "U (cm)", "U (cm)"),
      ],
      rows, blanks,
    },
    answer: blanks.length,
    traps: [],
    defaultTag: "area-perimeter",
    hint: t(
      "A = Länge · Breite (Fläche darin). U = 2 · (Länge + Breite) (Zaun drumherum). Nicht vertauschen!",
      "A = lunghezza · larghezza (superficie dentro). U = 2 · (lunghezza + larghezza) (recinzione intorno). Non scambiarli!",
      "A = length · width (floor inside). U = 2 · (length + width) (fence around). Don't swap them!"
    ),
    solution: rects.map((r) => t(
      `${r.w} cm × ${r.h} cm: A = ${r.w} · ${r.h} = ${r.w * r.h} cm², U = 2 · (${r.w} + ${r.h}) = ${2 * (r.w + r.h)} cm.`,
      `${r.w} cm × ${r.h} cm: A = ${r.w} · ${r.h} = ${r.w * r.h} cm², U = 2 · (${r.w} + ${r.h}) = ${2 * (r.w + r.h)} cm.`,
      `${r.w} cm × ${r.h} cm: A = ${r.w} · ${r.h} = ${r.w * r.h} cm², U = 2 · (${r.w} + ${r.h}) = ${2 * (r.w + r.h)} cm.`
    )),
  };
}

export const interactionDefs: ExerciseDef<ExerciseLevel>[] = [
  { type: "orderTap", block: "5.1.1", maxLevel: 4,
    name: t("Ordnen durch Tippen", "Ordina toccando", "Order by tapping"), generate: genOrderTap },
  { type: "lineTap", block: "5.1.2", maxLevel: 4,
    name: t("Zahlengerade stellen", "Posiziona sulla retta", "Place on the number line"), generate: genLineTap },
  { type: "matchAngles", block: "5.2", maxLevel: 4,
    name: t("Winkel zuordnen", "Abbina gli angoli", "Match the angles"), generate: genMatchAngles },
  { type: "matchTerms", block: "5.3.2", maxLevel: 4,
    name: t("Terme zuordnen", "Abbina i termini", "Match the terms"), generate: genMatchTerms },
  { type: "tableDreisatz", block: "5.4.1", sach: true, maxLevel: 4,
    name: t("Dreisatz-Tabelle", "Tabella Dreisatz", "Dreisatz table"), generate: genTableDreisatz },
  { type: "tableRect", block: "5.4.2", maxLevel: 4,
    name: t("Rechteck-Tabelle", "Tabella rettangoli", "Rectangle table"), generate: genTableRect },
];
