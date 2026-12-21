// Test blocco 5.1.2: generazione massiva, ricalcolo indipendente della
// risposta dai params, trappole diverse dalla risposta, opzioni uniche,
// copertura delle forme (equazioni, scenari) e difficoltà crescente.
import { test } from "node:test";
import assert from "node:assert/strict";
import { defs512 } from "../lib/gen/b512.ts";
import { checkGenExercise, type GenExercise } from "../lib/exercise-types.ts";
import { seededRng } from "../lib/math.ts";

const PER_LEVEL = 250; // >= 200 per tipo x livello
const LEVELS = [1, 2, 3] as const;
const EXPECTED_TYPES = ["addSubSign", "bracketSign", "equationAddSub", "columnAddSub", "sachAddSub"];

/** Ricalcolo indipendente: solo params, nessuna logica del generatore. */
function recompute(ex: GenExercise): number {
  const p = ex.params;
  switch (ex.type) {
    case "addSubSign": {
      const terms = p.terms as number[];
      const ops = p.ops as string;
      assert.equal(ops.length, terms.length - 1, "ops/terms mismatch");
      let v = terms[0];
      for (let i = 1; i < terms.length; i++) {
        assert.ok(ops[i - 1] === "+" || ops[i - 1] === "-", `op invalida ${ops[i - 1]}`);
        v = ops[i - 1] === "+" ? v + terms[i] : v - terms[i];
      }
      return v;
    }
    case "bracketSign": {
      const a = p.a as number, b = p.b as number, c = p.c as number;
      const inner = p.inner === "+" ? b + c : b - c;
      return p.outer === "+" ? a + inner : a - inner;
    }
    case "equationAddSub": {
      const a = p.a as number, b = p.b as number;
      if (p.form === "a+x=b") return b - a;
      if (p.form === "x-a=b") return b + a;
      if (p.form === "a-x=b") return a - b;
      throw new Error(`form sconosciuta ${p.form}`);
    }
    case "columnAddSub": {
      const a = p.a as number, b = p.b as number;
      return p.op === "+" ? a + b : a - b;
    }
    case "sachAddSub": {
      if (p.scenario === "tempDiff") return (p.a as number) - (p.b as number);
      const changes = p.changes as number[];
      return (p.start as number) + changes.reduce((s, c) => s + c, 0);
    }
    default:
      throw new Error(`tipo sconosciuto ${ex.type}`);
  }
}

function generateAll() {
  const out: GenExercise[] = [];
  for (const def of defs512) {
    for (const level of LEVELS) {
      for (let seed = 1; seed <= PER_LEVEL; seed++) {
        out.push(def.generate(level, seededRng(seed * 7919 + level * 104729)));
      }
    }
  }
  return out;
}

test("defs512: tipi esatti, blocco e nomi in 3 lingue", () => {
  assert.deepEqual(defs512.map((d) => d.type), EXPECTED_TYPES);
  for (const def of defs512) {
    assert.equal(def.block, "5.1.2");
    for (const lang of ["de", "it", "en"] as const) assert.ok(def.name[lang], `${def.type} nome ${lang}`);
  }
});

test(`generazione massiva: ${PER_LEVEL}/tipo×livello, struttura valida, risposta ricalcolata`, () => {
  const all = generateAll();
  assert.equal(all.length, EXPECTED_TYPES.length * LEVELS.length * PER_LEVEL);
  for (const ex of all) {
    assert.equal(ex.block, "5.1.2");
    assert.ok(LEVELS.includes(ex.level));
    const problem = checkGenExercise(ex);
    assert.equal(problem, null, `${ex.type} L${ex.level}: ${problem} (${JSON.stringify(ex.params)})`);
    assert.equal(recompute(ex), ex.answer,
      `${ex.type} L${ex.level}: risposta ${ex.answer} != ricalcolo ${recompute(ex)} (${JSON.stringify(ex.params)})`);
    // Trappole: mai uguali alla risposta, mai duplicate tra loro.
    const trapValues = ex.traps.map((t) => t.value);
    assert.ok(!trapValues.includes(ex.answer), `${ex.type}: trappola = risposta`);
    assert.equal(new Set(trapValues).size, trapValues.length, `${ex.type}: trappole duplicate`);
    assert.ok(ex.traps.length >= 1, `${ex.type} L${ex.level}: nessuna trappola diagnostica`);
    // Opzioni (se presenti): uniche e indice valido (già in checkGenExercise).
    if (ex.options) assert.equal(new Set(ex.options).size, ex.options.length);
    // Tag ammessi dal PRD per questo blocco.
    const allowed = ["sign-subtract-negative", "sign-bracket", "equation-inverse", "column-carry", "negative-order", "generic"];
    assert.ok(allowed.includes(ex.defaultTag), `${ex.type}: defaultTag ${ex.defaultTag}`);
    for (const trap of ex.traps) assert.ok(allowed.includes(trap.tag), `${ex.type}: trap tag ${trap.tag}`);
  }
});

test("addSubSign: −(−b) e +(−b) compaiono, trappola PRD presente", () => {
  let doubleMinus = 0, addNegative = 0, prdTrap = 0, threeTerms = 0;
  for (const level of LEVELS) {
    for (let seed = 1; seed <= PER_LEVEL; seed++) {
      const ex = defs512[0].generate(level, seededRng(seed * 31 + level));
      const terms = ex.params.terms as number[];
      const ops = ex.params.ops as string;
      if (terms.length === 3) threeTerms++;
      for (let i = 1; i < terms.length; i++) {
        if (ops[i - 1] === "-" && terms[i] < 0) doubleMinus++;
        if (ops[i - 1] === "+" && terms[i] < 0) addNegative++;
      }
      if (ex.traps.some((t) => t.tag === "sign-subtract-negative")) prdTrap++;
      // Livello 1 resta piccolo, livello 3 usa numeri grandi o 3 termini.
      if (level === 1) assert.ok(terms.every((t) => Math.abs(t) <= 20));
    }
  }
  assert.ok(doubleMinus > 100, `pochi −(−b): ${doubleMinus}`);
  assert.ok(addNegative > 100, `pochi +(−b): ${addNegative}`);
  assert.ok(prdTrap > 100, `trappola sign-subtract-negative rara: ${prdTrap}`);
  assert.ok(threeTerms > 50, `livello 3 senza termini a 3: ${threeTerms}`);
});

test("bracketSign: segno davanti a parentesi, trappola sign-bracket", () => {
  let outerMinus = 0, outerPlus = 0, negativeInside = 0;
  for (const level of LEVELS) {
    for (let seed = 1; seed <= PER_LEVEL; seed++) {
      const ex = defs512[1].generate(level, seededRng(seed * 37 + level));
      assert.equal(ex.defaultTag, "sign-bracket");
      assert.ok(ex.traps.some((t) => t.tag === "sign-bracket"));
      if (ex.params.outer === "-") outerMinus++; else outerPlus++;
      if ((ex.params.b as number) < 0 || (ex.params.c as number) < 0) negativeInside++;
      if (level === 3) assert.ok((ex.params.b as number) < 0, "L3: negativo dentro la parentesi");
    }
  }
  assert.ok(outerMinus > outerPlus, "il meno davanti deve dominare");
  assert.ok(outerPlus > 50, "anche il più davanti deve comparire");
  assert.ok(negativeInside > 100);
});

test("equationAddSub: tre forme coperte, trappola a−x=b come x=a+b", () => {
  const forms = new Set<string>();
  let prdTrap = 0, negativeAnswer = 0;
  for (const level of LEVELS) {
    for (let seed = 1; seed <= PER_LEVEL; seed++) {
      const ex = defs512[2].generate(level, seededRng(seed * 41 + level));
      forms.add(ex.params.form as string);
      assert.equal(ex.defaultTag, "equation-inverse");
      if (ex.answer < 0) negativeAnswer++;
      if (ex.params.form === "a-x=b") {
        const a = ex.params.a as number, b = ex.params.b as number;
        if (ex.traps.some((t) => t.value === a + b && t.tag === "equation-inverse")) prdTrap++;
        // La Probe deve tornare: a − x = b.
        assert.equal(a - ex.answer, b);
      }
      if (level === 1) assert.ok(ex.answer > 0, "L1: soluzione positiva");
    }
  }
  assert.deepEqual([...forms].sort(), ["a+x=b", "a-x=b", "x-a=b"]);
  assert.ok(prdTrap > 50, `trappola PRD equation-inverse rara: ${prdTrap}`);
  assert.ok(negativeAnswer > 50, "soluzioni negative devono comparire ai livelli alti");
});

test("columnAddSub: numeri grandi, riporto/prestito garantiti, visual column", () => {
  const digit = (n: number, pos: number) => Math.floor(n / 10 ** pos) % 10;
  const maxAbs: Record<number, number> = { 1: 0, 2: 0, 3: 0 };
  let borrowThroughZero = 0;
  for (const level of LEVELS) {
    for (let seed = 1; seed <= PER_LEVEL; seed++) {
      const ex = defs512[3].generate(level, seededRng(seed * 43 + level));
      const a = ex.params.a as number, b = ex.params.b as number, op = ex.params.op as string;
      assert.equal(ex.defaultTag, "column-carry");
      assert.ok(ex.traps.some((t) => t.tag === "column-carry"));
      assert.deepEqual(ex.visual, { kind: "column", a, b, op });
      assert.ok(ex.answer > 0, "risultato positivo");
      maxAbs[level] = Math.max(maxAbs[level], a);
      if (op === "+") {
        let carry = 0, carries = 0;
        for (let pos = 0; pos < 7; pos++) {
          const s = digit(a, pos) + digit(b, pos) + carry;
          if (s >= 10) carries++;
          carry = s >= 10 ? 1 : 0;
        }
        assert.ok(carries >= 1, `addizione senza riporto: ${a}+${b}`);
        if (level === 3) assert.ok(carries >= 3, `L3: almeno 3 riporti (${a}+${b}: ${carries})`);
      } else {
        assert.ok(a > b, "sottrazione con a > b");
        let borrow = 0, borrows = 0;
        for (let pos = 0; pos < 7; pos++) {
          const d = digit(a, pos) - borrow - digit(b, pos);
          if (d < 0) { borrows++; if (pos >= 1 && digit(a, pos) === 0) borrowThroughZero++; }
          borrow = d < 0 ? 1 : 0;
        }
        assert.ok(borrows >= 1, `sottrazione senza prestito: ${a}-${b}`);
      }
      if (level === 1) assert.ok(a < 10000, "L1: max 4 cifre");
      if (level === 2) assert.ok(a >= 10000 && a < 100000, "L2: 5 cifre");
      if (level === 3) assert.ok(a >= 100000, "L3: 6 cifre");
    }
  }
  assert.ok(maxAbs[3] > maxAbs[2] && maxAbs[2] > maxAbs[1], "difficoltà crescente reale");
  assert.ok(borrowThroughZero > 0, "prestito attraverso lo zero deve comparire in L3");
});

test("sachAddSub: sach:true, scenari conto/temperature, unità, saldi negativi", () => {
  const scenarios = new Set<string>();
  let negativeBalance = 0, erlassenTrap = 0, euroUnit = 0;
  for (const level of LEVELS) {
    for (let seed = 1; seed <= PER_LEVEL; seed++) {
      const ex = defs512[4].generate(level, seededRng(seed * 47 + level));
      assert.equal(ex.sach, true);
      scenarios.add(ex.params.scenario as string);
      assert.ok(ex.unit === "€" || ex.unit === "°C", `unità inattesa ${ex.unit}`);
      if (ex.unit === "€") euroUnit++;
      if (ex.answer < 0) negativeBalance++;
      if (ex.traps.some((t) => t.tag === "sign-subtract-negative")) erlassenTrap++;
      if (ex.params.scenario === "account") {
        const changes = ex.params.changes as number[];
        assert.equal(changes.length, level, "movimenti = livello (1/2/3)");
        assert.ok(changes.every((c) => c !== 0));
      }
      if (level === 1) assert.notEqual(ex.params.scenario, "tempDiff");
    }
  }
  assert.deepEqual([...scenarios].sort(), ["account", "temp", "tempDiff"]);
  assert.ok(negativeBalance > 50, `saldi/temperature negative rare: ${negativeBalance}`);
  assert.ok(erlassenTrap > 20, `trappola Schulden erlassen rara: ${erlassenTrap}`);
  assert.ok(euroUnit > 100);
});
