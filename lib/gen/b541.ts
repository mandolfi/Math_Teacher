// Esercizi blocco 5.4.1 "Geld, Länge, Masse und Zeit".
// Valori puliti (max 2 decimali), virgola decimale tedesca in TUTTI i testi,
// trappole diagnostiche PRD: fattore 10 invece di 100/1000, tempo in base 100,
// Dreisatz al contrario, Maßstab nella direzione sbagliata.
import {
  convertUnit, dreisatz, formatDecimalDE, ri2, scaleToMap, scaleToReal, shuffleArr,
  type ErrorTag, type Rng,
} from "../math.ts";
import type { L } from "../i18n.ts";
import { t } from "../types.ts";
import type { ExerciseDef, GenExercise } from "../exercise-types.ts";

const BLOCK = "5.4.1";
const r2 = (n: number) => Math.round(n * 100) / 100;
const isClean = (n: number) => Math.abs(r2(n) - n) < 1e-9;
/** Formato tedesco con virgola decimale, max 2 cifre dopo la virgola. */
const fmt = (n: number) => formatDecimalDE(r2(n), 2);
/** Denaro sempre con 2 decimali: 3,40 € (mai 3,4 €). */
const fmtMoney = (n: number) =>
  `${r2(n).toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;
const pick = <T,>(rng: Rng, arr: readonly T[]): T => arr[ri2(rng, 0, arr.length - 1)];

/** Trappole pulite, positive, diverse dalla risposta oltre la tolerance. */
function cleanTraps(
  list: { value: number; tag: ErrorTag }[], answer: number, tol = 0.001,
): { value: number; tag: ErrorTag }[] {
  const seen = new Set<number>();
  const out: { value: number; tag: ErrorTag }[] = [];
  for (const tr of list) {
    const v = r2(tr.value);
    if (!isClean(tr.value) || v <= 0 || Math.abs(v - answer) <= tol || seen.has(v)) continue;
    seen.add(v);
    out.push({ value: v, tag: tr.tag });
  }
  return out;
}

// ---------------------------------------------------------------- unitConvert
interface UnitCfg {
  kind: string; from: string; to: string; levels: number[];
  make: (rng: Rng) => number;
}
const UNIT_CFGS: UnitCfg[] = [
  // livello 1: numeri interi / mezzi
  { kind: "length", from: "m", to: "cm", levels: [1], make: (r) => ri2(r, 2, 9) },
  { kind: "length", from: "cm", to: "m", levels: [1], make: (r) => ri2(r, 2, 9) * 100 },
  { kind: "length", from: "dm", to: "cm", levels: [1], make: (r) => ri2(r, 3, 9) },
  { kind: "length", from: "cm", to: "dm", levels: [1], make: (r) => ri2(r, 3, 9) * 10 },
  { kind: "length", from: "km", to: "m", levels: [1], make: (r) => ri2(r, 2, 9) },
  { kind: "length", from: "m", to: "km", levels: [1], make: (r) => ri2(r, 2, 9) * 1000 },
  { kind: "mass", from: "kg", to: "g", levels: [1], make: (r) => ri2(r, 2, 9) / 2 },
  { kind: "mass", from: "g", to: "kg", levels: [1], make: (r) => ri2(r, 2, 10) * 500 },
  { kind: "money", from: "€", to: "ct", levels: [1], make: (r) => ri2(r, 3, 19) / 2 },
  { kind: "money", from: "ct", to: "€", levels: [1], make: (r) => ri2(r, 3, 19) * 50 },
  // livello 2: decimali con virgola
  { kind: "length", from: "m", to: "cm", levels: [2, 3], make: (r) => (ri2(r, 21, 197) * 5) / 100 },
  { kind: "length", from: "cm", to: "m", levels: [2, 3], make: (r) => ri2(r, 21, 197) * 5 },
  { kind: "length", from: "km", to: "m", levels: [2, 3], make: (r) => (ri2(r, 3, 97) * 5) / 100 },
  { kind: "length", from: "m", to: "km", levels: [2, 3], make: (r) => ri2(r, 5, 95) * 50 },
  { kind: "length", from: "cm", to: "mm", levels: [2, 3], make: (r) => (ri2(r, 9, 99) * 5) / 10 },
  { kind: "length", from: "mm", to: "cm", levels: [2, 3], make: (r) => ri2(r, 7, 57) * 5 },
  { kind: "mass", from: "kg", to: "g", levels: [2, 3], make: (r) => (ri2(r, 3, 97) * 5) / 100 },
  { kind: "mass", from: "g", to: "kg", levels: [2, 3], make: (r) => ri2(r, 5, 95) * 50 },
  { kind: "mass", from: "t", to: "kg", levels: [2, 3], make: (r) => (ri2(r, 5, 130) * 5) / 100 },
  { kind: "mass", from: "kg", to: "t", levels: [2, 3], make: (r) => ri2(r, 5, 30) * 250 },
  { kind: "money", from: "€", to: "ct", levels: [2, 3], make: (r) => (ri2(r, 21, 399) * 5) / 100 },
  { kind: "money", from: "ct", to: "€", levels: [2, 3], make: (r) => ri2(r, 21, 399) * 5 },
  // livello 3: due gradini della scala
  { kind: "mass", from: "t", to: "g", levels: [3], make: (r) => (ri2(r, 5, 40) * 5) / 100 },
  { kind: "length", from: "m", to: "mm", levels: [3], make: (r) => (ri2(r, 21, 97) * 5) / 100 },
  { kind: "length", from: "km", to: "cm", levels: [3], make: (r) => (ri2(r, 5, 40) * 5) / 100 },
  { kind: "mass", from: "g", to: "mg", levels: [3], make: (r) => (ri2(r, 5, 95) * 5) / 100 },
];

const LADDERS: Record<string, { label: string; factor?: string }[]> = {
  length: [
    { label: "km", factor: "× 1.000" }, { label: "m", factor: "× 10" },
    { label: "dm", factor: "× 10" }, { label: "cm", factor: "× 10" }, { label: "mm" },
  ],
  mass: [
    { label: "t", factor: "× 1.000" }, { label: "kg", factor: "× 1.000" },
    { label: "g", factor: "× 1.000" }, { label: "mg" },
  ],
  money: [{ label: "€", factor: "× 100" }, { label: "ct" }],
};

interface MixedCfg {
  kind: string; main: string; sub: string; to: string;
  makeA: (rng: Rng) => number; makeB: (rng: Rng) => number;
}
const MIXED_CFGS: MixedCfg[] = [
  { kind: "length", main: "m", sub: "cm", to: "cm", makeA: (r) => ri2(r, 1, 9), makeB: (r) => ri2(r, 2, 95) },
  { kind: "length", main: "m", sub: "cm", to: "m", makeA: (r) => ri2(r, 1, 9), makeB: (r) => ri2(r, 1, 19) * 5 },
  { kind: "mass", main: "kg", sub: "g", to: "g", makeA: (r) => ri2(r, 1, 6), makeB: (r) => ri2(r, 1, 19) * 50 },
  { kind: "mass", main: "kg", sub: "g", to: "kg", makeA: (r) => ri2(r, 1, 6), makeB: (r) => ri2(r, 1, 19) * 50 },
  { kind: "money", main: "€", sub: "ct", to: "€", makeA: (r) => ri2(r, 2, 19), makeB: (r) => ri2(r, 1, 19) * 5 },
  { kind: "money", main: "€", sub: "ct", to: "ct", makeA: (r) => ri2(r, 2, 19), makeB: (r) => ri2(r, 1, 19) * 5 },
];

function genUnitConvert(level: 1 | 2 | 3, rng: Rng): GenExercise {
  if (level === 3 && rng() < 0.45) {
    const cfg = pick(rng, MIXED_CFGS);
    const a = cfg.makeA(rng), b = cfg.makeB(rng);
    const answer = r2(a * convertUnit(1, cfg.kind, cfg.main, cfg.to)
      + convertUnit(b, cfg.kind, cfg.sub, cfg.to));
    const mainInTo = convertUnit(1, cfg.kind, cfg.main, cfg.to);
    const given = `${fmt(a)} ${cfg.main} ${fmt(b)} ${cfg.sub}`;
    return {
      type: "unitConvert", block: BLOCK, level,
      params: { variant: "mixed", kind: cfg.kind, from: cfg.main, sub: cfg.sub, to: cfg.to, a, b },
      prompt: t(
        `Rechne um: ${given} = ? ${cfg.to}`,
        `Converti: ${given} = ? ${cfg.to}`,
        `Convert: ${given} = ? ${cfg.to}`,
      ),
      visual: { kind: "ladder", steps: LADDERS[cfg.kind], highlight: LADDERS[cfg.kind].findIndex((s) => s.label === cfg.main) },
      answer, tolerance: 0.001, unit: cfg.to,
      traps: cleanTraps([
        { value: a * (mainInTo / 10) + convertUnit(b, cfg.kind, cfg.sub, cfg.to), tag: "unit-factor" },
        { value: a * (mainInTo * 10) + convertUnit(b, cfg.kind, cfg.sub, cfg.to), tag: "unit-factor" },
        { value: answer * 10, tag: "unit-factor" },
        { value: answer / 10, tag: "unit-factor" },
      ], answer),
      defaultTag: "unit-factor",
      hint: t(
        `Rechne die beiden Teile getrennt um und addiere dann. Achtung bei der Null: 1 ${cfg.main} sind ${fmt(mainInTo)} ${cfg.to}.`,
        `Converti le due parti separatamente e poi sommale. Attenzione allo zero: 1 ${cfg.main} sono ${fmt(mainInTo)} ${cfg.to}.`,
        `Convert the two parts separately, then add them. Watch the zero: 1 ${cfg.main} is ${fmt(mainInTo)} ${cfg.to}.`,
      ),
      solution: [
        t(
          `${fmt(a)} ${cfg.main} = ${fmt(a * mainInTo)} ${cfg.to} und ${fmt(b)} ${cfg.sub} = ${fmt(convertUnit(b, cfg.kind, cfg.sub, cfg.to))} ${cfg.to}`,
          `${fmt(a)} ${cfg.main} = ${fmt(a * mainInTo)} ${cfg.to} e ${fmt(b)} ${cfg.sub} = ${fmt(convertUnit(b, cfg.kind, cfg.sub, cfg.to))} ${cfg.to}`,
          `${fmt(a)} ${cfg.main} = ${fmt(a * mainInTo)} ${cfg.to} and ${fmt(b)} ${cfg.sub} = ${fmt(convertUnit(b, cfg.kind, cfg.sub, cfg.to))} ${cfg.to}`,
        ),
        t(
          `Zusammen: ${fmt(answer)} ${cfg.to}`,
          `Insieme: ${fmt(answer)} ${cfg.to}`,
          `Together: ${fmt(answer)} ${cfg.to}`,
        ),
      ],
    };
  }

  const cfg = pick(rng, UNIT_CFGS.filter((c) => c.levels.includes(level)));
  const value = r2(cfg.make(rng));
  const answer = r2(convertUnit(value, cfg.kind, cfg.from, cfg.to));
  const factor = convertUnit(1, cfg.kind, cfg.from, cfg.to);
  const opNum = factor >= 1 ? factor : 1 / factor;
  const rel = factor >= 1
    ? `1 ${cfg.from} = ${fmt(factor)} ${cfg.to}`
    : `1 ${cfg.to} = ${fmt(opNum)} ${cfg.from}`;
  const op = factor >= 1 ? "·" : ":";
  const given = cfg.from === "€" ? fmtMoney(value) : `${fmt(value)} ${cfg.from}`;
  const ladder = LADDERS[cfg.kind];
  return {
    type: "unitConvert", block: BLOCK, level,
    params: { variant: "simple", kind: cfg.kind, from: cfg.from, to: cfg.to, value },
    prompt: t(
      `Rechne um: ${given} = ? ${cfg.to}`,
      `Converti: ${given} = ? ${cfg.to}`,
      `Convert: ${given} = ? ${cfg.to}`,
    ),
    visual: { kind: "ladder", steps: ladder, highlight: ladder.findIndex((s) => s.label === cfg.from) },
    answer, tolerance: 0.001, unit: cfg.to,
    traps: cleanTraps([
      { value: answer * 10, tag: "unit-factor" },
      { value: answer / 10, tag: "unit-factor" },
      { value, tag: "generic" },
    ], answer),
    defaultTag: "unit-factor",
    hint: t(
      `Merke: ${rel}. Von ${cfg.from} zu ${cfg.to} rechnest du ${factor >= 1 ? "mal" : "geteilt durch"} ${fmt(opNum)} — nicht mal 10!`,
      `Ricorda: ${rel}. Da ${cfg.from} a ${cfg.to} ${factor >= 1 ? "moltiplichi per" : "dividi per"} ${fmt(opNum)} — non per 10!`,
      `Remember: ${rel}. From ${cfg.from} to ${cfg.to} you ${factor >= 1 ? "multiply by" : "divide by"} ${fmt(opNum)} — not by 10!`,
    ),
    solution: [
      t(`Umrechnungszahl: ${rel}`, `Fattore di conversione: ${rel}`, `Conversion: ${rel}`),
      t(
        `${fmt(value)} ${op} ${fmt(opNum)} = ${fmt(answer)} ${cfg.to}`,
        `${fmt(value)} ${op} ${fmt(opNum)} = ${fmt(answer)} ${cfg.to}`,
        `${fmt(value)} ${op} ${fmt(opNum)} = ${fmt(answer)} ${cfg.to}`,
      ),
    ],
  };
}

// ------------------------------------------------------------------ moneyCalc
function genMoneyCalc(level: 1 | 2 | 3, rng: Rng): GenExercise {
  const variants = level === 1 ? ["twoItems", "change"]
    : level === 2 ? ["total", "change", "twoItems"]
    : ["twoStep", "kgTotal", "total"];
  const variant = pick(rng, variants);
  const base = { type: "moneyCalc", block: BLOCK, level, tolerance: 0.001, unit: "€", sach: true } as const;

  if (variant === "twoItems") {
    const p1 = (ri2(rng, 9, 99) * 5) / 100;
    const p2 = (ri2(rng, 9, 99) * 5) / 100;
    const answer = r2(p1 + p2);
    return {
      ...base,
      params: { variant, price: p1, price2: p2 },
      prompt: t(
        `Am Marktstand kosten ein Brot ${fmtMoney(p1)} und ein Saft ${fmtMoney(p2)}. Wie viel zahlst du zusammen?`,
        `Al banco del mercato un pane costa ${fmtMoney(p1)} e un succo ${fmtMoney(p2)}. Quanto paghi in tutto?`,
        `At the market stall, a loaf costs ${fmtMoney(p1)} and a juice ${fmtMoney(p2)}. How much do you pay altogether?`,
      ),
      answer,
      traps: cleanTraps([
        { value: Math.abs(p1 - p2), tag: "generic" },
        { value: Math.floor(p1) + Math.floor(p2), tag: "generic" },
        { value: answer + 1, tag: "generic" },
      ], answer),
      defaultTag: "generic",
      hint: t(
        "Addiere Euro und Cent getrennt. Werden die Cent 100 oder mehr, wird daraus 1 € mehr.",
        "Somma euro e centesimi separatamente. Se i centesimi arrivano a 100 o più, diventa 1 € in più.",
        "Add euros and cents separately. If the cents reach 100 or more, that makes 1 € extra.",
      ),
      solution: [
        t(
          `${fmtMoney(p1)} + ${fmtMoney(p2)} = ${fmtMoney(answer)}`,
          `${fmtMoney(p1)} + ${fmtMoney(p2)} = ${fmtMoney(answer)}`,
          `${fmtMoney(p1)} + ${fmtMoney(p2)} = ${fmtMoney(answer)}`,
        ),
      ],
    };
  }

  if (variant === "change") {
    const bill = level === 1 ? pick(rng, [5, 10]) : pick(rng, [10, 20, 50]);
    const price = (ri2(rng, 21, bill * 20 - 11) * 5) / 100;
    const answer = r2(bill - price);
    return {
      ...base,
      params: { variant, price, bill },
      prompt: t(
        `Du kaufst etwas für ${fmtMoney(price)} und zahlst mit einem ${fmt(bill)}-€-Schein. Wie viel Wechselgeld bekommst du?`,
        `Compri qualcosa per ${fmtMoney(price)} e paghi con una banconota da ${fmt(bill)} €. Quanto resto ricevi?`,
        `You buy something for ${fmtMoney(price)} and pay with a ${fmt(bill)} € note. How much change do you get?`,
      ),
      answer,
      traps: cleanTraps([
        { value: price, tag: "generic" },
        { value: bill - Math.floor(price), tag: "generic" },
        { value: answer + 1, tag: "generic" },
      ], answer),
      defaultTag: "generic",
      hint: t(
        `Rechne vom Preis bis ${fmtMoney(bill)} hoch: erst bis zum nächsten ganzen Euro, dann weiter.`,
        `Conta dal prezzo fino a ${fmtMoney(bill)}: prima fino al prossimo euro intero, poi avanti.`,
        `Count up from the price to ${fmtMoney(bill)}: first to the next whole euro, then on.`,
      ),
      solution: [
        t(
          `${fmtMoney(bill)} − ${fmtMoney(price)} = ${fmtMoney(answer)}`,
          `${fmtMoney(bill)} − ${fmtMoney(price)} = ${fmtMoney(answer)}`,
          `${fmtMoney(bill)} − ${fmtMoney(price)} = ${fmtMoney(answer)}`,
        ),
        t(
          `Probe: ${fmtMoney(price)} + ${fmtMoney(answer)} = ${fmtMoney(bill)}`,
          `Prova: ${fmtMoney(price)} + ${fmtMoney(answer)} = ${fmtMoney(bill)}`,
          `Check: ${fmtMoney(price)} + ${fmtMoney(answer)} = ${fmtMoney(bill)}`,
        ),
      ],
    };
  }

  if (variant === "kgTotal") {
    const price = pick(rng, [1.6, 2, 2.4, 2.8, 3.2, 3.6, 4]);
    const qty = pick(rng, [0.5, 1.5, 2.5]);
    const answer = r2(price * qty);
    return {
      ...base,
      params: { variant, price, qty },
      prompt: t(
        `1 kg Äpfel kostet ${fmtMoney(price)}. Du kaufst ${fmt(qty)} kg. Wie viel zahlst du?`,
        `1 kg di mele costa ${fmtMoney(price)}. Ne compri ${fmt(qty)} kg. Quanto paghi?`,
        `1 kg of apples costs ${fmtMoney(price)}. You buy ${fmt(qty)} kg. How much do you pay?`,
      ),
      answer,
      traps: cleanTraps([
        { value: price + qty, tag: "generic" },
        { value: price * Math.ceil(qty), tag: "generic" },
        { value: price / 2, tag: "generic" },
      ], answer),
      defaultTag: "generic",
      hint: t(
        `Ein halbes Kilo kostet die Hälfte von ${fmtMoney(price)}. Zerlege ${fmt(qty)} kg in ganze Kilo und ein halbes Kilo.`,
        `Mezzo chilo costa metà di ${fmtMoney(price)}. Scomponi ${fmt(qty)} kg in chili interi e mezzo chilo.`,
        `Half a kilo costs half of ${fmtMoney(price)}. Split ${fmt(qty)} kg into whole kilos and half a kilo.`,
      ),
      solution: [
        t(
          `${fmt(qty)} · ${fmtMoney(price)} = ${fmtMoney(answer)}`,
          `${fmt(qty)} · ${fmtMoney(price)} = ${fmtMoney(answer)}`,
          `${fmt(qty)} · ${fmtMoney(price)} = ${fmtMoney(answer)}`,
        ),
      ],
    };
  }

  // total / twoStep: n Stück zum Stückpreis, bei twoStep mit Wechselgeld
  const n = ri2(rng, 2, level === 3 ? 6 : 9);
  const price = (ri2(rng, 7, level === 3 ? 59 : 99) * 5) / 100;
  const total = r2(n * price);
  if (variant === "total") {
    return {
      ...base,
      params: { variant, n, price },
      prompt: t(
        `Ein Stück kostet ${fmtMoney(price)}. Du kaufst ${fmt(n)} Stück. Wie viel zahlst du insgesamt?`,
        `Un pezzo costa ${fmtMoney(price)}. Ne compri ${fmt(n)}. Quanto paghi in tutto?`,
        `One item costs ${fmtMoney(price)}. You buy ${fmt(n)} of them. How much do you pay altogether?`,
      ),
      answer: total,
      traps: cleanTraps([
        { value: price + n, tag: "generic" },
        { value: price * (n - 1), tag: "generic" },
        { value: price * (n + 1), tag: "generic" },
      ], total),
      defaultTag: "generic",
      hint: t(
        `Malnehmen statt Plus: ${fmt(n)} mal derselbe Preis. Rechne erst ${fmt(n)} mal die Euro, dann ${fmt(n)} mal die Cent.`,
        `Moltiplica, non sommare: ${fmt(n)} volte lo stesso prezzo. Prima ${fmt(n)} per gli euro, poi ${fmt(n)} per i centesimi.`,
        `Multiply, don't add: ${fmt(n)} times the same price. First ${fmt(n)} times the euros, then ${fmt(n)} times the cents.`,
      ),
      solution: [
        t(
          `${fmt(n)} · ${fmtMoney(price)} = ${fmtMoney(total)}`,
          `${fmt(n)} · ${fmtMoney(price)} = ${fmtMoney(total)}`,
          `${fmt(n)} · ${fmtMoney(price)} = ${fmtMoney(total)}`,
        ),
      ],
    };
  }

  const bill = pick(rng, [10, 20, 50].filter((b) => b > total + 0.5));
  const answer = r2(bill - total);
  return {
    ...base,
    params: { variant, n, price, bill },
    prompt: t(
      `Ein Stück kostet ${fmtMoney(price)}. Du kaufst ${fmt(n)} Stück und zahlst mit einem ${fmt(bill)}-€-Schein. Wie viel Wechselgeld bekommst du?`,
      `Un pezzo costa ${fmtMoney(price)}. Ne compri ${fmt(n)} e paghi con una banconota da ${fmt(bill)} €. Quanto resto ricevi?`,
      `One item costs ${fmtMoney(price)}. You buy ${fmt(n)} and pay with a ${fmt(bill)} € note. How much change do you get?`,
    ),
    answer,
    traps: cleanTraps([
      { value: total, tag: "generic" },
      { value: bill - price, tag: "generic" },
      { value: answer + 1, tag: "generic" },
    ], answer),
    defaultTag: "generic",
    hint: t(
      "Zwei Schritte: erst den Gesamtpreis ausrechnen, dann vom Schein abziehen.",
      "Due passi: prima calcola il prezzo totale, poi sottrailo dalla banconota.",
      "Two steps: first work out the total price, then subtract it from the note.",
    ),
    solution: [
      t(
        `Gesamtpreis: ${fmt(n)} · ${fmtMoney(price)} = ${fmtMoney(total)}`,
        `Prezzo totale: ${fmt(n)} · ${fmtMoney(price)} = ${fmtMoney(total)}`,
        `Total price: ${fmt(n)} · ${fmtMoney(price)} = ${fmtMoney(total)}`,
      ),
      t(
        `Wechselgeld: ${fmtMoney(bill)} − ${fmtMoney(total)} = ${fmtMoney(answer)}`,
        `Resto: ${fmtMoney(bill)} − ${fmtMoney(total)} = ${fmtMoney(answer)}`,
        `Change: ${fmtMoney(bill)} − ${fmtMoney(total)} = ${fmtMoney(answer)}`,
      ),
    ],
  };
}

// ---------------------------------------------------------------- timeConvert
const clockFmt = (totalMin: number) =>
  `${Math.floor(totalMin / 60)}:${String(totalMin % 60).padStart(2, "0")}`;

function genTimeConvert(level: 1 | 2 | 3, rng: Rng): GenExercise {
  const variants = level === 1 ? ["hToMin", "minToS", "hmToMin"]
    : level === 2 ? ["hToMin", "minToH", "sToMin", "hmToMin"]
    : ["duration", "remainder", "daysToH", "minToH", "hToMin"];
  const variant = pick(rng, variants);
  const base = { type: "timeConvert", block: BLOCK, level, tolerance: 0.001 } as const;

  if (variant === "hToMin") {
    const value = level === 1
      ? pick(rng, [0.5, 1, 1.5, 2, 2.5, 3, 4])
      : level === 2
        ? pick(rng, [0.25, 0.5, 0.75, 1.25, 1.5, 1.75, 2.25, 2.5, 3.5])
        : pick(rng, [0.1, 0.2, 0.3, 0.75, 1.1, 1.25, 2.2, 2.75]);
    const answer = r2(value * 60);
    return {
      ...base,
      params: { variant, value },
      prompt: t(
        `Rechne um: ${fmt(value)} h = ? min`,
        `Converti: ${fmt(value)} h = ? min`,
        `Convert: ${fmt(value)} h = ? min`,
      ),
      visual: { kind: "clock", minutes: answer, label: `${fmt(value)} h` },
      answer, unit: "min",
      traps: cleanTraps([
        { value: value * 100, tag: "time-base100" },
        { value: value * 10, tag: "time-base100" },
      ], answer),
      defaultTag: "time-base100",
      hint: t(
        "1 Stunde hat 60 Minuten, nicht 100. Die Hälfte von 60 ist 30, ein Viertel ist 15.",
        "Un'ora ha 60 minuti, non 100. La metà di 60 è 30, un quarto è 15.",
        "One hour has 60 minutes, not 100. Half of 60 is 30, a quarter is 15.",
      ),
      solution: [
        t(
          `${fmt(value)} · 60 min = ${fmt(answer)} min`,
          `${fmt(value)} · 60 min = ${fmt(answer)} min`,
          `${fmt(value)} · 60 min = ${fmt(answer)} min`,
        ),
      ],
    };
  }

  if (variant === "minToH") {
    const value = ri2(rng, 2, 15) * 15;
    const answer = r2(value / 60);
    return {
      ...base,
      params: { variant, value },
      prompt: t(
        `Rechne um: ${fmt(value)} min = ? h`,
        `Converti: ${fmt(value)} min = ? h`,
        `Convert: ${fmt(value)} min = ? h`,
      ),
      visual: { kind: "clock", minutes: value, label: `${fmt(value)} min` },
      answer, unit: "h",
      traps: cleanTraps([
        { value: value / 100, tag: "time-base100" },
        { value: value / 10, tag: "time-base100" },
      ], answer),
      defaultTag: "time-base100",
      hint: t(
        "Teile durch 60, nicht durch 100: 30 min sind eine halbe Stunde, also 0,5 h.",
        "Dividi per 60, non per 100: 30 min sono mezz'ora, cioè 0,5 h.",
        "Divide by 60, not by 100: 30 min is half an hour, that is 0,5 h.",
      ),
      solution: [
        t(
          `${fmt(value)} min : 60 = ${fmt(answer)} h`,
          `${fmt(value)} min : 60 = ${fmt(answer)} h`,
          `${fmt(value)} min : 60 = ${fmt(answer)} h`,
        ),
      ],
    };
  }

  if (variant === "minToS" || variant === "sToMin") {
    const toS = variant === "minToS";
    const value = toS ? ri2(rng, 2, 9) : ri2(rng, 2, 18) * 30;
    const answer = toS ? value * 60 : r2(value / 60);
    return {
      ...base,
      params: { variant, value },
      prompt: t(
        `Rechne um: ${fmt(value)} ${toS ? "min" : "s"} = ? ${toS ? "s" : "min"}`,
        `Converti: ${fmt(value)} ${toS ? "min" : "s"} = ? ${toS ? "s" : "min"}`,
        `Convert: ${fmt(value)} ${toS ? "min" : "s"} = ? ${toS ? "s" : "min"}`,
      ),
      answer, unit: toS ? "s" : "min",
      traps: cleanTraps([
        { value: toS ? value * 100 : value / 100, tag: "time-base100" },
        { value: toS ? value * 10 : value / 10, tag: "time-base100" },
      ], answer),
      defaultTag: "time-base100",
      hint: t(
        "1 Minute hat 60 Sekunden. Auch hier gilt die 60, nicht die 100.",
        "Un minuto ha 60 secondi. Anche qui vale il 60, non il 100.",
        "One minute has 60 seconds. Here too it is 60, not 100.",
      ),
      solution: [
        t(
          toS ? `${fmt(value)} · 60 s = ${fmt(answer)} s` : `${fmt(value)} s : 60 = ${fmt(answer)} min`,
          toS ? `${fmt(value)} · 60 s = ${fmt(answer)} s` : `${fmt(value)} s : 60 = ${fmt(answer)} min`,
          toS ? `${fmt(value)} · 60 s = ${fmt(answer)} s` : `${fmt(value)} s : 60 = ${fmt(answer)} min`,
        ),
      ],
    };
  }

  if (variant === "hmToMin") {
    const h = ri2(rng, 1, level === 1 ? 3 : 5);
    const m = pick(rng, [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55]);
    const answer = h * 60 + m;
    return {
      ...base,
      params: { variant, h, m },
      prompt: t(
        `Wie viele Minuten sind ${fmt(h)} h ${fmt(m)} min?`,
        `Quanti minuti sono ${fmt(h)} h ${fmt(m)} min?`,
        `How many minutes are ${fmt(h)} h ${fmt(m)} min?`,
      ),
      visual: { kind: "clock", minutes: answer, label: `${fmt(h)} h ${fmt(m)} min` },
      answer, unit: "min",
      traps: cleanTraps([
        { value: h * 100 + m, tag: "time-base100" },
        { value: h + m, tag: "generic" },
      ], answer),
      defaultTag: "time-base100",
      hint: t(
        `Jede Stunde zählt 60 Minuten: erst ${fmt(h)} · 60 rechnen, dann die ${fmt(m)} Minuten dazu.`,
        `Ogni ora vale 60 minuti: prima calcola ${fmt(h)} · 60, poi aggiungi i ${fmt(m)} minuti.`,
        `Each hour counts 60 minutes: first work out ${fmt(h)} · 60, then add the ${fmt(m)} minutes.`,
      ),
      solution: [
        t(
          `${fmt(h)} · 60 min + ${fmt(m)} min = ${fmt(answer)} min`,
          `${fmt(h)} · 60 min + ${fmt(m)} min = ${fmt(answer)} min`,
          `${fmt(h)} · 60 min + ${fmt(m)} min = ${fmt(answer)} min`,
        ),
      ],
    };
  }

  if (variant === "duration") {
    const start = ri2(rng, 8, 15) * 60 + pick(rng, [5, 10, 15, 20, 25, 35, 40, 45, 50, 55]);
    const dur = pick(rng, [35, 40, 45, 50, 55, 65, 75, 80, 90, 95, 105, 110, 125]);
    const end = start + dur;
    const base100Trap = (Math.floor(end / 60) * 100 + (end % 60))
      - (Math.floor(start / 60) * 100 + (start % 60));
    return {
      ...base,
      params: { variant, start, end },
      prompt: t(
        `Ein Film beginnt um ${clockFmt(start)} Uhr und endet um ${clockFmt(end)} Uhr. Wie viele Minuten dauert er?`,
        `Un film inizia alle ${clockFmt(start)} e finisce alle ${clockFmt(end)}. Quanti minuti dura?`,
        `A film starts at ${clockFmt(start)} and ends at ${clockFmt(end)}. How many minutes does it last?`,
      ),
      visual: { kind: "clock", minutes: start, label: `Start ${clockFmt(start)}` },
      answer: dur, unit: "min", sach: true,
      traps: cleanTraps([
        { value: base100Trap, tag: "time-base100" },
        { value: dur + 30, tag: "generic" },
        { value: Math.abs((end % 60) - (start % 60)), tag: "generic" },
      ], dur),
      defaultTag: "time-base100",
      hint: t(
        `Rechne in zwei Schritten: von ${clockFmt(start)} bis zur nächsten vollen Stunde, dann weiter bis ${clockFmt(end)}. Eine Stunde hat 60 Minuten.`,
        `Calcola in due passi: dalle ${clockFmt(start)} alla prossima ora intera, poi fino alle ${clockFmt(end)}. Un'ora ha 60 minuti.`,
        `Work in two steps: from ${clockFmt(start)} to the next full hour, then on to ${clockFmt(end)}. One hour has 60 minutes.`,
      ),
      solution: [
        t(
          `Von ${clockFmt(start)} bis ${clockFmt(end)} sind es ${fmt(dur)} Minuten.`,
          `Dalle ${clockFmt(start)} alle ${clockFmt(end)} sono ${fmt(dur)} minuti.`,
          `From ${clockFmt(start)} to ${clockFmt(end)} is ${fmt(dur)} minutes.`,
        ),
        t(
          `Probe: ${clockFmt(start)} + ${fmt(dur)} min = ${clockFmt(end)}`,
          `Prova: ${clockFmt(start)} + ${fmt(dur)} min = ${clockFmt(end)}`,
          `Check: ${clockFmt(start)} + ${fmt(dur)} min = ${clockFmt(end)}`,
        ),
      ],
    };
  }

  if (variant === "remainder") {
    const h = ri2(rng, 1, 4);
    const m = pick(rng, [5, 10, 15, 20, 25, 35, 40, 45, 50, 55]);
    const value = h * 60 + m;
    return {
      ...base,
      params: { variant, value, h },
      prompt: t(
        `${fmt(value)} min sind ${fmt(h)} volle Stunden und wie viele Minuten noch dazu?`,
        `${fmt(value)} min sono ${fmt(h)} ore intere e quanti minuti in più?`,
        `${fmt(value)} min is ${fmt(h)} full hours and how many extra minutes?`,
      ),
      visual: { kind: "clock", minutes: value, label: `${fmt(value)} min` },
      answer: m, unit: "min",
      traps: cleanTraps([
        { value: value - h * 100, tag: "time-base100" },
        { value: m + 30, tag: "generic" },
      ], m),
      defaultTag: "time-base100",
      hint: t(
        `${fmt(h)} Stunden sind ${fmt(h)} · 60 = ${fmt(h * 60)} Minuten. Ziehe sie von ${fmt(value)} ab.`,
        `${fmt(h)} ore sono ${fmt(h)} · 60 = ${fmt(h * 60)} minuti. Sottraili da ${fmt(value)}.`,
        `${fmt(h)} hours are ${fmt(h)} · 60 = ${fmt(h * 60)} minutes. Subtract them from ${fmt(value)}.`,
      ),
      solution: [
        t(
          `${fmt(value)} min − ${fmt(h * 60)} min = ${fmt(m)} min`,
          `${fmt(value)} min − ${fmt(h * 60)} min = ${fmt(m)} min`,
          `${fmt(value)} min − ${fmt(h * 60)} min = ${fmt(m)} min`,
        ),
      ],
    };
  }

  // daysToH
  const value = pick(rng, [0.5, 1.5, 2, 2.5, 3]);
  const answer = r2(value * 24);
  return {
    ...base,
    params: { variant, value },
    prompt: t(
      `Rechne um: ${fmt(value)} d = ? h (d heißt Tage)`,
      `Converti: ${fmt(value)} d = ? h (d significa giorni)`,
      `Convert: ${fmt(value)} d = ? h (d means days)`,
    ),
    answer, unit: "h",
    traps: cleanTraps([
      { value: value * 10, tag: "generic" },
      { value: value * 100, tag: "time-base100" },
    ], answer),
    defaultTag: "generic",
    hint: t(
      "Ein Tag hat 24 Stunden. Ein halber Tag sind 12 Stunden.",
      "Un giorno ha 24 ore. Mezzo giorno sono 12 ore.",
      "One day has 24 hours. Half a day is 12 hours.",
    ),
    solution: [
      t(
        `${fmt(value)} · 24 h = ${fmt(answer)} h`,
        `${fmt(value)} · 24 h = ${fmt(answer)} h`,
        `${fmt(value)} · 24 h = ${fmt(answer)} h`,
      ),
    ],
  };
}

// ------------------------------------------------------------------- dreisatz
interface DreiCtx {
  id: string; unit: string; tableHead: [string, string];
  prompt: (a: number, b: number, c: number) => L;
  reversePrompt?: (a: number, b: number, money: number) => L;
  fmtB: (b: number) => string;
}
const DREI_CTX: DreiCtx[] = [
  {
    id: "hefte", unit: "€", tableHead: ["Hefte", "Preis"],
    prompt: (a, b, c) => t(
      `${fmt(a)} Hefte kosten ${fmtMoney(b)}. Wie viel kosten ${fmt(c)} Hefte?`,
      `${fmt(a)} quaderni costano ${fmtMoney(b)}. Quanto costano ${fmt(c)} quaderni?`,
      `${fmt(a)} notebooks cost ${fmtMoney(b)}. How much do ${fmt(c)} notebooks cost?`,
    ),
    reversePrompt: (a, b, money) => t(
      `${fmt(a)} Hefte kosten ${fmtMoney(b)}. Wie viele Hefte bekommst du für ${fmtMoney(money)}?`,
      `${fmt(a)} quaderni costano ${fmtMoney(b)}. Quanti quaderni ricevi per ${fmtMoney(money)}?`,
      `${fmt(a)} notebooks cost ${fmtMoney(b)}. How many notebooks do you get for ${fmtMoney(money)}?`,
    ),
    fmtB: fmtMoney,
  },
  {
    id: "aepfel", unit: "€", tableHead: ["kg", "Preis"],
    prompt: (a, b, c) => t(
      `${fmt(a)} kg Äpfel kosten ${fmtMoney(b)}. Wie viel kosten ${fmt(c)} kg Äpfel?`,
      `${fmt(a)} kg di mele costano ${fmtMoney(b)}. Quanto costano ${fmt(c)} kg di mele?`,
      `${fmt(a)} kg of apples cost ${fmtMoney(b)}. How much do ${fmt(c)} kg of apples cost?`,
    ),
    reversePrompt: (a, b, money) => t(
      `${fmt(a)} kg Äpfel kosten ${fmtMoney(b)}. Wie viele kg Äpfel bekommst du für ${fmtMoney(money)}?`,
      `${fmt(a)} kg di mele costano ${fmtMoney(b)}. Quanti kg di mele ricevi per ${fmtMoney(money)}?`,
      `${fmt(a)} kg of apples cost ${fmtMoney(b)}. How many kg of apples do you get for ${fmtMoney(money)}?`,
    ),
    fmtB: fmtMoney,
  },
  {
    id: "seiten", unit: "Seiten", tableHead: ["Minuten", "Seiten"],
    prompt: (a, b, c) => t(
      `In ${fmt(a)} Minuten liest Lena ${fmt(b)} Seiten. Wie viele Seiten liest sie in ${fmt(c)} Minuten, wenn sie gleich schnell liest?`,
      `In ${fmt(a)} minuti Lena legge ${fmt(b)} pagine. Quante pagine legge in ${fmt(c)} minuti, se va alla stessa velocità?`,
      `In ${fmt(a)} minutes Lena reads ${fmt(b)} pages. How many pages does she read in ${fmt(c)} minutes at the same speed?`,
    ),
    fmtB: (b) => `${fmt(b)} Seiten`,
  },
  {
    id: "flaschen", unit: "l", tableHead: ["Flaschen", "Liter"],
    prompt: (a, b, c) => t(
      `${fmt(a)} Flaschen enthalten zusammen ${fmt(b)} l Saft. Wie viel Saft enthalten ${fmt(c)} Flaschen?`,
      `${fmt(a)} bottiglie contengono insieme ${fmt(b)} l di succo. Quanto succo contengono ${fmt(c)} bottiglie?`,
      `${fmt(a)} bottles hold ${fmt(b)} l of juice altogether. How much juice do ${fmt(c)} bottles hold?`,
    ),
    fmtB: (b) => `${fmt(b)} l`,
  },
];

function genDreisatz(level: 1 | 2 | 3, rng: Rng): GenExercise {
  const base = { type: "dreisatz", block: BLOCK, level, tolerance: 0.001, sach: true } as const;
  const hint = t(
    "Dreisatz: Rechne über die 1. Erst ausrechnen, wie viel eins wert ist, dann mal die neue Anzahl. Mehr Stück heißt mehr Preis!",
    "Dreisatz: passa dall'1. Prima calcola quanto vale uno, poi moltiplica per la nuova quantità. Più pezzi significa più prezzo!",
    "Rule of three: go via 1. First work out what one is worth, then multiply by the new amount. More items means more price!",
  );

  if (level === 3 && rng() < 0.4) {
    // Rückwärts: Geld -> Anzahl
    const ctx = pick(rng, DREI_CTX.filter((c) => c.reversePrompt));
    const u = (ri2(rng, 9, 59) * 5) / 100;
    const a = ri2(rng, 2, 8);
    let count = ri2(rng, 3, 12);
    if (count === a) count += 1;
    const b = r2(a * u);
    const money = r2(count * u);
    const unit = ctx.id === "aepfel" ? "kg" : "Hefte";
    return {
      ...base,
      params: { variant: "reverse", context: ctx.id, a, b, money },
      prompt: ctx.reversePrompt!(a, b, money),
      visual: {
        kind: "table", highlightRow: 2,
        rows: [ctx.tableHead, [fmt(a), ctx.fmtB(b)], ["1", fmtMoney(u)], ["?", fmtMoney(money)]],
      },
      answer: count, unit,
      traps: cleanTraps([
        { value: money * u, tag: "dreisatz-inverse" },
        { value: money - b, tag: "generic" },
        { value: a, tag: "generic" },
      ], count),
      defaultTag: "dreisatz-inverse",
      hint,
      solution: [
        t(
          `Eins kostet: ${fmtMoney(b)} : ${fmt(a)} = ${fmtMoney(u)}`,
          `Uno costa: ${fmtMoney(b)} : ${fmt(a)} = ${fmtMoney(u)}`,
          `One costs: ${fmtMoney(b)} : ${fmt(a)} = ${fmtMoney(u)}`,
        ),
        t(
          `${fmtMoney(money)} : ${fmtMoney(u)} = ${fmt(count)}`,
          `${fmtMoney(money)} : ${fmtMoney(u)} = ${fmt(count)}`,
          `${fmtMoney(money)} : ${fmtMoney(u)} = ${fmt(count)}`,
        ),
      ],
    };
  }

  const ctx = level === 1
    ? pick(rng, DREI_CTX.filter((c) => c.id !== "aepfel"))
    : pick(rng, DREI_CTX);
  let u: number, a: number, c: number;
  if (ctx.id === "seiten") {
    u = ri2(rng, 1, 3); a = ri2(rng, 2, 6); c = ri2(rng, 3, 12);
  } else if (ctx.id === "flaschen") {
    u = pick(rng, [0.5, 1, 1.5, 2]); a = ri2(rng, 2, 6); c = ri2(rng, 3, 10);
  } else if (ctx.id === "aepfel" && level === 3 && rng() < 0.5) {
    u = pick(rng, [1.6, 2, 2.4, 2.8, 3.2, 3.6, 4]); a = ri2(rng, 2, 5);
    c = pick(rng, [0.5, 1.5, 2.5, 3.5]);
  } else {
    u = level === 1 ? pick(rng, [0.5, 1, 1.5, 2, 2.5])
      : (ri2(rng, 9, 79) * 5) / 100;
    a = ri2(rng, 2, 8); c = ri2(rng, 3, 12);
  }
  if (c === a) c += 1;
  const b = r2(a * u);
  const answer = r2(dreisatz(a, b, c));
  const fmtAns = ctx.unit === "€" ? fmtMoney(answer)
    : ctx.unit === "l" ? `${fmt(answer)} l` : `${fmt(answer)} Seiten`;
  const fmtU = ctx.unit === "€" ? fmtMoney(u)
    : ctx.unit === "l" ? `${fmt(u)} l` : `${fmt(u)} Seiten`;
  return {
    ...base,
    params: { variant: "normal", context: ctx.id, a, b, c },
    prompt: ctx.prompt(a, b, c),
    visual: {
      kind: "table", highlightRow: 2,
      rows: [ctx.tableHead, [fmt(a), ctx.fmtB(b)], ["1", "?"], [fmt(c), "?"]],
    },
    answer, unit: ctx.unit,
    traps: cleanTraps([
      { value: (b * a) / c, tag: "dreisatz-inverse" },
      { value: u, tag: "generic" },
      ...(c > a ? [{ value: b + (c - a), tag: "generic" as ErrorTag }] : []),
    ], answer),
    defaultTag: "dreisatz-inverse",
    hint,
    solution: [
      t(
        `Über die 1: ${ctx.fmtB(b)} : ${fmt(a)} = ${fmtU} für eins.`,
        `Passando dall'1: ${ctx.fmtB(b)} : ${fmt(a)} = ${fmtU} per uno.`,
        `Via 1: ${ctx.fmtB(b)} : ${fmt(a)} = ${fmtU} for one.`,
      ),
      t(
        `${fmt(c)} · ${fmtU} = ${fmtAns}`,
        `${fmt(c)} · ${fmtU} = ${fmtAns}`,
        `${fmt(c)} · ${fmtU} = ${fmtAns}`,
      ),
    ],
  };
}

// ------------------------------------------------------------------- mapScale
function genMapScale(level: 1 | 2 | 3, rng: Rng): GenExercise {
  const k = level === 1 ? pick(rng, [50, 100, 200])
    : level === 2 ? pick(rng, [500, 1000, 5000])
    : pick(rng, [10000, 25000, 50000]);
  const mapCm = level === 1 ? ri2(rng, 2, 12)
    : pick(rng, [2, 2.5, 3, 3.5, 4, 4.5, 5, 6, 6.5, 7, 8, 9, 10, 12]);
  const realCm = scaleToReal(mapCm, k);
  // km nur, wenn der Wert sauber mit max. 2 Dezimalstellen aufgeht (sonst m)
  const realUnit = realCm >= 100000 && realCm % 1000 === 0 ? "km" : "m";
  const realValue = r2(convertUnit(realCm, "length", "cm", realUnit));
  const toReal = level === 1 ? rng() < 0.8 : rng() < 0.55;
  const model = k <= 200 && rng() < 0.5;
  const base = { type: "mapScale", block: BLOCK, level, tolerance: 0.001, sach: true } as const;
  const hint = t(
    `Maßstab 1 : ${fmt(k)} heißt: 1 cm auf der Karte sind ${fmt(k)} cm in Wirklichkeit. Karte zu Wirklichkeit: malnehmen. Zurück: teilen.`,
    `Scala (Maßstab) 1 : ${fmt(k)} significa: 1 cm sulla carta sono ${fmt(k)} cm nella realtà. Dalla carta alla realtà: moltiplica. Al ritorno: dividi.`,
    `Scale (Maßstab) 1 : ${fmt(k)} means: 1 cm on the map is ${fmt(k)} cm in reality. Map to reality: multiply. Back: divide.`,
  );

  if (toReal) {
    const prompt = model
      ? t(
          `Ein Modellauto hat den Maßstab 1 : ${fmt(k)}. Das Modell ist ${fmt(mapCm)} cm lang. Wie lang ist das Auto in Wirklichkeit? Gib die Länge in ${realUnit} an.`,
          `Un modellino ha scala (Maßstab) 1 : ${fmt(k)}. Il modellino è lungo ${fmt(mapCm)} cm. Quanto è lunga l'auto nella realtà? Dai la lunghezza in ${realUnit}.`,
          `A model car has scale (Maßstab) 1 : ${fmt(k)}. The model is ${fmt(mapCm)} cm long. How long is the car in reality? Give the length in ${realUnit}.`,
        )
      : t(
          `Auf einer Karte mit dem Maßstab 1 : ${fmt(k)} ist der Weg von der Schule zum Park ${fmt(mapCm)} cm lang. Wie lang ist der Weg in Wirklichkeit? Gib die Länge in ${realUnit} an.`,
          `Su una carta con scala (Maßstab) 1 : ${fmt(k)} la strada dalla scuola al parco è lunga ${fmt(mapCm)} cm. Quanto è lunga nella realtà? Dai la lunghezza in ${realUnit}.`,
          `On a map with scale (Maßstab) 1 : ${fmt(k)}, the way from school to the park is ${fmt(mapCm)} cm long. How long is it in reality? Give the length in ${realUnit}.`,
        );
    return {
      ...base,
      params: { direction: "toReal", k, mapCm, realValue, realUnit },
      prompt,
      visual: {
        kind: "table", highlightRow: 2,
        rows: [["Karte", "Wirklichkeit"], ["1 cm", `${fmt(k)} cm`], [`${fmt(mapCm)} cm`, "?"]],
      },
      answer: realValue, unit: realUnit,
      traps: cleanTraps([
        { value: realValue * 10, tag: "scale-factor" },
        { value: realValue / 10, tag: "scale-factor" },
        { value: realCm, tag: "unit-factor" },
      ], realValue),
      defaultTag: "scale-factor",
      hint,
      solution: [
        t(
          `${fmt(mapCm)} cm · ${fmt(k)} = ${fmt(realCm)} cm in Wirklichkeit.`,
          `${fmt(mapCm)} cm · ${fmt(k)} = ${fmt(realCm)} cm nella realtà.`,
          `${fmt(mapCm)} cm · ${fmt(k)} = ${fmt(realCm)} cm in reality.`,
        ),
        t(
          `${fmt(realCm)} cm = ${fmt(realValue)} ${realUnit}`,
          `${fmt(realCm)} cm = ${fmt(realValue)} ${realUnit}`,
          `${fmt(realCm)} cm = ${fmt(realValue)} ${realUnit}`,
        ),
      ],
    };
  }

  const answer = r2(scaleToMap(realCm, k));
  return {
    ...base,
    params: { direction: "toMap", k, mapCm, realValue, realUnit },
    prompt: model
      ? t(
          `Ein Auto ist in Wirklichkeit ${fmt(realValue)} ${realUnit} lang. Das Modell hat den Maßstab 1 : ${fmt(k)}. Wie lang ist das Modell?`,
          `Un'auto nella realtà è lunga ${fmt(realValue)} ${realUnit}. Il modellino ha scala (Maßstab) 1 : ${fmt(k)}. Quanto è lungo il modellino?`,
          `A car is ${fmt(realValue)} ${realUnit} long in reality. The model has scale (Maßstab) 1 : ${fmt(k)}. How long is the model?`,
        )
      : t(
          `Der Weg von der Schule zum Park ist in Wirklichkeit ${fmt(realValue)} ${realUnit} lang. Die Karte hat den Maßstab 1 : ${fmt(k)}. Wie lang ist der Weg auf der Karte?`,
          `La strada dalla scuola al parco nella realtà è lunga ${fmt(realValue)} ${realUnit}. La carta ha scala (Maßstab) 1 : ${fmt(k)}. Quanto è lunga la strada sulla carta?`,
          `The way from school to the park is ${fmt(realValue)} ${realUnit} long in reality. The map has scale (Maßstab) 1 : ${fmt(k)}. How long is the way on the map?`,
        ),
    visual: {
      kind: "table", highlightRow: 2,
      rows: [["Karte", "Wirklichkeit"], ["1 cm", `${fmt(k)} cm`], ["?", `${fmt(realValue)} ${realUnit}`]],
    },
    answer, unit: "cm",
    traps: cleanTraps([
      { value: answer * 10, tag: "scale-factor" },
      { value: answer / 10, tag: "scale-factor" },
      { value: realValue * k, tag: "scale-factor" },
    ], answer),
    defaultTag: "scale-factor",
    hint,
    solution: [
      t(
        `Erst in cm umrechnen: ${fmt(realValue)} ${realUnit} = ${fmt(realCm)} cm.`,
        `Prima converti in cm: ${fmt(realValue)} ${realUnit} = ${fmt(realCm)} cm.`,
        `First convert to cm: ${fmt(realValue)} ${realUnit} = ${fmt(realCm)} cm.`,
      ),
      t(
        `${fmt(realCm)} cm : ${fmt(k)} = ${fmt(answer)} cm auf der Karte.`,
        `${fmt(realCm)} cm : ${fmt(k)} = ${fmt(answer)} cm sulla carta.`,
        `${fmt(realCm)} cm : ${fmt(k)} = ${fmt(answer)} cm on the map.`,
      ),
    ],
  };
}

// --------------------------------------------------------------- estimateSize
interface EstTpl {
  id: string; q: L; correct: string; far: string[]; near: string[];
  value: number; unit: string; tag: ErrorTag;
}
const EST_TEMPLATES: EstTpl[] = [
  {
    id: "tuer", value: 2, unit: "m", tag: "unit-factor", correct: "2 m",
    q: t("Wie hoch ist eine normale Zimmertür ungefähr?", "Quanto è alta circa una normale porta di una stanza?", "About how tall is a normal room door?"),
    far: ["20 cm", "20 m", "200 m"], near: ["1,20 m", "5 m", "20 cm"],
  },
  {
    id: "apfel", value: 150, unit: "g", tag: "unit-factor", correct: "150 g",
    q: t("Wie schwer ist ein Apfel ungefähr?", "Quanto pesa circa una mela?", "About how heavy is an apple?"),
    far: ["1,5 g", "15 kg", "150 kg"], near: ["15 g", "1,5 kg", "15 kg"],
  },
  {
    id: "bleistift", value: 17, unit: "cm", tag: "unit-factor", correct: "17 cm",
    q: t("Wie lang ist ein normaler Bleistift ungefähr?", "Quanto è lunga circa una normale matita?", "About how long is a normal pencil?"),
    far: ["17 mm", "1,7 m", "17 m"], near: ["1,7 cm", "70 cm", "1,7 m"],
  },
  {
    id: "schulranzen", value: 5, unit: "kg", tag: "unit-factor", correct: "5 kg",
    q: t("Wie schwer ist ein gepackter Schulranzen ungefähr?", "Quanto pesa circa uno zaino di scuola pieno?", "About how heavy is a packed school bag?"),
    far: ["50 g", "500 kg", "5 t"], near: ["500 g", "50 kg", "500 kg"],
  },
  {
    id: "klassenraum", value: 8, unit: "m", tag: "unit-factor", correct: "8 m",
    q: t("Wie lang ist ein Klassenraum ungefähr?", "Quanto è lunga circa un'aula?", "About how long is a classroom?"),
    far: ["80 cm", "800 m", "8 km"], near: ["80 cm", "80 m", "800 m"],
  },
  {
    id: "katze", value: 4, unit: "kg", tag: "unit-factor", correct: "4 kg",
    q: t("Wie schwer ist eine Katze ungefähr?", "Quanto pesa circa un gatto?", "About how heavy is a cat?"),
    far: ["40 g", "400 kg", "4 t"], near: ["400 g", "40 kg", "400 kg"],
  },
  {
    id: "auto", value: 1.2, unit: "t", tag: "unit-factor", correct: "1,2 t",
    q: t("Wie schwer ist ein Auto ungefähr?", "Quanto pesa circa un'auto?", "About how heavy is a car?"),
    far: ["12 kg", "120 t", "1.200 t"], near: ["120 kg", "12 t", "120 t"],
  },
  {
    id: "elefant", value: 4, unit: "t", tag: "unit-factor", correct: "4 t",
    q: t("Wie schwer ist ein Elefant ungefähr?", "Quanto pesa circa un elefante?", "About how heavy is an elephant?"),
    far: ["40 kg", "400 t", "4.000 t"], near: ["400 kg", "40 t", "400 t"],
  },
  {
    id: "ameise", value: 5, unit: "mm", tag: "unit-factor", correct: "5 mm",
    q: t("Wie lang ist eine Ameise ungefähr?", "Quanto è lunga circa una formica?", "About how long is an ant?"),
    far: ["5 m", "50 m", "500 m"], near: ["5 cm", "50 cm", "5 m"],
  },
  {
    id: "muenze", value: 2, unit: "mm", tag: "unit-factor", correct: "2 mm",
    q: t("Wie dick ist eine Münze ungefähr?", "Quanto è spessa circa una moneta?", "About how thick is a coin?"),
    far: ["2 m", "20 m", "200 m"], near: ["2 cm", "20 cm", "2 m"],
  },
  {
    id: "fussballfeld", value: 100, unit: "m", tag: "unit-factor", correct: "100 m",
    q: t("Wie lang ist ein Fußballfeld ungefähr?", "Quanto è lungo circa un campo da calcio?", "About how long is a football pitch?"),
    far: ["1 km", "10 km", "100 km"], near: ["10 m", "1 km", "10 km"],
  },
  {
    id: "fahrrad", value: 15, unit: "kg", tag: "unit-factor", correct: "15 kg",
    q: t("Wie schwer ist ein Fahrrad ungefähr?", "Quanto pesa circa una bicicletta?", "About how heavy is a bicycle?"),
    far: ["150 g", "1,5 t", "15 t"], near: ["1,5 kg", "150 kg", "1,5 t"],
  },
  {
    id: "kind", value: 1.4, unit: "m", tag: "unit-factor", correct: "1,40 m",
    q: t("Wie groß ist ein Kind in der 5. Klasse ungefähr?", "Quanto è alto circa un bambino di 5ª classe?", "About how tall is a child in Year 5?"),
    far: ["14 cm", "14 m", "140 m"], near: ["90 cm", "2,10 m", "14 m"],
  },
  {
    id: "schulstunde", value: 45, unit: "min", tag: "time-base100", correct: "45 min",
    q: t("Wie lange dauert eine Schulstunde?", "Quanto dura un'ora di lezione?", "How long does a school lesson last?"),
    far: ["45 s", "45 h", "4,5 d"], near: ["4,5 min", "4,5 h", "45 s"],
  },
  {
    id: "haus", value: 10, unit: "m", tag: "unit-factor", correct: "10 m",
    q: t("Wie hoch ist ein Haus mit drei Stockwerken ungefähr?", "Quanto è alta circa una casa di tre piani?", "About how tall is a house with three floors?"),
    far: ["10 cm", "1 km", "10 km"], near: ["1 m", "100 m", "1 km"],
  },
  {
    id: "pferd", value: 500, unit: "kg", tag: "unit-factor", correct: "500 kg",
    q: t("Wie schwer ist ein Pferd ungefähr?", "Quanto pesa circa un cavallo?", "About how heavy is a horse?"),
    far: ["5 kg", "50 t", "500 t"], near: ["50 kg", "5 t", "50 t"],
  },
];

function genEstimateSize(level: 1 | 2 | 3, rng: Rng): GenExercise {
  const tpl = pick(rng, EST_TEMPLATES);
  const candidates = level === 1 ? tpl.far
    : level === 2 ? [tpl.near[0], tpl.near[1], tpl.far[1]]
    : tpl.near;
  const wrong: string[] = [];
  for (const c of [...candidates, ...tpl.far, ...tpl.near]) {
    if (c !== tpl.correct && !wrong.includes(c) && wrong.length < 3) wrong.push(c);
  }
  const options = shuffleArr([tpl.correct, ...wrong], rng);
  const answer = options.indexOf(tpl.correct);
  return {
    type: "estimateSize", block: BLOCK, level,
    params: { variant: "estimate", template: tpl.id, correct: tpl.correct, value: tpl.value, unit: tpl.unit },
    prompt: t(
      `${tpl.q.de} Wähle die sinnvolle Schätzung.`,
      `${tpl.q.it} Scegli la stima sensata.`,
      `${tpl.q.en} Choose the sensible estimate.`,
    ),
    options, answer, tolerance: 0,
    traps: options
      .map((_, i) => i)
      .filter((i) => i !== answer)
      .map((i) => ({ value: i, tag: tpl.tag })),
    defaultTag: tpl.tag,
    hint: t(
      "Vergleiche mit etwas, das du kennst: Eine Tür ist etwa 2 m hoch, ein Apfel wiegt etwa 150 g, ein Schulranzen etwa 5 kg. Prüfe auch die Einheit!",
      "Confronta con qualcosa che conosci: una porta è alta circa 2 m, una mela pesa circa 150 g, uno zaino circa 5 kg. Controlla anche l'unità!",
      "Compare with something you know: a door is about 2 m tall, an apple weighs about 150 g, a school bag about 5 kg. Check the unit too!",
    ),
    solution: [
      t(
        `Sinnvoll ist ${tpl.correct}. Die anderen Antworten sind viel zu groß oder viel zu klein — oft stimmt die Einheit nicht.`,
        `La stima sensata è ${tpl.correct}. Le altre risposte sono molto troppo grandi o troppo piccole — spesso l'unità è sbagliata.`,
        `The sensible estimate is ${tpl.correct}. The other answers are far too big or far too small — often the unit is wrong.`,
      ),
    ],
  };
}

// --------------------------------------------------------------------- defs
export const defs541: ExerciseDef[] = [
  {
    type: "unitConvert", block: BLOCK,
    name: t("Einheiten umrechnen", "Convertire le unità", "Converting units"),
    generate: genUnitConvert,
  },
  {
    type: "moneyCalc", block: BLOCK,
    name: t("Mit Geld rechnen", "Calcolare con i soldi", "Calculating with money"),
    generate: genMoneyCalc,
  },
  {
    type: "timeConvert", block: BLOCK,
    name: t("Zeit umrechnen", "Convertire il tempo", "Converting time"),
    generate: genTimeConvert,
  },
  {
    type: "dreisatz", block: BLOCK,
    name: t("Dreisatz (Schlussrechnung)", "Dreisatz (regola del tre)", "Rule of three (Dreisatz)"),
    generate: genDreisatz,
  },
  {
    type: "mapScale", block: BLOCK,
    name: t("Maßstab", "Scala (Maßstab)", "Scale (Maßstab)"),
    generate: genMapScale,
  },
  {
    type: "estimateSize", block: BLOCK,
    name: t("Größen schätzen", "Stimare le misure", "Estimating sizes"),
    generate: genEstimateSize,
  },
];
