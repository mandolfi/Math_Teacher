// Fase 5, filone B: generatori Klasse 6 (6.1.5, 6.2.1, 6.2.2, 6.3).
// Controlli strutturali massivi (200 seed x livelli) + ricalcolo
// indipendente della soluzione dai params per ogni tipo.
import { test } from "node:test";
import assert from "node:assert/strict";
import { defsK6B } from "../lib/gen/k6b.ts";
import {
  checkGenExercise, type ExerciseLevel, type GenExercise,
} from "../lib/exercise-types.ts";
import { seededRng } from "../lib/math.ts";
import {
  convertVolume, percentOf, percentRate, rat, ratAdd, ratDiv, ratEq,
  ratMul, ratNeg, ratSub, ratToNumber, type Rational,
} from "../lib/rational.ts";

const BLOCKS = ["6.1.5", "6.2.1", "6.2.2", "6.3"];
const levelsOf = (maxLevel?: ExerciseLevel): ExerciseLevel[] =>
  maxLevel === 4 ? [1, 2, 3, 4] : [1, 2, 3];

test("k6b: conteggi per blocco (base>=5, 1 Boss, 1 Sachaufgabe, totale>=28)", () => {
  assert.ok(defsK6B.length >= 28, `totale ${defsK6B.length}`);
  const types = defsK6B.map((d) => d.type);
  assert.equal(new Set(types).size, types.length, "type duplicati");
  for (const d of defsK6B) assert.ok(d.type.startsWith("k6"), d.type);
  for (const block of BLOCKS) {
    const defs = defsK6B.filter((d) => d.block === block);
    const base = defs.filter((d) => !d.boss && !d.sach);
    const boss = defs.filter((d) => d.boss);
    const sach = defs.filter((d) => d.sach);
    assert.ok(base.length >= 5, `${block}: base ${base.length}`);
    assert.equal(boss.length, 1, `${block}: boss ${boss.length}`);
    assert.equal(sach.length, 1, `${block}: sach ${sach.length}`);
    assert.equal(boss[0].maxLevel, 4);
    assert.equal(sach[0].maxLevel, 4);
  }
  const interactions = new Set<string>();
  for (const d of defsK6B) {
    for (const level of levelsOf(d.maxLevel)) {
      const ex = d.generate(level, seededRng(7));
      if (ex.interaction) interactions.add(ex.interaction.kind);
    }
  }
  assert.ok(interactions.size >= 2, `interazioni: ${[...interactions]}`);
});

test("k6b: checkGenExercise null per ogni def x livelli x 200 seed", () => {
  for (const def of defsK6B) {
    for (const level of levelsOf(def.maxLevel)) {
      for (let seed = 0; seed < 200; seed++) {
        const ex = def.generate(level, seededRng(seed * 31 + level));
        const err = checkGenExercise(ex);
        assert.equal(err, null, `${def.type} L${level} seed ${seed}: ${err}`);
        assert.equal(ex.type, def.type);
        assert.equal(ex.block, def.block);
        assert.equal(ex.level, level);
        if (def.boss) assert.equal(ex.boss === true, level === 4, `${def.type} boss flag L${level}`);
        if (def.sach) assert.equal(ex.sach, true, `${def.type} sach flag`);
        for (const lang of ["de", "it", "en"] as const) {
          assert.ok(def.name[lang].length > 2, `${def.type} name ${lang}`);
        }
      }
    }
  }
});

test("k6b: tutti i tag diagnostici k6 compaiono nelle trappole", () => {
  const seen = new Set<string>();
  for (const def of defsK6B) {
    for (const level of levelsOf(def.maxLevel)) {
      for (let seed = 0; seed < 50; seed++) {
        const ex = def.generate(level, seededRng(seed * 17 + level));
        for (const trap of ex.traps) seen.add(trap.tag);
        seen.add(ex.defaultTag);
      }
    }
  }
  for (const tag of [
    "term-precedence-rational", "rational-sign", "area-formula-half",
    "area-height-slant", "volume-unit-factor", "volume-surface-mix",
    "percent-base-confused", "percent-rate-value", "diagram-scale-misread",
  ]) {
    assert.ok(seen.has(tag), `tag mai usato: ${tag}`);
  }
});

// --- Ricalcolo indipendente dai params ---

type P = Record<string, number | string | number[]>;
const num = (p: P, k: string): number => p[k] as number;
const fracP = (p: P, prefix: string): Rational =>
  rat(num(p, `${prefix}n`), num(p, `${prefix}d`));

function parseOption(text: string): Rational {
  const clean = text.replace("−", "-");
  const [n, d] = clean.split("/");
  return rat(Number(n), d === undefined ? 1 : Number(d));
}

/** Valore atteso: razionale (opzioni) o numero (input numerico). */
function expected(ex: GenExercise): Rational | number {
  const p = ex.params;
  switch (ex.type) {
    case "k6TermPrecedence": {
      const prod = ratMul(fracP(p, "b"), fracP(p, "c"));
      return num(p, "s") > 0 ? ratAdd(fracP(p, "a"), prod) : ratSub(fracP(p, "a"), prod);
    }
    case "k6TermBrackets": {
      const inner = num(p, "s") > 0
        ? ratAdd(fracP(p, "a"), fracP(p, "b"))
        : ratSub(fracP(p, "a"), fracP(p, "b"));
      return num(p, "div") ? ratDiv(inner, fracP(p, "c")) : ratMul(inner, fracP(p, "c"));
    }
    case "k6Distributive": {
      const ka = ratMul(fracP(p, "k"), fracP(p, "a"));
      const kb = ratMul(fracP(p, "k"), fracP(p, "b"));
      return num(p, "s") > 0 ? ratAdd(ka, kb) : ratSub(ka, kb);
    }
    case "k6TermEstimate":
      return rat(num(p, "m") * num(p, "n") + num(p, "q"));
    case "k6TermSubstitute": {
      const prod = ratMul(rat(num(p, "a")), fracP(p, "x"));
      return num(p, "s") > 0 ? ratAdd(prod, fracP(p, "b")) : ratSub(prod, fracP(p, "b"));
    }
    case "k6BossRationalTerm": {
      const bracket = ratMul(ratSub(fracP(p, "a"), fracP(p, "b")), fracP(p, "c"));
      const quotient = ratDiv(fracP(p, "d"), fracP(p, "e"));
      const extra = ex.level === 4 ? ratMul(fracP(p, "f"), fracP(p, "g")) : rat(0);
      return ratAdd(ratAdd(bracket, quotient), extra);
    }
    case "k6SachRecipeTerm": {
      const total = ratSub(
        ratAdd(fracP(p, "a"), ratMul(rat(num(p, "n")), fracP(p, "b"))),
        fracP(p, "c"),
      );
      return ratToNumber(ratDiv(total, rat(num(p, "k"))));
    }
    case "k6AreaParallelogram":
      return num(p, "inverse") ? num(p, "h") : num(p, "g") * num(p, "h");
    case "k6AreaTriangle":
      return num(p, "inverse") ? num(p, "h") : (num(p, "g") * num(p, "h")) / 2;
    case "k6AreaTrapezoid":
      return num(p, "inverse")
        ? num(p, "h")
        : ((num(p, "a") + num(p, "c")) / 2) * num(p, "h");
    case "k6AreaComposite": {
      const [w, h, x, y, z] = [num(p, "w"), num(p, "h"), num(p, "x"), num(p, "y"), num(p, "z")];
      return num(p, "variant") === 1 ? w * h + (w * x) / 2
        : num(p, "variant") === 2 ? w * h - x * y
        : w * h + (w * x) / 2 - y * z;
    }
    case "k6BossGardenArea": {
      const area = ((num(p, "a") + num(p, "c")) / 2) * num(p, "h")
        + (num(p, "g") * num(p, "ht")) / 2
        - (num(p, "withPath") ? num(p, "pw") * num(p, "ph") : 0);
      return num(p, "askCost") ? area * num(p, "price") : area;
    }
    case "k6SachSailArea": {
      const area = (num(p, "g") * num(p, "h")) / 2 + num(p, "b") * num(p, "fh");
      const fabric = num(p, "waste") ? area * 1.1 : area;
      return num(p, "askCost") ? fabric * num(p, "price") : area;
    }
    case "k6VolumeCuboid":
      return num(p, "inverse") ? num(p, "c") : num(p, "a") * num(p, "b") * num(p, "c");
    case "k6VolumeCube":
      return num(p, "inverse") ? num(p, "a") : num(p, "a") ** 3;
    case "k6VolumeConvert":
      return ratToNumber(convertVolume(
        rat(num(p, "valueNum"), num(p, "valueDen")),
        p.from as string, p.to as string,
      ));
    case "k6VolumeComposite": {
      const [a, b, c, x, y, z] =
        [num(p, "a"), num(p, "b"), num(p, "c"), num(p, "x"), num(p, "y"), num(p, "z")];
      return num(p, "variant") === 1 ? a * b * c + x * y * z
        : num(p, "variant") === 2 ? a * b * c - x * y * z
        : (a * b - x * y) * c;
    }
    case "k6BossAquarium": {
      const height = num(p, "ask") === 1 ? num(p, "c") : num(p, "fh");
      const deco = num(p, "ask") >= 3 ? num(p, "s") ** 3 : 0;
      const litres = (num(p, "a") * num(p, "b") * height - deco) / 1000;
      return num(p, "ask") === 4 ? Math.ceil(litres / num(p, "bucket")) : litres;
    }
    case "k6SachRainBarrel": {
      const total = num(p, "barrels") * num(p, "a") * num(p, "b") * num(p, "c")
        + num(p, "rain");
      return total / num(p, "daily");
    }
    case "k6PercentValue": {
      const pRat = rat(num(p, "pNum"), num(p, "pDen"));
      return ratToNumber(ratDiv(percentOf(pRat.n, rat(num(p, "g"))), rat(pRat.d)));
    }
    case "k6PercentRate":
      return ratToNumber(percentRate(rat(num(p, "wNum"), num(p, "wDen")), rat(num(p, "g"))));
    case "k6PercentBase":
      return num(p, "g");
    case "k6PercentDiscountInterest": {
      const pRat = rat(num(p, "pNum"), num(p, "pDen"));
      const amount = ratToNumber(ratDiv(percentOf(pRat.n, rat(num(p, "g"))), rat(pRat.d)));
      return num(p, "interest") ? num(p, "g") + amount : num(p, "g") - amount;
    }
    case "k6PercentDiagram": {
      const values = p.values as number[];
      if (num(p, "variant") === 1) return Math.abs(values[num(p, "i")] - values[num(p, "j")]);
      if (num(p, "variant") === 2) {
        return ratToNumber(percentRate(rat(values[num(p, "i")]), rat(num(p, "total"))));
      }
      return ratToNumber(percentRate(rat(values[1] - values[0]), rat(values[0])));
    }
    case "k6BossSaleChain": {
      const afterFirst = ratSub(rat(num(p, "price")), percentOf(num(p, "p1"), rat(num(p, "price"))));
      const afterSecond = num(p, "ask") === 4
        ? ratSub(afterFirst, percentOf(num(p, "p2"), afterFirst))
        : num(p, "ask") === 3 ? ratSub(afterFirst, rat(num(p, "coupon"))) : afterFirst;
      return num(p, "ask") === 1
        ? ratToNumber(afterFirst)
        : num(p, "bill") - ratToNumber(afterSecond);
    }
    case "k6SachSurveyPercent": {
      const values = p.values as number[];
      if (num(p, "askCount")) return values[0];
      const part = num(p, "combined") ? values[0] + values[1] : values[0];
      return ratToNumber(percentRate(rat(part), rat(num(p, "total"))));
    }
    default:
      throw new Error(`nessun ricalcolo per ${ex.type}`);
  }
}

test("k6b: ricalcolo dai params per ogni tipo (50 seed x livelli)", () => {
  for (const def of defsK6B) {
    for (const level of levelsOf(def.maxLevel)) {
      for (let seed = 0; seed < 50; seed++) {
        const ex = def.generate(level, seededRng(seed * 101 + level * 7));
        const where = `${def.type} L${level} seed ${seed}`;
        if (ex.type === "k6AreaFormulaMatch") {
          const ix = ex.interaction;
          assert.ok(ix?.kind === "match", where);
          const formulas: Record<string, [string, string]> = {
            parallelogramm: ["A = g · h", "h = A : g"],
            dreieck: ["A = g · h : 2", "h = 2 · A : g"],
            trapez: ["A = (a + c) : 2 · h", "h = 2 · A : (a + c)"],
            rechteck: ["A = a · b", "b = A : a"],
          };
          for (const left of ix.left) {
            const right = ix.right.find((r) => r.id === ix.pairs[left.id])!;
            assert.equal(right.label.de, formulas[left.id][num(ex.params, "inverse")], where);
          }
          continue;
        }
        if (ex.type === "k6VolumeOrder") {
          const ix = ex.interaction;
          assert.ok(ix?.kind === "order", where);
          const cm3 = ex.params.cm3 as number[];
          const sorted = [...cm3].sort((a, b) => a - b);
          assert.deepEqual(
            ix.correctOrder.map((id) => cm3[Number(id.slice(1))]),
            sorted, where,
          );
          assert.equal(new Set(cm3).size, cm3.length, `${where}: volumi non distinti`);
          continue;
        }
        if (ex.type === "k6PercentTable") {
          const ix = ex.interaction;
          assert.ok(ix?.kind === "table", where);
          const [gs, ps, ws] = [ex.params.gs, ex.params.ps, ex.params.ws] as number[][];
          for (const blank of ix.blanks) {
            assert.equal(blank.answer, [gs, ps, ws][blank.col][blank.row], where);
            assert.equal(
              ratToNumber(percentOf(ps[blank.row], rat(gs[blank.row]))),
              ws[blank.row], `${where}: tripla incoerente`,
            );
          }
          continue;
        }
        const exp = expected(ex);
        if (ex.options) {
          assert.ok(typeof exp === "object", `${where}: atteso razionale`);
          const chosen = parseOption(ex.options[ex.answer]);
          assert.ok(ratEq(chosen, exp as Rational),
            `${where}: opzione ${ex.options[ex.answer]} != atteso`);
          const matches = ex.options.filter(
            (o) => ratEq(parseOption(o), exp as Rational),
          );
          assert.equal(matches.length, 1, `${where}: opzioni corrette duplicate`);
        } else {
          assert.ok(typeof exp === "number", `${where}: atteso numerico`);
          assert.ok(
            Math.abs(ex.answer - (exp as number)) <= (ex.tolerance ?? 0) + 0.001,
            `${where}: answer ${ex.answer} != atteso ${exp}`,
          );
        }
      }
    }
  }
});

test("k6b: Boss livello 4 multi-passo, livello 3 vero (inversi/decimali)", () => {
  for (const def of defsK6B.filter((d) => d.boss)) {
    for (let seed = 0; seed < 20; seed++) {
      const ex = def.generate(4, seededRng(seed));
      assert.equal(ex.boss, true, def.type);
      assert.ok(ex.solution.length >= 2, `${def.type}: soluzione multi-passo`);
    }
  }
  // I tipi base con inverso a livello 3 chiedono davvero la grandezza inversa.
  for (const type of ["k6AreaTriangle", "k6VolumeCuboid", "k6VolumeCube"]) {
    const def = defsK6B.find((d) => d.type === type)!;
    const ex = def.generate(3, seededRng(3));
    assert.equal(ex.params.inverse, 1, type);
  }
  // Negativi veri a livello 3 nei termini.
  const subst = defsK6B.find((d) => d.type === "k6TermSubstitute")!;
  const ex = subst.generate(3, seededRng(3));
  assert.ok((ex.params.a as number) < 0 && (ex.params.xn as number) < 0);
  assert.ok(ratNeg(rat(1)).n < 0); // sanity rational
});
