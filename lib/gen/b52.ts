// Esercizi blocco 5.2 — Geometrische Figuren und Lagebeziehungen.
// Trappole diagnostiche: coordinate invertite (y|x), scala sbagliata del
// Geodreieck (supplementare 180−α), inclusione invertita tra quadrilateri,
// parallel/senkrecht confusi, Abstand non perpendicolare (diagonale).
import { ri2, shuffleArr, type ErrorTag, type Rng } from "../math.ts";
import { t } from "../types.ts";
import type { ExerciseDef, GenExercise } from "../exercise-types.ts";

const BLOCK = "5.2";

/** Costruisce opzioni mescolate; i distrattori portano il tag diagnostico. */
function makeOptions(
  correct: string,
  distractors: { text: string; tag: ErrorTag }[],
  rng: Rng
): { options: string[]; answer: number; traps: { value: number; tag: ErrorTag }[] } {
  const items = [
    { text: correct, tag: null as ErrorTag | null },
    ...distractors.filter((d, i) => d.text !== correct && distractors.findIndex((e) => e.text === d.text) === i),
  ];
  const shuffled = shuffleArr(items, rng);
  return {
    options: shuffled.map((i) => i.text),
    answer: shuffled.findIndex((i) => i.tag === null),
    traps: shuffled
      .map((i, idx) => (i.tag ? { value: idx, tag: i.tag } : null))
      .filter((x): x is { value: number; tag: ErrorTag } => x !== null),
  };
}

const pt = (x: number, y: number) => `(${x}|${y})`;

// ---------------------------------------------------------------- coordinates
function genCoordinates(level: 1 | 2 | 3, rng: Rng): GenExercise {
  if (level === 1) {
    // leggere un punto: trappola (y|x)
    let x = ri2(rng, 1, 6), y = ri2(rng, 1, 6);
    if (x === y) y = y === 6 ? y - 1 : y + 1;
    const o = makeOptions(pt(x, y), [
      { text: pt(y, x), tag: "coordinate-swap" },
      { text: pt(x === 6 ? x - 1 : x + 1, y), tag: "generic" },
      { text: pt(x, y === 6 ? y - 1 : y + 1), tag: "generic" },
    ], rng);
    return {
      type: "coordinates", block: BLOCK, level,
      params: { variant: "read", x, y },
      prompt: t(
        "Lies die Koordinaten von Punkt P ab. Denk dran: erst rechts (x), dann hoch (y).",
        "Leggi le coordinate del punto P. Ricorda: prima a destra (x), poi in alto (y).",
        "Read the coordinates of point P. Remember: right first (x), then up (y)."
      ),
      visual: { kind: "coord", points: [{ x, y, label: "P", tone: "b" }], max: 6 },
      ...o,
      defaultTag: "coordinate-swap",
      hint: t(
        `Gehe vom Ursprung zuerst waagerecht bis unter P — das ist x. Dann senkrecht nach oben — das ist y.`,
        `Dall'origine vai prima in orizzontale fin sotto P — quella è x. Poi in verticale in alto — quella è y.`,
        `From the origin go horizontally first until you are below P — that is x. Then straight up — that is y.`
      ),
      solution: [
        t(`x-Koordinate (nach rechts): ${x}`, `Coordinata x (a destra): ${x}`, `x-coordinate (to the right): ${x}`),
        t(`y-Koordinate (nach oben): ${y}`, `Coordinata y (in alto): ${y}`, `y-coordinate (upwards): ${y}`),
        t(`P${pt(x, y)} — nicht P${pt(y, x)}!`, `P${pt(x, y)} — non P${pt(y, x)}!`, `P${pt(x, y)} — not P${pt(y, x)}!`),
      ],
    };
  }
  if (level === 2) {
    // posizionare: quale punto candidato è P(x|y)? trappola = punto (y|x)
    let x = ri2(rng, 1, 6), y = ri2(rng, 1, 6);
    if (x === y) y = y === 6 ? y - 2 : y + 1;
    const cand: [number, number][] = [[x, y], [y, x]];
    const pool: [number, number][] = [];
    for (let i = 1; i <= 6; i++) for (let j = 1; j <= 6; j++)
      if (!cand.some(([a, b]) => a === i && b === j)) pool.push([i, j]);
    const shuffledPool = shuffleArr(pool, rng);
    // preferisci candidati vicini (stessa x o stessa y) per renderlo non banale
    const near = shuffledPool.filter(([a, b]) => a === x || b === y);
    const rest = shuffledPool.filter(([a, b]) => a !== x && b !== y);
    cand.push(near[0] ?? rest[0], near[1] ?? rest[1]);
    const order = shuffleArr(cand.map((c, i) => ({ c, correct: i === 0, swapped: i === 1 })), rng);
    const letters = ["A", "B", "C", "D"];
    const answer = order.findIndex((e) => e.correct);
    const swapIdx = order.findIndex((e) => e.swapped);
    return {
      type: "coordinates", block: BLOCK, level,
      params: {
        variant: "place", x, y,
        candidates: order.flatMap((e) => [e.c[0], e.c[1]]),
      },
      prompt: t(
        `Welcher der vier Punkte ist P${pt(x, y)}?`,
        `Quale dei quattro punti è P${pt(x, y)}?`,
        `Which of the four points is P${pt(x, y)}?`
      ),
      visual: {
        kind: "coord",
        points: order.map((e, i) => ({ x: e.c[0], y: e.c[1], label: letters[i], tone: (["a", "b", "c", "a"] as const)[i] })),
        max: 6,
      },
      options: letters,
      answer,
      traps: [{ value: swapIdx, tag: "coordinate-swap" }],
      defaultTag: "coordinate-swap",
      hint: t(
        `Suche den Punkt, der ${x} Schritte rechts und ${y} Schritte über dem Ursprung liegt. Der Punkt ${pt(y, x)} ist die Falle!`,
        `Cerca il punto che sta ${x} passi a destra e ${y} passi sopra l'origine. Il punto ${pt(y, x)} è la trappola!`,
        `Find the point that is ${x} steps right and ${y} steps above the origin. The point ${pt(y, x)} is the trap!`
      ),
      solution: [
        t(
          `P${pt(x, y)}: ${x} nach rechts, ${y} nach oben.`,
          `P${pt(x, y)}: ${x} a destra, ${y} in alto.`,
          `P${pt(x, y)}: ${x} to the right, ${y} up.`
        ),
        t(
          `Das ist Punkt ${letters[answer]}. Punkt ${letters[swapIdx]} wäre P${pt(y, x)} — x und y vertauscht.`,
          `È il punto ${letters[answer]}. Il punto ${letters[swapIdx]} sarebbe P${pt(y, x)} — x e y scambiati.`,
          `That is point ${letters[answer]}. Point ${letters[swapIdx]} would be P${pt(y, x)} — x and y swapped.`
        ),
      ],
    };
  }
  // livello 3: traslazione di un punto
  let px = 0, py = 0, dx = 0, dy = 0, qx = 0, qy = 0;
  for (let tries = 0; tries < 200; tries++) {
    px = ri2(rng, 1, 6); py = ri2(rng, 1, 6);
    dx = ri2(rng, -3, 3); dy = ri2(rng, -3, 3);
    if (dx === 0 || dy === 0 || Math.abs(dx) === Math.abs(dy)) continue;
    qx = px + dx; qy = py + dy;
    if (qx < 0 || qx > 8 || qy < 0 || qy > 8 || qx === qy) continue;
    break;
  }
  const dir = (d: number, pos: [string, string, string], neg: [string, string, string]) =>
    d > 0 ? `${d} ${pos[0]}` : `${-d} ${neg[0]}`;
  const phraseDe = `${dir(dx, ["nach rechts", "", ""], ["nach links", "", ""])} und ${dir(dy, ["nach oben", "", ""], ["nach unten", "", ""])}`;
  const phraseIt = `${Math.abs(dx)} ${dx > 0 ? "a destra" : "a sinistra"} e ${Math.abs(dy)} ${dy > 0 ? "in alto" : "in basso"}`;
  const phraseEn = `${Math.abs(dx)} ${dx > 0 ? "to the right" : "to the left"} and ${Math.abs(dy)} ${dy > 0 ? "up" : "down"}`;
  const allDistractors: { text: string; tag: ErrorTag }[] = [
    { text: pt(qy, qx), tag: "coordinate-swap" },
    { text: pt(px + dy, py + dx), tag: "coordinate-swap" },
    { text: pt(qx, py), tag: "generic" },
    { text: pt(px, qy), tag: "generic" },
    { text: pt(px - dx, py - dy), tag: "generic" },
  ];
  const distractors = allDistractors.filter((d) => {
    const m = d.text.match(/\((-?\d+)\|(-?\d+)\)/);
    return m && Number(m[1]) >= 0 && Number(m[1]) <= 8 && Number(m[2]) >= 0 && Number(m[2]) <= 8;
  });
  const o = makeOptions(pt(qx, qy), distractors.slice(0, 3), rng);
  return {
    type: "coordinates", block: BLOCK, level,
    params: { variant: "shift", px, py, dx, dy, x: qx, y: qy },
    prompt: t(
      `Punkt P${pt(px, py)} wird verschoben: ${phraseDe}. Wo landet er? Nenne die neuen Koordinaten.`,
      `Il punto P${pt(px, py)} viene spostato: ${phraseIt}. Dove arriva? Indica le nuove coordinate.`,
      `Point P${pt(px, py)} is moved: ${phraseEn}. Where does it land? Give the new coordinates.`
    ),
    visual: { kind: "coord", points: [{ x: px, y: py, label: "P", tone: "b" }], max: 8 },
    ...o,
    defaultTag: "coordinate-swap",
    hint: t(
      "Rechts/links verändert nur die x-Koordinate, oben/unten nur die y-Koordinate.",
      "Destra/sinistra cambia solo la coordinata x, alto/basso solo la coordinata y.",
      "Right/left changes only the x-coordinate, up/down only the y-coordinate."
    ),
    solution: [
      t(
        `x: ${px} ${dx > 0 ? "+" : "−"} ${Math.abs(dx)} = ${qx}`,
        `x: ${px} ${dx > 0 ? "+" : "−"} ${Math.abs(dx)} = ${qx}`,
        `x: ${px} ${dx > 0 ? "+" : "−"} ${Math.abs(dx)} = ${qx}`
      ),
      t(
        `y: ${py} ${dy > 0 ? "+" : "−"} ${Math.abs(dy)} = ${qy}`,
        `y: ${py} ${dy > 0 ? "+" : "−"} ${Math.abs(dy)} = ${qy}`,
        `y: ${py} ${dy > 0 ? "+" : "−"} ${Math.abs(dy)} = ${qy}`
      ),
      t(`Neuer Punkt: ${pt(qx, qy)}`, `Nuovo punto: ${pt(qx, qy)}`, `New point: ${pt(qx, qy)}`),
    ],
  };
}

// ---------------------------------------------------------------- angleMeasure
function genAngleMeasure(level: 1 | 2 | 3, rng: Rng): GenExercise {
  let deg: number;
  if (level === 1) deg = ri2(rng, 2, 8) * 10; // 20..80 spitz
  else if (level === 2) {
    // spitz o stumpf, multipli di 5, mai vicino a 90/180
    const pool = [25, 35, 45, 55, 65, 75, 105, 115, 125, 135, 145, 155, 165];
    deg = pool[ri2(rng, 0, pool.length - 1)];
  } else {
    const pool = [195, 210, 225, 240, 255, 270, 285, 300, 315, 330, 345];
    deg = pool[ri2(rng, 0, pool.length - 1)];
  }
  const trapDeg = deg < 180 ? 180 - deg : 360 - deg;
  const others = [deg + 10, deg - 10, deg + 20, deg - 20]
    .filter((d) => d > 0 && d < 360 && d !== trapDeg && d !== 90 && d !== 180);
  const o = makeOptions(`${deg}°`, [
    { text: `${trapDeg}°`, tag: "angle-scale" },
    { text: `${others[0]}°`, tag: "generic" },
    { text: `${others[1]}°`, tag: "generic" },
  ], rng);
  const kindDe = deg < 90 ? "spitz (kleiner als 90°)" : deg < 180 ? "stumpf (zwischen 90° und 180°)" : "überstumpf (größer als 180°)";
  const kindIt = deg < 90 ? "acuto (sotto 90°)" : deg < 180 ? "ottuso (tra 90° e 180°)" : "concavo (sopra 180°)";
  const kindEn = deg < 90 ? "acute (under 90°)" : deg < 180 ? "obtuse (between 90° and 180°)" : "reflex (over 180°)";
  return {
    type: "angleMeasure", block: BLOCK, level,
    params: { deg, trapDeg },
    prompt: t(
      "Wie groß ist der Winkel α? Schätze zuerst: spitz, stumpf oder überstumpf — dann entscheide dich für einen Wert.",
      "Quanto vale l'angolo α? Prima stima: acuto, ottuso o concavo — poi scegli un valore.",
      "How big is angle α? Estimate first: acute, obtuse or reflex — then pick a value."
    ),
    visual: { kind: "angle", deg, label: "α" },
    ...o,
    defaultTag: "angle-scale",
    hint: t(
      `Vergleiche mit dem rechten Winkel (90°) und der geraden Linie (180°). Der Winkel ist ${kindDe}. Vorsicht: ${trapDeg}° wäre die falsche Skala am Geodreieck.`,
      `Confronta con l'angolo retto (90°) e con la linea dritta (180°). L'angolo è ${kindIt}. Attenzione: ${trapDeg}° sarebbe la scala sbagliata del Geodreieck.`,
      `Compare with the right angle (90°) and the straight line (180°). The angle is ${kindEn}. Careful: ${trapDeg}° would be the wrong scale on the set square.`
    ),
    solution: [
      t(`Der Winkel ist ${kindDe}.`, `L'angolo è ${kindIt}.`, `The angle is ${kindEn}.`),
      t(
        `Er misst α = ${deg}°. ${trapDeg}° ist der Wert auf der anderen Skala (${deg < 180 ? `${deg} + ${trapDeg} = 180` : `${deg} + ${trapDeg} = 360`}).`,
        `Misura α = ${deg}°. ${trapDeg}° è il valore sull'altra scala (${deg < 180 ? `${deg} + ${trapDeg} = 180` : `${deg} + ${trapDeg} = 360`}).`,
        `It measures α = ${deg}°. ${trapDeg}° is the value on the other scale (${deg < 180 ? `${deg} + ${trapDeg} = 180` : `${deg} + ${trapDeg} = 360`}).`
      ),
    ],
  };
}

// ---------------------------------------------------------------- angleTypes
type AngleKind = "spitz" | "recht" | "stumpf" | "gestreckt" | "ueberstumpf" | "voll";
const KIND_NAME: Record<AngleKind, string> = {
  spitz: "spitzer Winkel",
  recht: "rechter Winkel",
  stumpf: "stumpfer Winkel",
  gestreckt: "gestreckter Winkel",
  ueberstumpf: "überstumpfer Winkel",
  voll: "Vollwinkel",
};
const KIND_RANGE: Record<AngleKind, [string, string, string]> = {
  spitz: ["kleiner als 90°", "sotto 90°", "under 90°"],
  recht: ["genau 90°", "esattamente 90°", "exactly 90°"],
  stumpf: ["zwischen 90° und 180°", "tra 90° e 180°", "between 90° and 180°"],
  gestreckt: ["genau 180°", "esattamente 180°", "exactly 180°"],
  ueberstumpf: ["zwischen 180° und 360°", "tra 180° e 360°", "between 180° and 360°"],
  voll: ["genau 360°", "esattamente 360°", "exactly 360°"],
};
function classify(deg: number): AngleKind {
  if (deg < 90) return "spitz";
  if (deg === 90) return "recht";
  if (deg < 180) return "stumpf";
  if (deg === 180) return "gestreckt";
  if (deg < 360) return "ueberstumpf";
  return "voll";
}

function genAngleTypes(level: 1 | 2 | 3, rng: Rng): GenExercise {
  const kinds: AngleKind[] =
    level === 1 ? ["spitz", "recht", "stumpf"]
    : level === 2 ? ["spitz", "recht", "stumpf", "gestreckt", "ueberstumpf"]
    : ["spitz", "recht", "stumpf", "gestreckt", "ueberstumpf", "voll"];
  const kind = kinds[ri2(rng, 0, kinds.length - 1)];
  let deg: number;
  switch (kind) {
    case "spitz": deg = ri2(rng, 4, 15) * 5; break; // 20..75
    case "recht": deg = 90; break;
    case "stumpf": deg = ri2(rng, 21, 33) * 5; break; // 105..165
    case "gestreckt": deg = 180; break;
    case "ueberstumpf": deg = ri2(rng, 41, 67) * 5; break; // 205..335
    case "voll": deg = 360; break;
  }
  // trappola: categoria del supplementare (scala sbagliata)
  const trapDeg = deg < 180 ? 180 - deg : deg > 180 && deg < 360 ? 360 - deg : null;
  let trapKind: AngleKind | null = trapDeg !== null ? classify(trapDeg) : null;
  if (trapKind === kind) trapKind = null;
  const others = shuffleArr(
    (Object.keys(KIND_NAME) as AngleKind[]).filter((k) => k !== kind && k !== trapKind),
    rng
  );
  const distractors: { text: string; tag: ErrorTag }[] = [];
  if (trapKind) distractors.push({ text: KIND_NAME[trapKind], tag: "angle-scale" });
  for (const k of others) {
    if (distractors.length >= 3) break;
    distractors.push({ text: KIND_NAME[k], tag: "generic" });
  }
  const o = makeOptions(KIND_NAME[kind], distractors, rng);
  return {
    type: "angleTypes", block: BLOCK, level,
    params: { deg, kind },
    prompt: t(
      `Zu welcher Winkelart gehört ein Winkel von ${deg}°?`,
      `A quale tipo di angolo appartiene un angolo di ${deg}°?`,
      `Which type of angle is an angle of ${deg}°?`
    ),
    visual: { kind: "angle", deg, label: `α = ${deg}°` },
    ...o,
    defaultTag: "angle-scale",
    hint: t(
      "Vergleiche mit 90° (rechter Winkel), 180° (gestreckt) und 360° (Vollwinkel). Wo liegt dein Winkel dazwischen?",
      "Confronta con 90° (angolo retto), 180° (piatto) e 360° (giro completo). Dove sta il tuo angolo in mezzo?",
      "Compare with 90° (right angle), 180° (straight) and 360° (full turn). Where does your angle sit in between?"
    ),
    solution: [
      t(
        `${deg}° ist ${KIND_RANGE[kind][0]}.`,
        `${deg}° è ${KIND_RANGE[kind][1]}.`,
        `${deg}° is ${KIND_RANGE[kind][2]}.`
      ),
      t(
        `Also ist es ein ${KIND_NAME[kind]}.`,
        `Quindi è un ${KIND_NAME[kind]}.`,
        `So it is a ${KIND_NAME[kind]}.`
      ),
    ],
  };
}

// ---------------------------------------------------------------- quadrilaterals
type ShapeName = "Quadrat" | "Rechteck" | "Raute" | "Parallelogramm" | "Drachenviereck" | "Trapez" | "Viereck";
const SHAPE_ARTICLE: Record<ShapeName, { jede: string; ein: string }> = {
  Quadrat: { jede: "Jedes", ein: "ein" },
  Rechteck: { jede: "Jedes", ein: "ein" },
  Raute: { jede: "Jede", ein: "eine" },
  Parallelogramm: { jede: "Jedes", ein: "ein" },
  Drachenviereck: { jede: "Jedes", ein: "ein" },
  Trapez: { jede: "Jedes", ein: "ein" },
  Viereck: { jede: "Jedes", ein: "ein" },
};
// inclusioni (definizioni inclusive): A è anche B
const SUBSETS: Record<ShapeName, ShapeName[]> = {
  Quadrat: ["Quadrat", "Rechteck", "Raute", "Parallelogramm", "Trapez", "Viereck"],
  Rechteck: ["Rechteck", "Parallelogramm", "Trapez", "Viereck"],
  Raute: ["Raute", "Parallelogramm", "Trapez", "Viereck"],
  Parallelogramm: ["Parallelogramm", "Trapez", "Viereck"],
  Drachenviereck: ["Drachenviereck", "Viereck"],
  Trapez: ["Trapez", "Viereck"],
  Viereck: ["Viereck"],
};
const SHAPE_POINTS: Record<ShapeName, [number, number][]> = {
  Quadrat: [[0, 0], [2, 0], [2, 2], [0, 2]],
  Rechteck: [[0, 0], [4, 0], [4, 2], [0, 2]],
  Raute: [[0, 1], [2, 2], [4, 1], [2, 0]],
  Parallelogramm: [[0, 0], [4, 0], [5, 2], [1, 2]],
  Drachenviereck: [[0, 0], [2, 1], [0, 5], [-2, 1]],
  Trapez: [[0, 0], [5, 0], [4, 2], [1, 2]],
  Viereck: [[0, 0], [4, 0], [5, 3], [1, 2]],
};
const stmt = (a: ShapeName, b: ShapeName) =>
  `${SHAPE_ARTICLE[a].jede} ${a} ist ${SHAPE_ARTICLE[b].ein} ${b}.`;

interface Prop { id: string; de: string; trueFor: ShapeName[] }
const PROPS: Prop[] = [
  { id: "equalSides", de: "Alle vier Seiten sind gleich lang.", trueFor: ["Quadrat", "Raute"] },
  { id: "rightAngles", de: "Alle vier Winkel sind rechte Winkel (90°).", trueFor: ["Quadrat", "Rechteck"] },
  { id: "oppParallel", de: "Beide Paare gegenüberliegender Seiten sind parallel.", trueFor: ["Quadrat", "Rechteck", "Raute", "Parallelogramm"] },
  { id: "oppEqual", de: "Gegenüberliegende Seiten sind gleich lang.", trueFor: ["Quadrat", "Rechteck", "Raute", "Parallelogramm"] },
  { id: "oppAngles", de: "Gegenüberliegende Winkel sind gleich groß.", trueFor: ["Quadrat", "Rechteck", "Raute", "Parallelogramm"] },
  { id: "diagEqual", de: "Die Diagonalen sind gleich lang.", trueFor: ["Quadrat", "Rechteck"] },
  { id: "diagPerp", de: "Die Diagonalen stehen senkrecht aufeinander.", trueFor: ["Quadrat", "Raute", "Drachenviereck"] },
  { id: "diagBisect", de: "Die Diagonalen halbieren einander.", trueFor: ["Quadrat", "Rechteck", "Raute", "Parallelogramm"] },
  { id: "onePairParallel", de: "Mindestens ein Paar gegenüberliegender Seiten ist parallel.", trueFor: ["Quadrat", "Rechteck", "Raute", "Parallelogramm", "Trapez"] },
  { id: "adjEqualPairs", de: "Es gibt zwei Paare gleich langer Nachbarseiten.", trueFor: ["Quadrat", "Raute", "Drachenviereck"] },
  { id: "symmetryDiag", de: "Eine Diagonale ist eine Symmetrieachse.", trueFor: ["Quadrat", "Raute", "Drachenviereck"] },
];

function genQuadrilaterals(level: 1 | 2 | 3, rng: Rng): GenExercise {
  const useInclusion = level === 3 || (level === 2 && rng() < 0.5);
  if (!useInclusion) {
    const shapes: ShapeName[] = level === 1
      ? ["Quadrat", "Rechteck", "Raute", "Parallelogramm"]
      : ["Quadrat", "Rechteck", "Raute", "Parallelogramm", "Drachenviereck", "Trapez"];
    const shape = shapes[ri2(rng, 0, shapes.length - 1)];
    const trueProps = PROPS.filter((p) => p.trueFor.includes(shape));
    const falseProps = PROPS.filter((p) => !p.trueFor.includes(shape));
    const correct = trueProps[ri2(rng, 0, trueProps.length - 1)];
    // trappola: proprietà vera solo per un caso speciale (sottoinsieme) di shape
    const special = falseProps.filter((p) =>
      p.trueFor.some((s) => s !== shape && SUBSETS[s].includes(shape))
    );
    const trapProp = special.length ? special[ri2(rng, 0, special.length - 1)] : null;
    const rest = shuffleArr(falseProps.filter((p) => p !== trapProp), rng);
    const chosen: { prop: Prop; tag: ErrorTag }[] = [];
    if (trapProp) chosen.push({ prop: trapProp, tag: "quadrilateral-inclusion" });
    for (const p of rest) {
      if (chosen.length >= 3) break;
      chosen.push({ prop: p, tag: "generic" });
    }
    const items = shuffleArr(
      [{ prop: correct, tag: null as ErrorTag | null }, ...chosen],
      rng
    );
    return {
      type: "quadrilaterals", block: BLOCK, level,
      params: {
        variant: "property", shape, prop: correct.id,
        optionProps: items.map((i) => i.prop.id).join(","),
      },
      prompt: t(
        `Welche Eigenschaft hat ${SHAPE_ARTICLE[shape].jede.toLowerCase()} ${shape}? Vorsicht: Sie muss für ALLE gelten — nicht nur für Spezialfälle.`,
        `Quale proprietà ha ogni ${shape}? Attenzione: deve valere per TUTTI i ${shape} — non solo per i casi speciali.`,
        `Which property does every ${shape} have? Careful: it must hold for ALL of them — not only for special cases.`
      ),
      visual: { kind: "shape", points: SHAPE_POINTS[shape], labels: ["A", "B", "C", "D"], diagonals: true },
      options: items.map((i) => i.prop.de),
      answer: items.findIndex((i) => i.tag === null),
      traps: items
        .map((i, idx) => (i.tag ? { value: idx, tag: i.tag } : null))
        .filter((x): x is { value: number; tag: ErrorTag } => x !== null),
      defaultTag: "quadrilateral-inclusion",
      hint: t(
        "Suche ein Gegenbeispiel: Gibt es die Figur auch ohne diese Eigenschaft — zum Beispiel ganz flach oder lang gestreckt? Dann gilt sie nicht für alle.",
        "Cerca un controesempio: la figura esiste anche senza questa proprietà — per esempio molto schiacciata o allungata? Allora non vale per tutti.",
        "Look for a counterexample: does the shape also exist without this property — very flat or stretched out, for example? Then it does not hold for all of them."
      ),
      solution: [
        t(
          `Für ${SHAPE_ARTICLE[shape].jede.toLowerCase()} ${shape} gilt immer: ${correct.de}`,
          `Per ogni ${shape} vale sempre: ${correct.de}`,
          `For every ${shape} it always holds: ${correct.de}`
        ),
        t(
          "Die anderen Eigenschaften gelten nur für Spezialfälle oder gar nicht — „alle“ ist ein starkes Wort!",
          "Le altre proprietà valgono solo per casi speciali o per niente — «tutti» è una parola forte!",
          "The other properties hold only for special cases or not at all — 'every' is a strong word!"
        ),
      ],
    };
  }
  // inclusione: una affermazione vera, trappola = inclusione invertita
  const pairs: [ShapeName, ShapeName][] = level === 2
    ? [["Quadrat", "Rechteck"], ["Quadrat", "Raute"], ["Rechteck", "Parallelogramm"], ["Raute", "Parallelogramm"], ["Quadrat", "Parallelogramm"]]
    : [["Quadrat", "Trapez"], ["Rechteck", "Trapez"], ["Raute", "Trapez"], ["Parallelogramm", "Trapez"], ["Drachenviereck", "Viereck"], ["Trapez", "Viereck"], ["Quadrat", "Viereck"]];
  const [a, b] = pairs[ri2(rng, 0, pairs.length - 1)];
  const allShapes = Object.keys(SUBSETS) as ShapeName[];
  const falseStmts: [ShapeName, ShapeName][] = [];
  for (const x of allShapes) for (const y of allShapes)
    if (x !== y && !SUBSETS[x].includes(y) && !(x === b && y === a)) falseStmts.push([x, y]);
  const preferred = shuffleArr(falseStmts.filter(([x, y]) => x === a || y === b || x === b || y === a), rng);
  const others = shuffleArr(falseStmts.filter(([x, y]) => x !== a && y !== b && x !== b && y !== a), rng);
  const picked = [...preferred, ...others].slice(0, 2);
  const o = makeOptions(stmt(a, b), [
    { text: stmt(b, a), tag: "quadrilateral-inclusion" },
    ...picked.map(([x, y]) => ({ text: stmt(x, y), tag: "generic" as ErrorTag })),
  ], rng);
  return {
    type: "quadrilaterals", block: BLOCK, level,
    params: { variant: "inclusion", a, b },
    prompt: t(
      "Welche Aussage stimmt? Denk an die Regeln: Die speziellere Figur erfüllt alle Regeln der allgemeineren.",
      "Quale affermazione è giusta? Pensa alle regole: la figura più speciale rispetta tutte le regole di quella generale.",
      "Which statement is correct? Think of the rules: the more special shape follows all rules of the more general one."
    ),
    visual: { kind: "shape", points: SHAPE_POINTS[a], labels: ["A", "B", "C", "D"], diagonals: true },
    ...o,
    defaultTag: "quadrilateral-inclusion",
    hint: t(
      `Prüfe jede Aussage mit einem Gegenbeispiel: Gibt es ein ${b}, das kein ${a} ist? Dann ist „${stmt(b, a)}“ falsch.`,
      `Controlla ogni affermazione con un controesempio: esiste un ${b} che non è un ${a}? Allora «${stmt(b, a)}» è falsa.`,
      `Test each statement with a counterexample: is there a ${b} that is not a ${a}? Then '${stmt(b, a)}' is false.`
    ),
    solution: [
      t(
        `${stmt(a, b)} Die speziellere Figur erfüllt alle Regeln der allgemeineren.`,
        `${stmt(a, b)} La figura più speciale rispetta tutte le regole di quella generale.`,
        `${stmt(a, b)} The more special shape follows all rules of the more general one.`
      ),
      t(
        `Umgekehrt gilt es nicht: Nicht ${SHAPE_ARTICLE[b].jede.toLowerCase()} ${b} ist ${SHAPE_ARTICLE[a].ein} ${a}.`,
        `Il contrario non vale: non ogni ${b} è un ${a}.`,
        `The other way round does not hold: not every ${b} is a ${a}.`
      ),
    ],
  };
}

// ---------------------------------------------------------------- parallelPerp
type Relation = "parallel" | "senkrecht" | "weder";
const REL_TEXT: Record<Relation, string> = {
  parallel: "parallel zueinander (∥)",
  senkrecht: "senkrecht zueinander (⊥)",
  weder: "weder parallel noch senkrecht",
};

function genParallelPerp(level: 1 | 2 | 3, rng: Rng): GenExercise {
  const max = level === 3 ? 8 : 6;
  const dirs: [number, number][] =
    level === 1 ? [[1, 0], [0, 1], [1, 1], [1, -1]]
    : level === 2 ? [[2, 1], [1, 2], [2, -1], [1, -2], [3, 1], [1, 3], [1, 0], [0, 1]]
    : [[3, 2], [2, 3], [3, -1], [1, 3], [3, -2], [2, -3], [2, 1], [1, -2]];
  const relation = (["parallel", "senkrecht", "weder"] as Relation[])[ri2(rng, 0, 2)];
  let A: [number, number] = [1, 1], B: [number, number] = [4, 1];
  let C: [number, number] = [1, 3], D: [number, number] = [4, 3];
  let u: [number, number] = [1, 0], v: [number, number] = [1, 0];
  let found = false;
  for (let tries = 0; tries < 500 && !found; tries++) {
    u = dirs[ri2(rng, 0, dirs.length - 1)];
    if (relation === "parallel") v = rng() < 0.5 ? u : [-u[0], -u[1]];
    else if (relation === "senkrecht") v = [-u[1], u[0]];
    else {
      v = dirs[ri2(rng, 0, dirs.length - 1)];
      if (u[0] * v[1] - u[1] * v[0] === 0) continue; // parallelo
      if (u[0] * v[0] + u[1] * v[1] === 0) continue; // perpendicolare
    }
    const place = (d: [number, number]): [[number, number], [number, number]] | null => {
      const s = ri2(rng, 2, 3);
      const ex = d[0] * s, ey = d[1] * s;
      const x0 = ri2(rng, 0, max), y0 = ri2(rng, 0, max);
      const x1 = x0 + ex, y1 = y0 + ey;
      if (x1 < 0 || x1 > max || y1 < 0 || y1 > max) return null;
      if (x0 === x1 && y0 === y1) return null;
      return [[x0, y0], [x1, y1]];
    };
    const p1 = place(u), p2 = place(v);
    if (!p1 || !p2) continue;
    [A, B] = p1; [C, D] = p2;
    const pts = [A, B, C, D].map(([x, y]) => `${x},${y}`);
    if (new Set(pts).size < 4) continue;
    if (relation === "parallel") {
      // rette distinte: C non sulla retta AB
      if ((C[0] - A[0]) * u[1] - (C[1] - A[1]) * u[0] === 0) continue;
    }
    found = true;
  }
  if (!found) { // fallback sicuro
    A = [1, 1]; B = [5, 1]; C = [1, 3]; D = [5, 3]; u = [1, 0]; v = [1, 0];
  }
  const rel: Relation = found ? relation : "parallel";
  const du: [number, number] = [B[0] - A[0], B[1] - A[1]];
  const dv: [number, number] = [D[0] - C[0], D[1] - C[1]];
  const wrong = (Object.keys(REL_TEXT) as Relation[]).filter((r) => r !== rel);
  const o = makeOptions(REL_TEXT[rel], wrong.map((r) => ({ text: REL_TEXT[r], tag: "parallel-perpendicular" as ErrorTag })), rng);
  const relDe = rel === "parallel" ? "parallel: gleiche Richtung, sie treffen sich nie"
    : rel === "senkrecht" ? "senkrecht: Sie schneiden sich im rechten Winkel (90°)"
    : "weder parallel noch senkrecht: Sie schneiden sich, aber nicht im rechten Winkel";
  const relIt = rel === "parallel" ? "parallele: stessa direzione, non si incontrano mai"
    : rel === "senkrecht" ? "perpendicolari: si incrociano ad angolo retto (90°)"
    : "né parallele né perpendicolari: si incrociano, ma non ad angolo retto";
  const relEn = rel === "parallel" ? "parallel: same direction, they never meet"
    : rel === "senkrecht" ? "perpendicular: they meet at a right angle (90°)"
    : "neither parallel nor perpendicular: they meet, but not at a right angle";
  return {
    type: "parallelPerp", block: BLOCK, level,
    params: {
      ax: A[0], ay: A[1], bx: B[0], by: B[1],
      cx: C[0], cy: C[1], dx: D[0], dy: D[1], relation: rel,
    },
    prompt: t(
      `Die Gerade durch A${pt(A[0], A[1])} und B${pt(B[0], B[1])} und die Gerade durch C${pt(C[0], C[1])} und D${pt(D[0], D[1])}: Wie liegen sie zueinander?`,
      `La retta per A${pt(A[0], A[1])} e B${pt(B[0], B[1])} e la retta per C${pt(C[0], C[1])} e D${pt(D[0], D[1])}: come stanno tra loro?`,
      `The line through A${pt(A[0], A[1])} and B${pt(B[0], B[1])} and the line through C${pt(C[0], C[1])} and D${pt(D[0], D[1])}: how do they lie to each other?`
    ),
    visual: {
      kind: "coord",
      points: [
        { x: A[0], y: A[1], label: "A" }, { x: B[0], y: B[1], label: "B" },
        { x: C[0], y: C[1], label: "C", tone: "b" }, { x: D[0], y: D[1], label: "D", tone: "b" },
      ],
      segments: [[0, 1], [2, 3]],
      max,
    },
    ...o,
    defaultTag: "parallel-perpendicular",
    hint: t(
      "Zähle die Schritte von A nach B (rechts/hoch) und von C nach D. Gleiche Richtung heißt parallel. Dreht sich die Richtung um 90° — Schritte vertauscht, ein Vorzeichen anders — ist es senkrecht.",
      "Conta i passi da A a B (destra/alto) e da C a D. Stessa direzione significa parallele. Se la direzione ruota di 90° — passi scambiati, un segno diverso — sono perpendicolari.",
      "Count the steps from A to B (right/up) and from C to D. Same direction means parallel. If the direction turns by 90° — steps swapped, one sign different — they are perpendicular."
    ),
    solution: [
      t(
        `Von A nach B: ${du[0]} in x-Richtung, ${du[1]} in y-Richtung. Von C nach D: ${dv[0]} in x-Richtung, ${dv[1]} in y-Richtung.`,
        `Da A a B: ${du[0]} in direzione x, ${du[1]} in direzione y. Da C a D: ${dv[0]} in direzione x, ${dv[1]} in direzione y.`,
        `From A to B: ${du[0]} in x-direction, ${du[1]} in y-direction. From C to D: ${dv[0]} in x-direction, ${dv[1]} in y-direction.`
      ),
      t(`Die Geraden sind ${relDe}.`, `Le rette sono ${relIt}.`, `The lines are ${relEn}.`),
    ],
  };
}

// ---------------------------------------------------------------- distancePointLine
function genDistance(level: 1 | 2 | 3, rng: Rng): GenExercise {
  let axis: "h" | "v";
  let k: number, A: [number, number], B: [number, number], P: [number, number], d: number;
  const traps: { value: number; tag: ErrorTag }[] = [];
  if (level === 3) {
    // trappola: distanza diagonale a un estremo è un intero (3-4-5), più lunga del Lot
    axis = rng() < 0.5 ? "h" : "v";
    const triples: [number, number, number][] = [[3, 4, 5], [4, 3, 5], [8, 6, 10], [6, 8, 10]];
    const [along, perp, hyp] = triples[ri2(rng, 0, triples.length - 1)];
    if (axis === "h") {
      k = 1;
      A = [0, k]; B = [along + 2, k];
      P = [along, k + perp];
      d = perp;
    } else {
      k = 1;
      A = [k, 0]; B = [k, along + 2];
      P = [k + perp, along];
      d = perp;
    }
    traps.push({ value: hyp, tag: "parallel-perpendicular" });
    const coordTrap = axis === "h" ? P[0] : P[1];
    if (coordTrap !== d && coordTrap !== hyp) traps.push({ value: coordTrap, tag: "coordinate-swap" });
  } else if (level === 1) {
    axis = "h";
    k = ri2(rng, 1, 3);
    d = ri2(rng, 1, 4);
    A = [1, k]; B = [6, k];
    P = [ri2(rng, 2, 5), k + d];
    if (P[0] !== d) traps.push({ value: P[0], tag: "coordinate-swap" });
    traps.push({ value: d + 1, tag: "generic" });
  } else {
    axis = rng() < 0.5 ? "h" : "v";
    k = ri2(rng, 1, 3);
    d = ri2(rng, 2, 5);
    if (axis === "h") {
      A = [0, k]; B = [7, k];
      P = [ri2(rng, 1, 6), k + d];
      if (P[0] !== d) traps.push({ value: P[0], tag: "coordinate-swap" });
    } else {
      A = [k, 0]; B = [k, 7];
      P = [k + d, ri2(rng, 1, 6)];
      if (P[1] !== d) traps.push({ value: P[1], tag: "coordinate-swap" });
    }
    traps.push({ value: d + 2, tag: "generic" });
  }
  const foot: [number, number] = axis === "h" ? [P[0], k] : [k, P[1]];
  const max = Math.max(7, A[0], A[1], B[0], B[1], P[0], P[1]) + (level === 3 ? 1 : 0);
  return {
    type: "distancePointLine", block: BLOCK, level,
    params: { axis, k, px: P[0], py: P[1], ax: A[0], ay: A[1], bx: B[0], by: B[1] },
    prompt: t(
      `Wie groß ist der Abstand von Punkt P${pt(P[0], P[1])} zur Geraden durch A${pt(A[0], A[1])} und B${pt(B[0], B[1])}? (1 Kästchen = 1 LE)`,
      `Quanto vale la distanza (Abstand) del punto P${pt(P[0], P[1])} dalla retta per A${pt(A[0], A[1])} e B${pt(B[0], B[1])}? (1 quadretto = 1 LE)`,
      `What is the distance (Abstand) from point P${pt(P[0], P[1])} to the line through A${pt(A[0], A[1])} and B${pt(B[0], B[1])}? (1 square = 1 LE)`
    ),
    visual: {
      kind: "coord",
      points: [
        { x: A[0], y: A[1], label: "A" }, { x: B[0], y: B[1], label: "B" },
        { x: P[0], y: P[1], label: "P", tone: "b" },
      ],
      segments: [[0, 1]],
      max,
    },
    answer: d,
    unit: "LE",
    traps: traps.filter((tr) => tr.value !== d && tr.value > 0),
    defaultTag: "parallel-perpendicular",
    hint: t(
      "Der Abstand ist das Lot: die kürzeste Verbindung, senkrecht zur Geraden. Zähle die Kästchen auf dem senkrechten Weg — nicht schräg!",
      "La distanza è il Lot: il collegamento più corto, perpendicolare alla retta. Conta i quadretti sul percorso perpendicolare — non in diagonale!",
      "The distance is the Lot: the shortest connection, perpendicular to the line. Count the squares on the perpendicular path — not diagonally!"
    ),
    solution: [
      t(
        `Das Lot von P${pt(P[0], P[1])} trifft die Gerade im Lotfußpunkt F${pt(foot[0], foot[1])}.`,
        `Il Lot da P${pt(P[0], P[1])} incontra la retta nel piede F${pt(foot[0], foot[1])}.`,
        `The Lot from P${pt(P[0], P[1])} meets the line at the foot F${pt(foot[0], foot[1])}.`
      ),
      t(
        axis === "h"
          ? `Abstand = ${P[1]} − ${k} = ${d} LE. Jede schräge Verbindung wäre länger.`
          : `Abstand = ${P[0]} − ${k} = ${d} LE. Jede schräge Verbindung wäre länger.`,
        axis === "h"
          ? `Distanza = ${P[1]} − ${k} = ${d} LE. Ogni collegamento diagonale sarebbe più lungo.`
          : `Distanza = ${P[0]} − ${k} = ${d} LE. Ogni collegamento diagonale sarebbe più lungo.`,
        axis === "h"
          ? `Distance = ${P[1]} − ${k} = ${d} LE. Any diagonal connection would be longer.`
          : `Distance = ${P[0]} − ${k} = ${d} LE. Any diagonal connection would be longer.`
      ),
    ],
  };
}

export const defs52: ExerciseDef[] = [
  {
    type: "coordinates", block: BLOCK,
    name: t("Koordinaten lesen und setzen", "Leggere e posizionare coordinate", "Reading and placing coordinates"),
    generate: genCoordinates,
  },
  {
    type: "angleMeasure", block: BLOCK,
    name: t("Winkel messen (Geodreieck)", "Misurare angoli (Geodreieck)", "Measuring angles (Geodreieck)"),
    generate: genAngleMeasure,
  },
  {
    type: "angleTypes", block: BLOCK,
    name: t("Winkelarten", "Tipi di angolo (Winkelarten)", "Angle types (Winkelarten)"),
    generate: genAngleTypes,
  },
  {
    type: "quadrilaterals", block: BLOCK,
    name: t("Besondere Vierecke", "Quadrilateri speciali (Vierecke)", "Special quadrilaterals (Vierecke)"),
    generate: genQuadrilaterals,
  },
  {
    type: "parallelPerp", block: BLOCK,
    name: t("Parallel oder senkrecht?", "Parallelo o perpendicolare?", "Parallel or perpendicular?"),
    generate: genParallelPerp,
  },
  {
    type: "distancePointLine", block: BLOCK,
    name: t("Abstand Punkt–Gerade", "Distanza punto–retta (Abstand)", "Distance point–line (Abstand)"),
    generate: genDistance,
  },
];
