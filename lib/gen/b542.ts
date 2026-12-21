// Blocco 5.4.2 Flächeninhalt: generatori esercizi con trappole diagnostiche.
// Errori PRD: Umfang vs Flächeninhalt, conversione area con fattore lineare,
// facce del Quader contate due volte / dimenticate.
import { formatDecimalDE, rectArea, rectPerimeter, cuboidSurface, cuboidVolume, ri2, type Rng } from "../math.ts";
import { t } from "../types.ts";
import type { ExerciseDef, GenExercise } from "../exercise-types.ts";
import type { ErrorTag } from "../math.ts";

const f = formatDecimalDE;
type Trap = { value: number; tag: ErrorTag };

/** Rimuove trappole uguali alla risposta o duplicate (tiene la prima). */
function cleanTraps(answer: number, traps: Trap[]): Trap[] {
  const seen = new Set<number>();
  return traps.filter((tr) => {
    if (Math.abs(tr.value - answer) < 1e-9 || seen.has(tr.value)) return false;
    seen.add(tr.value);
    return true;
  });
}

/** Lati per cui area e perimetro NON coincidono (4×4 e 3×6 sono trappole mute). */
function sides(level: 1 | 2 | 3, rng: Rng, allowSquare: boolean): [number, number] {
  for (let tries = 0; tries < 60; tries++) {
    let w: number, h: number;
    if (level === 1) { w = ri2(rng, 3, 12); h = ri2(rng, 3, 12); }
    else if (level === 2) { w = ri2(rng, 6, 25); h = ri2(rng, 4, 20); }
    else { w = ri2(rng, 5, 18) + (rng() < 0.6 ? 0.5 : 0); h = ri2(rng, 4, 14); }
    if (allowSquare && rng() < 0.22) h = w;
    if (Math.abs(rectArea(w, h) - rectPerimeter(w, h)) < 1e-9) continue;
    if (Math.abs(w + h - rectArea(w, h)) < 1e-9) continue;
    if (Math.abs(w + h - rectPerimeter(w, h)) < 1e-9) continue;
    return [w, h];
  }
  return [7, 5];
}

function genAreaRect(level: 1 | 2 | 3, rng: Rng): GenExercise {
  const [w, h] = sides(level, rng, true);
  const square = w === h;
  const answer = rectArea(w, h);
  const name = square
    ? t("Quadrat", "quadrato", "square")
    : t("Rechteck", "rettangolo", "rectangle");
  return {
    type: "areaRect", block: "5.4.2", level,
    params: { w, h, square: square ? 1 : 0 },
    prompt: t(
      `Ein ${name.de} ist ${f(w)} cm lang und ${f(h)} cm breit. Wie groß ist sein Flächeninhalt A?`,
      `Un ${name.it} è lungo ${f(w)} cm e largo ${f(h)} cm. Quanto vale la sua area (Flächeninhalt) A?`,
      `A ${name.en} is ${f(w)} cm long and ${f(h)} cm wide. What is its area (Flächeninhalt) A?`
    ),
    visual: { kind: "rect", w, h, unit: "cm" },
    answer, tolerance: 0.001, unit: "cm²",
    traps: cleanTraps(answer, [
      { value: rectPerimeter(w, h), tag: "area-perimeter" },
      { value: w + h, tag: "area-perimeter" },
      { value: 2 * w * h, tag: "generic" },
    ]),
    defaultTag: "area-perimeter",
    hint: t(
      "Flächeninhalt = Boden, nicht Zaun: A = Länge · Breite. Das Ergebnis steht in cm².",
      "Area = pavimento, non recinzione: A = lunghezza · larghezza. Il risultato è in cm².",
      "Area = floor, not fence: A = length · width. The result is in cm²."
    ),
    solution: [
      t(`A = a · b = ${f(w)} cm · ${f(h)} cm`, `A = a · b = ${f(w)} cm · ${f(h)} cm`, `A = a · b = ${f(w)} cm · ${f(h)} cm`),
      t(`A = ${f(answer)} cm²`, `A = ${f(answer)} cm²`, `A = ${f(answer)} cm²`),
      t(
        `Nicht verwechseln: Der Umfang wäre U = 2 · (${f(w)} + ${f(h)}) = ${f(rectPerimeter(w, h))} cm.`,
        `Non confondere: il perimetro (Umfang) sarebbe U = 2 · (${f(w)} + ${f(h)}) = ${f(rectPerimeter(w, h))} cm.`,
        `Don't mix them up: the perimeter (Umfang) would be U = 2 · (${f(w)} + ${f(h)}) = ${f(rectPerimeter(w, h))} cm.`
      ),
    ],
  };
}

function genPerimeterRect(level: 1 | 2 | 3, rng: Rng): GenExercise {
  const [w, h] = sides(level, rng, true);
  const square = w === h;
  const answer = rectPerimeter(w, h);
  const sach = level >= 2 && rng() < 0.5;
  return {
    type: "perimeterRect", block: "5.4.2", level,
    params: { w, h, square: square ? 1 : 0 },
    prompt: sach
      ? t(
          `Um einen Garten von ${f(w)} m Länge und ${f(h)} m Breite kommt ein Zaun. Wie lang ist der Zaun (Umfang U)?`,
          `Intorno a un giardino lungo ${f(w)} m e largo ${f(h)} m va una recinzione. Quanto è lunga (perimetro, Umfang U)?`,
          `A fence goes around a garden ${f(w)} m long and ${f(h)} m wide. How long is the fence (perimeter, Umfang U)?`
        )
      : t(
          `Ein ${square ? "Quadrat" : "Rechteck"} ist ${f(w)} cm lang und ${f(h)} cm breit. Wie groß ist sein Umfang U?`,
          `Un ${square ? "quadrato" : "rettangolo"} è lungo ${f(w)} cm e largo ${f(h)} cm. Quanto vale il suo perimetro (Umfang) U?`,
          `A ${square ? "square" : "rectangle"} is ${f(w)} cm long and ${f(h)} cm wide. What is its perimeter (Umfang) U?`
        ),
    visual: { kind: "rect", w, h, unit: sach ? "m" : "cm" },
    answer, tolerance: 0.001, unit: sach ? "m" : "cm",
    traps: cleanTraps(answer, [
      { value: rectArea(w, h), tag: "area-perimeter" },
      { value: w + h, tag: "generic" },
      { value: 2 * w + h, tag: "generic" },
    ]),
    defaultTag: "area-perimeter",
    hint: t(
      "Umfang = einmal ganz herum: U = 2 · (Länge + Breite). Das Ergebnis steht in cm, nicht cm².",
      "Perimetro = tutto il giro: U = 2 · (lunghezza + larghezza). Il risultato è in cm, non cm².",
      "Perimeter = all the way round: U = 2 · (length + width). The result is in cm, not cm²."
    ),
    solution: [
      t(
        `U = 2 · (a + b) = 2 · (${f(w)} + ${f(h)}) ${sach ? "m" : "cm"}`,
        `U = 2 · (a + b) = 2 · (${f(w)} + ${f(h)}) ${sach ? "m" : "cm"}`,
        `U = 2 · (a + b) = 2 · (${f(w)} + ${f(h)}) ${sach ? "m" : "cm"}`
      ),
      t(`U = 2 · ${f(w + h)} ${sach ? "m" : "cm"} = ${f(answer)} ${sach ? "m" : "cm"}`,
        `U = 2 · ${f(w + h)} ${sach ? "m" : "cm"} = ${f(answer)} ${sach ? "m" : "cm"}`,
        `U = 2 · ${f(w + h)} ${sach ? "m" : "cm"} = ${f(answer)} ${sach ? "m" : "cm"}`),
      t(
        `Der Flächeninhalt wäre A = ${f(w)} · ${f(h)} = ${f(rectArea(w, h))} ${sach ? "m²" : "cm²"} — das war hier nicht gefragt.`,
        `L'area sarebbe A = ${f(w)} · ${f(h)} = ${f(rectArea(w, h))} ${sach ? "m²" : "cm²"} — ma qui non era richiesta.`,
        `The area would be A = ${f(w)} · ${f(h)} = ${f(rectArea(w, h))} ${sach ? "m²" : "cm²"} — but that was not asked here.`
      ),
    ],
  };
}

// --- conversioni unità di area: fattore 100 per gradino, trappola = fattore lineare
interface UnitCfg { from: string; to: string; mult: number; trapMult: number; values: number[] }
const UNIT_CFGS: Record<1 | 2 | 3, UnitCfg[]> = {
  1: [
    { from: "m²", to: "dm²", mult: 100, trapMult: 10, values: [2, 3, 4, 5, 6, 7, 8, 9] },
    { from: "dm²", to: "cm²", mult: 100, trapMult: 10, values: [3, 4, 5, 6, 7, 8, 9, 12] },
    { from: "cm²", to: "dm²", mult: 0.01, trapMult: 0.1, values: [200, 300, 400, 500, 600, 700, 800, 900] },
    { from: "dm²", to: "m²", mult: 0.01, trapMult: 0.1, values: [200, 300, 400, 500, 600, 800] },
    { from: "a", to: "m²", mult: 100, trapMult: 10, values: [2, 3, 4, 5, 6, 7, 8, 9] },
    { from: "m²", to: "a", mult: 0.01, trapMult: 0.1, values: [200, 300, 400, 500, 600, 700, 900] },
    { from: "cm²", to: "mm²", mult: 100, trapMult: 10, values: [2, 3, 4, 5, 6, 7, 8, 9] },
  ],
  2: [
    { from: "m²", to: "cm²", mult: 10000, trapMult: 100, values: [1, 2, 3, 4, 5, 6, 1.5, 2.5, 3.5] },
    { from: "cm²", to: "m²", mult: 0.0001, trapMult: 0.01, values: [10000, 20000, 30000, 40000, 50000, 60000, 15000, 25000] },
    { from: "ha", to: "m²", mult: 10000, trapMult: 100, values: [1, 2, 3, 4, 5, 1.5, 2.5] },
    { from: "m²", to: "ha", mult: 0.0001, trapMult: 0.01, values: [10000, 20000, 30000, 40000, 15000, 25000] },
    { from: "km²", to: "ha", mult: 100, trapMult: 10, values: [1, 2, 3, 4, 5, 2.5] },
    { from: "ha", to: "a", mult: 100, trapMult: 10, values: [2, 3, 4, 5, 6, 1.5] },
    { from: "dm²", to: "mm²", mult: 10000, trapMult: 100, values: [1, 2, 3, 4, 2.5] },
  ],
  3: [
    { from: "km²", to: "m²", mult: 1000000, trapMult: 1000, values: [1, 2, 3, 1.5] },
    { from: "m²", to: "km²", mult: 0.000001, trapMult: 0.001, values: [1000000, 2000000, 3000000, 1500000] },
    { from: "cm²", to: "mm²", mult: 100, trapMult: 10, values: [1.5, 2.5, 3.5, 4.5, 12.5] },
    { from: "mm²", to: "cm²", mult: 0.01, trapMult: 0.1, values: [150, 250, 350, 450, 1250] },
    { from: "m²", to: "dm²", mult: 100, trapMult: 10, values: [1.25, 2.5, 3.75, 12.5] },
    { from: "a", to: "ha", mult: 0.01, trapMult: 0.1, values: [150, 250, 350, 1250] },
    { from: "ha", to: "a", mult: 100, trapMult: 10, values: [1.25, 1.5, 2.5, 3.75] },
    { from: "dm²", to: "m²", mult: 0.01, trapMult: 0.1, values: [150, 250, 350, 1250] },
  ],
};
const LADDER = ["km²", "ha", "a", "m²", "dm²", "cm²", "mm²"];

function genAreaUnits(level: 1 | 2 | 3, rng: Rng): GenExercise {
  const cfgs = UNIT_CFGS[level];
  const cfg = cfgs[ri2(rng, 0, cfgs.length - 1)];
  const value = cfg.values[ri2(rng, 0, cfg.values.length - 1)];
  const answer = value * cfg.mult;
  const relation = cfg.mult >= 1
    ? `1 ${cfg.from} = ${f(cfg.mult)} ${cfg.to}`
    : `1 ${cfg.to} = ${f(1 / cfg.mult)} ${cfg.from}`;
  const op = cfg.mult >= 1 ? `· ${f(cfg.mult)}` : `: ${f(1 / cfg.mult)}`;
  return {
    type: "areaUnits", block: "5.4.2", level,
    params: { value, from: cfg.from, to: cfg.to },
    prompt: t(
      `Rechne um: ${f(value)} ${cfg.from} = ? ${cfg.to}`,
      `Converti: ${f(value)} ${cfg.from} = ? ${cfg.to}`,
      `Convert: ${f(value)} ${cfg.from} = ? ${cfg.to}`
    ),
    visual: {
      kind: "ladder",
      steps: LADDER.map((label) => ({ label, factor: "·100" })),
      highlight: LADDER.indexOf(cfg.from),
    },
    answer, tolerance: 0.001, unit: cfg.to,
    traps: cleanTraps(answer, [
      { value: value * cfg.trapMult, tag: "area-unit-factor" },
      { value, tag: "generic" },
    ]),
    defaultTag: "area-unit-factor",
    hint: t(
      "Auf der Flächen-Leiter ist jeder Schritt ·100 — beide Seiten werden umgerechnet. 1 m² = 100 · 100 cm² = 10.000 cm².",
      "Sulla scala delle aree ogni passo è ·100 — si convertono entrambi i lati. 1 m² = 100 · 100 cm² = 10.000 cm².",
      "On the area ladder every step is ·100 — both sides get converted. 1 m² = 100 · 100 cm² = 10.000 cm²."
    ),
    solution: [
      t(relation, relation, relation),
      t(`${f(value)} ${cfg.from} ${op} = ${f(answer)} ${cfg.to}`,
        `${f(value)} ${cfg.from} ${op} = ${f(answer)} ${cfg.to}`,
        `${f(value)} ${cfg.from} ${op} = ${f(answer)} ${cfg.to}`),
    ],
  };
}

function genAreaComposite(level: 1 | 2 | 3, rng: Rng): GenExercise {
  const w = level === 1 ? ri2(rng, 6, 10) : level === 2 ? ri2(rng, 8, 14) : ri2(rng, 10, 18);
  const h = level === 1 ? ri2(rng, 5, 8) : level === 2 ? ri2(rng, 6, 11) : ri2(rng, 8, 14);
  const cutW = ri2(rng, 2, Math.max(3, Math.floor(w / 2)));
  const cutH = ri2(rng, 2, Math.max(3, Math.floor(h / 2)));
  const answer = w * h - cutW * cutH;
  const leftW = w - cutW, bottomH = h - cutH;
  return {
    type: "areaComposite", block: "5.4.2", level,
    params: { w, h, cutW, cutH },
    prompt: t(
      `Die L-Figur passt in ein Rechteck von ${w} cm × ${h} cm. Oben rechts fehlt ein Stück von ${cutW} cm × ${cutH} cm. Wie groß ist der Flächeninhalt der L-Figur?`,
      `La figura a L sta in un rettangolo di ${w} cm × ${h} cm. In alto a destra manca un pezzo di ${cutW} cm × ${cutH} cm. Quanto vale l'area della figura a L?`,
      `The L-shape fits in a rectangle ${w} cm × ${h} cm. A piece ${cutW} cm × ${cutH} cm is missing at the top right. What is the area of the L-shape?`
    ),
    visual: { kind: "rect", w, h, unit: "cm", cutW, cutH, splitX: leftW },
    answer, unit: "cm²",
    traps: cleanTraps(answer, [
      { value: w * h, tag: "generic" },
      { value: rectPerimeter(w, h), tag: "area-perimeter" },
      { value: w * h - cutW - cutH, tag: "generic" },
    ]),
    defaultTag: "generic",
    hint: t(
      "Zwei Wege: zerlegen in zwei Rechtecke — oder ergänzen zum großen Rechteck und das fehlende Stück abziehen.",
      "Due strade: scomponi in due rettangoli — oppure completa al rettangolo grande e sottrai il pezzo mancante.",
      "Two ways: split into two rectangles — or complete to the big rectangle and subtract the missing piece."
    ),
    solution: [
      t(
        `Zerlegen: links ${leftW} cm × ${h} cm = ${leftW * h} cm², unten rechts ${cutW} cm × ${bottomH} cm = ${cutW * bottomH} cm².`,
        `Scomponi: a sinistra ${leftW} cm × ${h} cm = ${leftW * h} cm², in basso a destra ${cutW} cm × ${bottomH} cm = ${cutW * bottomH} cm².`,
        `Split: left ${leftW} cm × ${h} cm = ${leftW * h} cm², bottom right ${cutW} cm × ${bottomH} cm = ${cutW * bottomH} cm².`
      ),
      t(`A = ${leftW * h} cm² + ${cutW * bottomH} cm² = ${answer} cm²`,
        `A = ${leftW * h} cm² + ${cutW * bottomH} cm² = ${answer} cm²`,
        `A = ${leftW * h} cm² + ${cutW * bottomH} cm² = ${answer} cm²`),
      t(
        `Probe durch Ergänzen: ${w} · ${h} − ${cutW} · ${cutH} = ${w * h} − ${cutW * cutH} = ${answer} cm².`,
        `Prova completando: ${w} · ${h} − ${cutW} · ${cutH} = ${w * h} − ${cutW * cutH} = ${answer} cm².`,
        `Check by completing: ${w} · ${h} − ${cutW} · ${cutH} = ${w * h} − ${cutW * cutH} = ${answer} cm².`
      ),
    ],
  };
}

function genCuboidSurface(level: 1 | 2 | 3, rng: Rng): GenExercise {
  let a = 4, b = 3, c = 2;
  for (let tries = 0; tries < 60; tries++) {
    if (level === 1) { a = ri2(rng, 2, 6); b = ri2(rng, 2, 5); c = ri2(rng, 2, 4); }
    else if (level === 2) { a = ri2(rng, 3, 8); b = ri2(rng, 3, 7); c = ri2(rng, 2, 6); }
    else { a = ri2(rng, 4, 8); b = ri2(rng, 3, 7); c = ri2(rng, 3, 6); }
    // volume non deve coincidere con la superficie (es. cubo 6×6×6)
    if (cuboidVolume(a, b, c) !== cuboidSurface(a, b, c)) break;
  }
  const answer = cuboidSurface(a, b, c);
  const net = rng() < 0.5;
  return {
    type: "cuboidSurface", block: "5.4.2", level,
    params: { a, b, c },
    prompt: t(
      `Ein Quader hat die Kanten a = ${a} cm, b = ${b} cm und c = ${c} cm. Wie groß ist seine Oberfläche O?`,
      `Un parallelepipedo (Quader) ha gli spigoli a = ${a} cm, b = ${b} cm e c = ${c} cm. Quanto vale la sua superficie (Oberfläche) O?`,
      `A cuboid (Quader) has edges a = ${a} cm, b = ${b} cm and c = ${c} cm. What is its surface area (Oberfläche) O?`
    ),
    visual: { kind: "cuboid", a, b, c, mode: net ? "net" : "solid" },
    answer, unit: "cm²",
    traps: cleanTraps(answer, [
      { value: a * b + a * c + b * c, tag: "cuboid-double-count" },
      { value: 2 * (a * b + a * c), tag: "cuboid-double-count" },
      { value: 2 * (a * b + b * c), tag: "cuboid-double-count" },
      { value: cuboidVolume(a, b, c), tag: "generic" },
    ]),
    defaultTag: "cuboid-double-count",
    hint: t(
      "Jede Fläche gibt es zweimal: vorne/hinten a·b, oben/unten a·c, links/rechts b·c. Also O = 2 · (a·b + a·c + b·c).",
      "Ogni faccia c'è due volte: davanti/dietro a·b, sopra/sotto a·c, sinistra/destra b·c. Quindi O = 2 · (a·b + a·c + b·c).",
      "Every face appears twice: front/back a·b, top/bottom a·c, left/right b·c. So O = 2 · (a·b + a·c + b·c)."
    ),
    solution: [
      t(
        `Flächenpaare: a·b = ${a} · ${b} = ${a * b} cm², a·c = ${a} · ${c} = ${a * c} cm², b·c = ${b} · ${c} = ${b * c} cm².`,
        `Coppie di facce: a·b = ${a} · ${b} = ${a * b} cm², a·c = ${a} · ${c} = ${a * c} cm², b·c = ${b} · ${c} = ${b * c} cm².`,
        `Face pairs: a·b = ${a} · ${b} = ${a * b} cm², a·c = ${a} · ${c} = ${a * c} cm², b·c = ${b} · ${c} = ${b * c} cm².`
      ),
      t(`O = 2 · (${a * b} + ${a * c} + ${b * c}) cm² = 2 · ${a * b + a * c + b * c} cm² = ${answer} cm²`,
        `O = 2 · (${a * b} + ${a * c} + ${b * c}) cm² = 2 · ${a * b + a * c + b * c} cm² = ${answer} cm²`,
        `O = 2 · (${a * b} + ${a * c} + ${b * c}) cm² = 2 · ${a * b + a * c + b * c} cm² = ${answer} cm²`),
    ],
  };
}

export const defs542: ExerciseDef[] = [
  { type: "areaRect", block: "5.4.2", name: t("Flächeninhalt Rechteck", "Area del rettangolo", "Area of a rectangle"), generate: genAreaRect },
  { type: "perimeterRect", block: "5.4.2", name: t("Umfang Rechteck", "Perimetro del rettangolo", "Perimeter of a rectangle"), generate: genPerimeterRect },
  { type: "areaUnits", block: "5.4.2", name: t("Flächeneinheiten umrechnen", "Convertire unità di area", "Converting area units"), generate: genAreaUnits },
  { type: "areaComposite", block: "5.4.2", name: t("Zusammengesetzte Flächen", "Aree composte (figura a L)", "Composite areas (L-shape)"), generate: genAreaComposite },
  { type: "cuboidSurface", block: "5.4.2", name: t("Oberfläche des Quaders", "Superficie del Quader", "Surface of a cuboid"), generate: genCuboidSurface },
];
